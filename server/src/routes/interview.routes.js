import { Router } from "express";
import mongoose from "mongoose";
import { authenticate } from "../middlewares/auth.middleware.js";
import Interview from "../models/interview.model.js";
import { firstQuestion, evaluateAnswer, averageScore, QUESTION_LIMIT, validateSpeechMetrics } from "../services/interview.service.js";

const router = Router();
router.use(authenticate);

// Per-process request budget and in-flight guard. Use a shared rate limiter for multi-instance deployments.
const budget = new Map();
const busy = new Set();
function allowAI(req, res, next) {
  const id = String(req.user.id), now = Date.now();
  for (const [key, entry] of budget) if (entry.until <= now) budget.delete(key);
  const entry = budget.get(id) || { count: 0, until: now + 60000 };
  if (entry.count >= 12 || busy.has(id)) return res.status(429).json({ message: "Please wait before making another AI request." });
  entry.count++;
  budget.set(id, entry);
  busy.add(id);
  const release = () => busy.delete(id);
  res.once("finish", release);
  res.once("close", release);
  next();
}

const owned = req => ({ _id: req.params.id, user: req.user.id });
const validId = (req, res, next) => mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: "Invalid interview ID." });
function failure(res, error) {
  console.error("[interview]", error.message);
  if (error.code === "AI_RATE_LIMIT") return res.status(429).json({ message: "AI free-tier quota or rate limit reached. Retry after the quota resets; saved answers are unchanged." });
  return res.status(503).json({ message: "Interview service unavailable. Please retry; your saved answers are unchanged." });
}
router.post("/", allowAI, async (req, res) => {
  const { type, difficulty, company = "", mode = "text" } = req.body || {};
  if (!["technical", "system", "hr", "mock"].includes(type) ||
      !["easy", "medium", "hard"].includes(difficulty) ||
      !["text", "voice", "video"].includes(mode) ||
      typeof company !== "string" || company.length > 100) {
    return res.status(400).json({ message: "Invalid interview settings." });
  }
  try {
    const config = { type, difficulty, company: company.trim(), mode };
    const question = await firstQuestion(config);
    const session = await Interview.create({ ...config, user: req.user.id, turns: [{ question }] });
    res.status(201).json({ session });
  } catch (error) { failure(res, error); }
});
router.get("/", async (req, res) => {
  try {
    const sessions = await Interview.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ sessions });
  } catch (error) { failure(res, error); }
});
router.get("/:id", validId, async (req, res) => {
  try {
    const session = await Interview.findOne(owned(req));
    if (!session) return res.status(404).json({ message: "Interview not found." });
    res.json({ session });
  } catch (error) { failure(res, error); }
});
router.post("/:id/answer", validId, allowAI, async (req, res) => {
  const { answer, turnIndex, speech } = req.body || {};
  if (typeof answer !== "string" || !answer.trim() || answer.length > 4000 || !Number.isInteger(turnIndex)) {
    return res.status(400).json({ message: "Enter an answer of 1–4000 characters." });
  }
  try {
    const session = await Interview.findOne(owned(req));
    if (!session) return res.status(404).json({ message: "Interview not found." });
    const last = session.turns.length - 1;
    if (session.status !== "active" || last !== turnIndex || session.turns[last]?.answer) {
      return res.status(409).json({ message: "Interview changed. Reload the saved session before continuing." });
    }
    let metrics;
    try { metrics = validateSpeechMetrics(speech, session.mode || "text"); }
    catch { return res.status(400).json({ message: "Invalid speech metrics." }); }
    const evaluation = await evaluateAnswer(session, answer.trim());
    const turns = session.turns.map(t => t.toObject());
    turns[last] = { ...turns[last], answer: answer.trim(), score: evaluation.score,
      feedback: evaluation.feedback, improvement: evaluation.improvement, ...(metrics ? { speech: metrics } : {}) };
    const complete = turns.length >= QUESTION_LIMIT;
    if (!complete) turns.push({ question: evaluation.question });
    const update = { turns, score: averageScore(turns), ...(complete ? { status: "completed", endedAt: new Date() } : {}) };
    const saved = await Interview.findOneAndUpdate({ ...owned(req), status: "active", __v: session.__v },
      { $set: update, $inc: { __v: 1 } }, { new: true, runValidators: true });
    if (!saved) return res.status(409).json({ message: "Interview changed. Reload before continuing." });
    res.json({ session: saved });
  } catch (error) { failure(res, error); }
});
router.post("/:id/finish", validId, async (req, res) => {
  try {
    const session = await Interview.findOne(owned(req));
    if (!session) return res.status(404).json({ message: "Interview not found." });
    if (session.status === "completed") return res.json({ session });
    const saved = await Interview.findOneAndUpdate({ ...owned(req), status: "active", __v: session.__v },
      { $set: { status: "completed", endedAt: new Date(), score: averageScore(session.turns) }, $inc: { __v: 1 } }, { new: true });
    if (!saved) return res.status(409).json({ message: "Interview changed. Reload before continuing." });
    res.json({ session: saved });
  } catch (error) { failure(res, error); }
});
export default router;
