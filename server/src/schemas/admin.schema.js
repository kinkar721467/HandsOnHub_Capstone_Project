import { z } from "zod";
import { emailSchema, usernameSchema } from "./auth.schema.js";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID.");

export const listUsersSchema = {
  query: z.object({
    status: z.enum(["All", "Active", "Pending", "Suspended", "Blacklisted"]).optional(),
    q: z.string().max(100).optional(),
    country: z.string().max(80).optional(),
    state: z.string().max(80).optional(),
    college: z.string().max(150).optional(),
    pace: z.enum(["All", "top_performer", "on_track", "needs_attention"]).optional(),
  }),
};

export const getUserByIdSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const updateUserSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(["Active", "Pending", "Suspended", "Blacklisted"]).optional(),
    moderationReason: z.string().trim().max(300).optional(),
    plan: z.enum(["Free", "Pro"]).optional(),
    role: z.enum(["user", "admin"]).optional(),
  }),
};

export const inviteUserSchema = {
  body: z.object({
    username: usernameSchema,
    email: emailSchema,
    college: z.string().trim().max(120).optional(),
  }),
};
