import { z } from "zod";

const SAFE_URL_MESSAGE = "URL must start with http:// or https://";

function isSafeHttpUrl(val) {
  if (!val) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const urlField = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeHttpUrl, { message: SAFE_URL_MESSAGE });

const objectIdParam = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid tool id"),
});

const slugParam = z.object({
  slug: z.string().trim().min(1).max(120),
});

export const createToolSchema = {
  body: z
    .object({
      title: z.string().trim().min(2, "Title must be at least 2 characters").max(100),
      description: z.string().trim().max(500).optional().default(""),
      category: z.string().trim().min(1, "Category is required").max(60),
      url: urlField.optional().default(""),
      launchMode: z.enum(["embed", "external", "internal"]).optional().default("embed"),
      status: z.enum(["live", "stopped", "coming_soon"]).optional().default("live"),
      icon: z.string().trim().max(40).optional().default("circuit"),
      accentColor: z.string().trim().max(40).optional().default("var(--b)"),
      tags: z.array(z.string().trim().min(1).max(32)).max(12).optional().default([]),
      isFeatured: z.boolean().optional().default(false),
      order: z.number().int().min(0).max(10000).optional().default(0),
    })
    .superRefine((data, ctx) => {
      if (data.status === "live" && data.launchMode !== "internal" && !data.url) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["url"],
          message: "A valid tool URL is required when status is Live",
        });
      }
    }),
};

export const updateToolSchema = {
  params: objectIdParam,
  body: z
    .object({
      title: z.string().trim().min(2).max(100).optional(),
      description: z.string().trim().max(500).optional(),
      category: z.string().trim().min(1).max(60).optional(),
      url: urlField.optional(),
      launchMode: z.enum(["embed", "external", "internal"]).optional(),
      status: z.enum(["live", "stopped", "coming_soon"]).optional(),
      icon: z.string().trim().max(40).optional(),
      accentColor: z.string().trim().max(40).optional(),
      tags: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
      isFeatured: z.boolean().optional(),
      order: z.number().int().min(0).max(10000).optional(),
    })
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "At least one field is required",
    }),
};

export const updateToolStatusSchema = {
  params: objectIdParam,
  body: z.object({
    status: z.enum(["live", "stopped", "coming_soon"]),
  }),
};

export const deleteToolSchema = {
  params: objectIdParam,
};

export const trackToolOpenSchema = {
  params: slugParam,
};
