import Interview from "../models/interview.model.js";
import {
  firstQuestion,
  evaluateAnswer,
  averageScore,
  validateSpeechMetrics,
  QUESTION_LIMIT,
} from "../services/interview.service.js";

function interviewFilter(req) {
  return { _id: req.params.id, user: req.user.id };
}

function handleError(res, error) {
  console.error("[interview]", error.message);

  if (error.code === "AI_RATE_LIMIT") {
    return res.status(429).json({
      message: "AI quota reached. Retry after the quota resets.",
    });
  }

  return res.status(503).json({
    message: "Interview service unavailable. Please retry; your saved answers are unchanged.",
  });
}

// Only update an active session if nobody has changed it since it was read.
async function updateSession(req, session, changes) {
  return Interview.findOneAndUpdate(
    { ...interviewFilter(req), status: "active", __v: session.__v },
    { $set: changes, $inc: { __v: 1 } },
    { new: true, runValidators: true }
  );
}

export async function startInterview(req, res) {
  const { type, difficulty, company = "", mode = "text" } = req.body || {};

  const validType = ["technical", "system", "hr", "mock"].includes(type);
  const validDifficulty = ["easy", "medium", "hard"].includes(difficulty);
  const validMode = ["text", "voice", "video"].includes(mode);
  const validCompany = typeof company === "string" && company.length <= 100;

  if (!validType || !validDifficulty || !validMode || !validCompany) {
    return res.status(400).json({ message: "Invalid interview settings." });
  }

  try {
    const settings = { type, difficulty, mode, company: company.trim() };
    const question = await firstQuestion(settings);

    const session = await Interview.create({
      ...settings,
      user: req.user.id,
      turns: [{ question }],
    });

    return res.status(201).json({ session });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function listInterviews(req, res) {
  try {
    const sessions = await Interview.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.json({ sessions });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getInterview(req, res) {
  try {
    const session = await Interview.findOne(interviewFilter(req));

    if (!session) {
      return res.status(404).json({ message: "Interview not found." });
    }

    return res.json({ session });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function submitAnswer(req, res) {
  const { answer, turnIndex, speech } = req.body || {};

  if (typeof answer !== "string" || !answer.trim() || answer.length > 4000) {
    return res.status(400).json({ message: "Enter an answer of 1–4000 characters." });
  }

  if (!Number.isInteger(turnIndex)) {
    return res.status(400).json({ message: "Invalid question number." });
  }

  try {
    const session = await Interview.findOne(interviewFilter(req));

    if (!session) {
      return res.status(404).json({ message: "Interview not found." });
    }

    const lastIndex = session.turns.length - 1;
    if (session.status !== "active" || lastIndex !== turnIndex || session.turns[lastIndex]?.answer) {
      return res.status(409).json({ message: "Interview changed. Reload the saved session." });
    }

    let speechMetrics;
    try {
      speechMetrics = validateSpeechMetrics(speech, session.mode || "text");
    } catch {
      return res.status(400).json({ message: "Invalid speech metrics." });
    }

    const cleanAnswer = answer.trim();
    const result = await evaluateAnswer(session, cleanAnswer);
    const turns = session.turns.map(turn => turn.toObject());

    // Store the answer and feedback against the current question.
    const currentTurn = turns[lastIndex];
    currentTurn.answer = cleanAnswer;
    currentTurn.score = result.score;
    currentTurn.feedback = result.feedback;
    currentTurn.improvement = result.improvement;

    if (speechMetrics) {
      currentTurn.speech = speechMetrics;
    }

    const completed = turns.length >= QUESTION_LIMIT;
    if (!completed) {
      turns.push({ question: result.question });
    }

    const changes = { turns, score: averageScore(turns) };
    if (completed) {
      changes.status = "completed";
      changes.endedAt = new Date();
    }

    const saved = await updateSession(req, session, changes);
    if (!saved) {
      return res.status(409).json({ message: "Interview changed. Reload before continuing." });
    }

    return res.json({ session: saved });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function finishInterview(req, res) {
  try {
    const session = await Interview.findOne(interviewFilter(req));
    if (!session) {
      return res.status(404).json({ message: "Interview not found." });
    }
    if (session.status === "completed") {
      return res.json({ session });
    }

    const saved = await updateSession(req, session, {
      status: "completed",
      endedAt: new Date(),
      score: averageScore(session.turns),
    });

    if (!saved) {
      return res.status(409).json({ message: "Interview changed. Reload before continuing." });
    }

    return res.json({ session: saved });
  } catch (error) {
    return handleError(res, error);
  }
}
