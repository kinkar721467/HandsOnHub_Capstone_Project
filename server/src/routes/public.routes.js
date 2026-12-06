import { Router } from "express";
import { z } from "zod";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  getPublicProfileController,
  getSitemapController,
} from "../controllers/public.controller.js";

const publicRouter = Router();

const publicLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many public profile requests. Please try again shortly.",
});

const publicUsernameParamSchema = {
  params: z.object({
    username: z.string().trim().min(1).max(30),
  }),
};

publicRouter.get(
  "/u/:username",
  publicLimiter,
  validate(publicUsernameParamSchema),
  getPublicProfileController
);

publicRouter.get("/sitemap", publicLimiter, getSitemapController);

export default publicRouter;
