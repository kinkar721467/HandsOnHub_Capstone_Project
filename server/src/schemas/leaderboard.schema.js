import { z } from "zod";

export const getLeaderboardSchema = {
  query: z
    .object({
      scope: z.enum(["global", "college", "country", "weekly"]).optional().default("global"),
      college: z.string().trim().max(120).optional().default(""),
      country: z.string().trim().max(120).optional().default(""),
      page: z.coerce.number().int().min(1).max(500).optional().default(1),
      limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    })
    .superRefine((q, ctx) => {
      if (q.scope === "college" && !q.college) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["college"],
          message: "College query parameter is required when scope is 'college'.",
        });
      }
      if (q.scope === "country" && !q.country) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["country"],
          message: "Country query parameter is required when scope is 'country'.",
        });
      }
    }),
};
