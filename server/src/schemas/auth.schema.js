import { z } from "zod";
import {
  isReservedUsername,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_REGEX,
} from "../utils/username.js";

export const usernameSchema = z
  .string({ required_error: "Username is required." })
  .trim()
  .toLowerCase()
  .min(USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters.`)
  .max(USERNAME_MAX_LENGTH, `Username must be at most ${USERNAME_MAX_LENGTH} characters.`)
  .regex(
    USERNAME_REGEX,
    "Username may only contain lowercase letters, numbers, and underscores."
  )
  .refine((val) => !isReservedUsername(val), {
    message: "This username is reserved and cannot be used.",
  });

export const emailSchema = z
  .string({ required_error: "Email is required." })
  .trim()
  .toLowerCase()
  .email("Please provide a valid email address.");

export const passwordSchema = z
  .string({ required_error: "Password is required." })
  .min(8, "Password must be at least 8 characters.");

export const registerSchema = {
  body: z.object({
    email: emailSchema,
    password: passwordSchema,
  }),
};

export const loginSchema = {
  body: z.object({
    email: emailSchema,
    password: z
      .string({ required_error: "Password is required." })
      .min(1, "Password is required."),
  }),
};

export const verifyEmailSchema = {
  body: z.object({
    email: emailSchema,
    otp: z
      .string({ required_error: "OTP is required." })
      .trim()
      .min(1, "OTP is required."),
  }),
};

export const resendOtpSchema = {
  body: z.object({
    email: emailSchema,
  }),
};

export const forgotPasswordSchema = {
  body: z.object({
    email: emailSchema,
  }),
};

export const resetPasswordSchema = {
  body: z.object({
    email: emailSchema,
    token: z
      .string({ required_error: "Reset token is required." })
      .trim()
      .min(1, "Reset token is required."),
    newPassword: passwordSchema,
  }),
};

export const oauthLoginSchema = {
  body: z.object({
    idToken: z
      .string({ required_error: "Firebase ID token is required." })
      .trim()
      .min(1, "Firebase ID token is required."),
    provider: z.enum(["google", "github"], {
      error: "Provider must be 'google' or 'github'.",
    }),
  }),
};

export const usernameAvailableSchema = {
  query: z.object({
    username: usernameSchema,
  }),
};
