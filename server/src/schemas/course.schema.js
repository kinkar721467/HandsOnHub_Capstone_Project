import { z } from "zod";

function isSafeHttpOrAssetUrl(val) {
  if (!val) return true;
  if (val.startsWith("/api/courses/assets/")) return true;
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
  .max(600)
  .refine(isSafeHttpOrAssetUrl, { message: "URL must start with http:// or https://" });

const quizQuestionSchema = z.object({
  id: z.string().trim().min(1).max(80),
  question: z.string().trim().min(1).max(600),
  options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
  correctIndex: z.number().int().min(0).max(5),
  explanation: z.string().trim().max(600).optional().default(""),
});

const quizSchema = z
  .object({
    title: z.string().trim().max(140).optional().default("Topic Practice Quiz"),
    questions: z.array(quizQuestionSchema).max(50).default([]),
  })
  .nullable()
  .optional();

const courseNodeSchema = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.object({
      id: z.string().trim().min(1).max(80),
      type: z.literal("folder"),
      title: z.string().trim().min(1).max(160),
      description: z.string().trim().max(500).optional().default(""),
      quiz: quizSchema,
      children: z.array(courseNodeSchema).max(100).optional().default([]),
    }),
    z.object({
      id: z.string().trim().min(1).max(80),
      type: z.literal("lesson"),
      title: z.string().trim().min(1).max(160),
      description: z.string().trim().max(500).optional().default(""),
      contentType: z.enum(["youtube", "pdf", "text", "tool"]).default("text"),
      youtubeUrl: urlField.optional().default(""),
      pdfUrl: urlField.optional().default(""),
      pdfFileName: z.string().trim().max(200).optional().default(""),
      textContent: z.string().max(50000).optional().default(""),
      toolUrl: urlField.optional().default(""),
      toolTitle: z.string().trim().max(120).optional().default(""),
      durationMinutes: z.number().min(0).max(600).optional().default(0),
    }),
  ])
);

const objectIdParam = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid course id"),
});

export const createCourseSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(140),
    subtitle: z.string().trim().max(300).optional().default(""),
    description: z.string().trim().max(2000).optional().default(""),
    category: z.string().trim().min(1).max(80).default("Electrical Engineering"),
    status: z.enum(["Published", "Draft"]).optional().default("Draft"),
    gradient: z.array(z.string().trim().max(30)).length(2).optional(),
    icon: z.string().trim().max(40).optional().default("bolt"),
    order: z.number().int().min(0).max(10000).optional().default(0),
    nodes: z.array(courseNodeSchema).max(100).optional().default([]),
  }),
};

export const updateCourseSchema = {
  params: objectIdParam,
  body: z
    .object({
      title: z.string().trim().min(2).max(140).optional(),
      subtitle: z.string().trim().max(300).optional(),
      description: z.string().trim().max(2000).optional(),
      category: z.string().trim().min(1).max(80).optional(),
      status: z.enum(["Published", "Draft"]).optional(),
      gradient: z.array(z.string().trim().max(30)).length(2).optional(),
      icon: z.string().trim().max(40).optional(),
      order: z.number().int().min(0).max(10000).optional(),
      nodes: z.array(courseNodeSchema).max(100).optional(),
    })
    .refine((obj) => Object.keys(obj).length > 0, {
      message: "At least one field is required",
    }),
};

export const updateCourseStatusSchema = {
  params: objectIdParam,
  body: z.object({
    status: z.enum(["Published", "Draft"]),
  }),
};

export const deleteCourseSchema = {
  params: objectIdParam,
};

export const uploadCoursePdfSchema = {
  params: objectIdParam,
  body: z.object({
    fileName: z.string().trim().min(1).max(200),
    dataUrl: z.string().min(20),
  }),
};

export const slugParamSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
  }),
};

export const assetParamSchema = {
  params: z.object({
    assetId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid asset id"),
  }),
};

export const completeLessonSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
    nodeId: z.string().trim().min(1).max(80),
  }),
  body: z.object({
    completed: z.boolean().optional().default(true),
  }),
};

export const submitQuizSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
    nodeId: z.string().trim().min(1).max(80),
  }),
  body: z.object({
    answers: z.array(z.number().int().min(-1).max(10)),
  }),
};

export const listCommentsSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
    nodeId: z.string().trim().min(1).max(100),
  }),
};

export const createCommentSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
    nodeId: z.string().trim().min(1).max(100),
  }),
  body: z.object({
    tab: z.enum(["discussion", "qa"]).optional().default("discussion"),
    text: z.string().trim().min(1, "Comment cannot be empty").max(3000),
  }),
};

export const replyCommentSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
    commentId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid comment id"),
  }),
  body: z.object({
    text: z.string().trim().min(1, "Reply cannot be empty").max(2000),
  }),
};

export const likeCommentSchema = {
  params: z.object({
    slug: z.string().trim().min(1).max(160),
    commentId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid comment id"),
  }),
};
