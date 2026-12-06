import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { getLeaderboard } from "../services/leaderboard.service.js";

function extractOptionalUserId(req) {
  const auth = req.headers?.authorization || "";
  if (!auth.startsWith("Bearer ")) return null;
  try {
    const decoded = jwt.verify(auth.slice(7), config.JWT_SECRET);
    return decoded?.id ? String(decoded.id) : null;
  } catch {
    return null;
  }
}

/**
 * GET /api/leaderboard
 */
export async function getLeaderboardController(req, res, next) {
  try {
    const query = req.validated?.query || req.query;
    const currentUserId = req.user?.id || extractOptionalUserId(req);
    const data = await getLeaderboard({ ...query, currentUserId });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}
