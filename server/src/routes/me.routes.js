import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import {
  createPlatformChallengeController,
  getMyDashboardController,
  removePlatformController,
  syncPlatformsController,
  verifyPlatformController,
} from "../controllers/me.controller.js";

const meRouter = Router();
const platformSyncLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: "Too many sync requests. Please wait a few minutes.",
});

meRouter.use(authenticate);
meRouter.get("/dashboard", getMyDashboardController);
meRouter.post("/platforms/challenge", platformSyncLimiter, createPlatformChallengeController);
meRouter.post("/platforms/verify", platformSyncLimiter, verifyPlatformController);
meRouter.delete("/platforms/:platform", removePlatformController);
meRouter.post("/platforms/sync", platformSyncLimiter, syncPlatformsController);

export default meRouter;
