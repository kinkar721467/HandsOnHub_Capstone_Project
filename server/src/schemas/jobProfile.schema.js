import { z } from "zod";

const objectIdParam = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid job profile id"),
});

const stringList = z.array(z.string().trim().min(1).max(200)).max(30).default([]);

const customPlanItem = z.object({
  skill: z.string().trim().min(1).max(80),
  title: z.string().trim().max(140).optional().default(""),
  steps: z.array(z.string().trim().min(1).max(200)).max(10).default([]),
});

export const createAdminJobSchema = {
  body: z.object({
    role: z.string().trim().min(2).max(140),
    co: z.string().trim().min(1).max(120),
    l: z.string().trim().max(4).optional().default(""),
    c: z.string().trim().max(20).optional().default("#7c3aed"),
    loc: z.string().trim().max(100).optional().default("Bengaluru"),
    mode: z.enum(["Remote", "Hybrid", "On-site"]).optional().default("Hybrid"),
    type: z.enum(["Full-time", "Internship", "Contract"]).optional().default("Full-time"),
    lpa: z.string().trim().max(40).optional().default("12–24"),
    hi: z.number().min(0).max(500).optional(),
    exp: z.string().trim().max(40).optional().default("0–2 yrs"),
    desc: z.string().trim().max(2000).optional().default(""),
    resp: stringList.optional().default([]),
    req: stringList.optional().default([]),
    nice: stringList.optional().default([]),
    customPlans: z.array(customPlanItem).max(30).optional().default([]),
    status: z.enum(["Published", "Draft"]).optional().default("Published"),
  }),
};

export const updateAdminJobSchema = {
  params: objectIdParam,
  body: createAdminJobSchema.body.partial(),
};

export const updateAdminJobStatusSchema = {
  params: objectIdParam,
  body: z.object({
    status: z.enum(["Published", "Draft"]),
  }),
};

export const jobIdParamSchema = {
  params: objectIdParam,
};

export const checkJobMatchSchema = {
  params: objectIdParam,
  body: z.object({
    extraSkills: z.array(z.string().trim().min(1).max(80)).max(40).optional().default([]),
  }),
};

export const toggleLearnedSkillSchema = {
  body: z.object({
    skill: z.string().trim().min(1).max(80),
  }),
};
