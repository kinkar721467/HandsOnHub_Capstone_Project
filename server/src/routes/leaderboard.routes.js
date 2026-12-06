import { Router } from "express";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { getLeaderboardSchema } from "../schemas/leaderboard.schema.js";
import { getLeaderboardController } from "../controllers/leaderboard.controller.js";

const leaderboardRouter = Router();

const leaderboardLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many leaderboard requests. Please try again shortly.",
});

leaderboardRouter.get(
  "/",
  leaderboardLimiter,
  validate(getLeaderboardSchema),
  getLeaderboardController
);

export default leaderboardRouter;
