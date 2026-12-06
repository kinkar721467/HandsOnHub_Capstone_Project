import { z } from "zod";

export const updateSettingsSchema = {
  body: z.object({
    notifications: z
      .object({
        emailUpdates: z.boolean().optional(),
        courseReminders: z.boolean().optional(),
        jobAlerts: z.boolean().optional(),
        leaderboardAlerts: z.boolean().optional(),
      })
      .optional(),
    learning: z
      .object({
        dailyGoalMinutes: z.number().int().min(10).max(300).optional(),
        weeklyLessonTarget: z.number().int().min(1).max(50).optional(),
        preferredTrack: z.string().trim().min(1).max(100).optional(),
        autoPlayVideos: z.boolean().optional(),
      })
      .optional(),
    privacy: z
      .object({
        publicProfile: z.boolean().optional(),
        showOnLeaderboard: z.boolean().optional(),
        allowRecruiterReachout: z.boolean().optional(),
      })
      .optional(),
    appearance: z
      .object({
        compactMode: z.boolean().optional(),
        codeFontSize: z.number().int().min(12).max(20).optional(),
      })
      .optional(),
  }),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password is too long"),
  }),
};

export const revokeSessionParamSchema = {
  params: z.object({
    sessionId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid session id"),
  }),
};
