import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import * as oauthController from "../controllers/oauth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  forgotPasswordSchema,
  loginSchema,
  oauthLoginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  usernameAvailableSchema,
  verifyEmailSchema,
} from "../schemas/auth.schema.js";

const authRouter = Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "Too many authentication requests. Please try again later.",
});

const availabilityLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many username checks. Please try again shortly.",
});

/** GET /api/auth/username-available */
authRouter.get(
  "/username-available",
  availabilityLimiter,
  validate(usernameAvailableSchema),
  authController.usernameAvailable
);

/** POST /api/auth/register */
authRouter.post("/register", authLimiter, validate(registerSchema), authController.register);

/** POST /api/auth/login */
authRouter.post("/login", authLimiter, validate(loginSchema), authController.login);

/** POST /api/auth/verify-email */
authRouter.post("/verify-email", authLimiter, validate(verifyEmailSchema), authController.verifyEmail);

/** POST /api/auth/resend-otp */
authRouter.post("/resend-otp", authLimiter, validate(resendOtpSchema), authController.resendOtp);

/** POST /api/auth/forgot-password */
authRouter.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);

/** POST /api/auth/reset-password */
authRouter.post("/reset-password", authLimiter, validate(resetPasswordSchema), authController.resetPassword);

/** GET  /api/auth/get-me */
authRouter.get("/get-me", authenticate, authController.getMe);

/** GET  /api/auth/refresh-token */
authRouter.get("/refresh-token", authController.refreshToken);

/** GET  /api/auth/logout */
authRouter.get("/logout", authController.logout);

/** GET  /api/auth/logout-all */
authRouter.get("/logout-all", authController.logoutAll);

/** POST /api/auth/oauth */
authRouter.post("/oauth", authLimiter, validate(oauthLoginSchema), oauthController.oauthLogin);

export default authRouter;
