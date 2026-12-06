import mongoose from "mongoose";

// Limit AI calls per account to protect the free quota.
const requests = new Map();
const activeRequests = new Set();
const MAX_REQUESTS = 12;
const WINDOW_MS = 60 * 1000;

export function limitAIRequests(req, res, next) {
  const userId = String(req.user.id);
  const now = Date.now();

  for (const [id, entry] of requests) {
    if (entry.expiresAt <= now) {
      requests.delete(id);
    }
  }

  if (activeRequests.has(userId)) {
    return res.status(429).json({ message: "An AI request is already in progress." });
  }

  const entry = requests.get(userId) || { count: 0, expiresAt: now + WINDOW_MS };
  if (entry.count >= MAX_REQUESTS) {
    return res.status(429).json({ message: "Too many AI requests. Please try again in a minute." });
  }

  entry.count++;
  requests.set(userId, entry);
  activeRequests.add(userId);

  // Release the lock once the request finishes or the connection closes.
  let released = false;
  function release() {
    if (released) return;
    released = true;
    activeRequests.delete(userId);
  }

  res.once("finish", release);
  res.once("close", release);
  next();
}

export function validateInterviewId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid interview ID." });
  }
  next();
}
