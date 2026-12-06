import { z } from "zod";
import { usernameSchema } from "./auth.schema.js";

export const PROFILE_ENUMS = {
  type: ["Student", "Working Professional"],
  gender: ["Male", "Female", "Non-binary", "Prefer not to say"],
  country: [
    "India",
    "United States",
    "United Kingdom",
    "Canada",
    "Germany",
    "Australia",
    "Singapore",
    "Other",
  ],
  level: ["10th", "12th", "Diploma", "Bachelor’s", "Master’s", "PhD"],
  degree: [
    "B.Tech",
    "B.E.",
    "BCA",
    "B.Sc",
    "B.Com",
    "M.Tech",
    "MCA",
    "MBA",
    "M.Sc",
    "Other",
  ],
  branch: [
    "Computer Science",
    "Information Technology",
    "Electronics",
    "Electrical",
    "Mechanical",
    "Civil",
    "Data Science",
    "Other",
  ],
  status: ["Studying", "Graduated", "Dropped"],
  scType: ["CGPA", "Percentage"],
  looking: ["Internship", "Full-time job", "Internship + Full-time"],
  notice: ["Immediate", "15 days", "30 days", "60 days", "90 days"],
  mode: ["On-site", "Hybrid", "Remote", "Any"],
  empType: ["Full-time", "Part-time", "Internship", "Contract", "Freelance"],
};

const cleanStr = (v) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim());

function pickEnum(value, allowed, aliases = {}) {
  const s = cleanStr(value);
  if (!s) return "";
  const exact = allowed.find((opt) => opt.toLowerCase() === s.toLowerCase());
  if (exact) return exact;
  const alias = aliases[s.toLowerCase()];
  if (alias && allowed.includes(alias)) return alias;
  return "";
}

function normalizeCountry(v) {
  const s = cleanStr(v);
  if (!s) return "";
  const aliases = {
    in: "India",
    ind: "India",
    us: "United States",
    usa: "United States",
    "u.s.": "United States",
    "u.s.a.": "United States",
    uk: "United Kingdom",
    "u.k.": "United Kingdom",
    britain: "United Kingdom",
    england: "United Kingdom",
  };
  return pickEnum(s, PROFILE_ENUMS.country, aliases) || "Other";
}

function normalizeDegree(v) {
  const s = cleanStr(v);
  if (!s) return "";
  const lower = s.toLowerCase().replace(/\s+/g, " ");
  if (/\b(b\.?\s*tech|bachelor\s+of\s+technology)\b/i.test(lower)) return "B.Tech";
  if (/\b(b\.?\s*e\.?|bachelor\s+of\s+engineering)\b/i.test(lower)) return "B.E.";
  if (/\b(bca|bachelor\s+of\s+computer\s+applications)\b/i.test(lower)) return "BCA";
  if (/\b(b\.?\s*sc|bachelor\s+of\s+science)\b/i.test(lower)) return "B.Sc";
  if (/\b(b\.?\s*com|bachelor\s+of\s+commerce)\b/i.test(lower)) return "B.Com";
  if (/\b(m\.?\s*tech|master\s+of\s+technology)\b/i.test(lower)) return "M.Tech";
  if (/\b(mca|master\s+of\s+computer\s+applications)\b/i.test(lower)) return "MCA";
  if (/\b(mba|master\s+of\s+business\s+administration)\b/i.test(lower)) return "MBA";
  if (/\b(m\.?\s*sc|master\s+of\s+science)\b/i.test(lower)) return "M.Sc";
  return pickEnum(s, PROFILE_ENUMS.degree) || "Other";
}

function normalizeBranch(v) {
  const s = cleanStr(v);
  if (!s) return "";
  const lower = s.toLowerCase();
  if (/computer\s*science|cse|\bcs\b|software/i.test(lower)) return "Computer Science";
  if (/information\s*technology|\bit\b/i.test(lower)) return "Information Technology";
  if (/electronics|ece|entc/i.test(lower)) return "Electronics";
  if (/electrical|\beee\b|\bee\b/i.test(lower)) return "Electrical";
  if (/mechanical|\bme\b/i.test(lower)) return "Mechanical";
  if (/civil/i.test(lower)) return "Civil";
  if (/data\s*science|ai\s*&?\s*ml|machine\s*learning|artificial\s*intelligence/i.test(lower)) {
    return "Data Science";
  }
  return pickEnum(s, PROFILE_ENUMS.branch) || "Other";
}

const MONTH_NAMES = {
  jan: "01", january: "01",
  feb: "02", february: "02",
  mar: "03", march: "03",
  apr: "04", april: "04",
  may: "05",
  jun: "06", june: "06",
  jul: "07", july: "07",
  aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  oct: "10", october: "10",
  nov: "11", november: "11",
  dec: "12", december: "12",
};

function normalizeMonth(v) {
  const s = cleanStr(v);
  if (!s || /^(present|current|ongoing|now|till\s*date)$/i.test(s)) return "";

  const ym = s.match(/^(\d{4})[-/](\d{1,2})$/);
  if (ym) {
    const m = Math.min(12, Math.max(1, Number(ym[2])));
    return `${ym[1]}-${String(m).padStart(2, "0")}`;
  }

  const my = s.match(/^(\d{1,2})[-/](\d{4})$/);
  if (my) {
    const m = Math.min(12, Math.max(1, Number(my[1])));
    return `${my[2]}-${String(m).padStart(2, "0")}`;
  }

  const named = s.match(/\b([A-Za-z]+)[.,'\s-]+(\d{2,4})\b/);
  if (named && MONTH_NAMES[named[1].toLowerCase()]) {
    const yr = named[2].length === 2 ? `20${named[2]}` : named[2];
    return `${yr}-${MONTH_NAMES[named[1].toLowerCase()]}`;
  }

  const shortMy = s.match(/^(\d{1,2})[-/](\d{2})$/);
  if (shortMy) {
    const m = Math.min(12, Math.max(1, Number(shortMy[1])));
    return `20${shortMy[2]}-${String(m).padStart(2, "0")}`;
  }

  const yearOnly = s.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearOnly) return `${yearOnly[1]}-01`;
  return "";
}

function normalizeDob(v) {
  const s = cleanStr(v);
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) {
    let first = Number(dmy[1]);
    let second = Number(dmy[2]);
    // Handle MM/DD/YYYY when second component exceeds 12
    if (second > 12 && first <= 12) {
      [first, second] = [second, first];
    }
    const d = String(Math.min(31, Math.max(1, first))).padStart(2, "0");
    const m = String(Math.min(12, Math.max(1, second))).padStart(2, "0");
    return `${dmy[3]}-${m}-${d}`;
  }

  const parsed = Date.parse(s);
  if (!Number.isNaN(parsed)) {
    const dt = new Date(parsed);
    const y = dt.getUTCFullYear();
    if (y >= 1950 && y <= 2015) {
      return dt.toISOString().slice(0, 10);
    }
  }
  return "";
}

function normalizeYear(v) {
  const m = cleanStr(v).match(/\b(19\d{2}|20\d{2})\b/);
  return m ? m[1] : "";
}

function normalizeUrl(v) {
  const s = cleanStr(v);
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) return `https://${s}`;
  return "";
}

function extractHandle(v, regex) {
  const s = cleanStr(v);
  if (!s) return "";
  const m = s.match(regex);
  if (m?.[1]) return m[1].replace(/[/?#].*$/, "");
  if (!s.includes("/") && !s.includes(".")) return s.replace(/^@/, "");
  return "";
}

function sanitizeArray(list, mapItem) {
  if (!Array.isArray(list) || list.length === 0) return [{}];
  const mapped = list
    .map(mapItem)
    .filter((item) => Object.values(item).some((val) => val !== "" && val !== false));
  return mapped.length > 0 ? mapped : [{}];
}

export function sanitizeParsedProfile(raw = {}, fileName = "") {
  const b = raw.basic ?? {};
  const sk = raw.skills ?? {};
  const r = raw.res ?? {};
  const p = raw.plat ?? {};

  const type = pickEnum(raw.type, PROFILE_ENUMS.type) || "Student";

  const basic = {
    fullName: cleanStr(b.fullName),
    nick: cleanStr(b.nick),
    phone: cleanStr(b.phone),
    gender: pickEnum(b.gender, PROFILE_ENUMS.gender),
    dob: normalizeDob(b.dob),
    country: normalizeCountry(b.country),
    state: cleanStr(b.state),
    city: cleanStr(b.city),
    title: cleanStr(b.title),
    company: cleanStr(b.company),
    exp: cleanStr(b.exp),
    notice: pickEnum(b.notice, PROFILE_ENUMS.notice),
    ctc: cleanStr(b.ctc),
    ectc: cleanStr(b.ectc),
    mode: pickEnum(b.mode, PROFILE_ENUMS.mode),
    locs: cleanStr(b.locs),
    reloc: Boolean(b.reloc),
    looking: pickEnum(b.looking, PROFILE_ENUMS.looking),
    roles: cleanStr(b.roles),
  };

  const edu = sanitizeArray(raw.edu, (item = {}) => ({
    level: pickEnum(item.level, PROFILE_ENUMS.level, {
      bachelor: "Bachelor’s",
      bachelors: "Bachelor’s",
      "bachelor's": "Bachelor’s",
      master: "Master’s",
      masters: "Master’s",
      "master's": "Master’s",
    }),
    inst: cleanStr(item.inst),
    degree: normalizeDegree(item.degree),
    branch: normalizeBranch(item.branch),
    scType: pickEnum(item.scType, PROFILE_ENUMS.scType, { gpa: "CGPA" }),
    score: cleanStr(item.score),
    start: normalizeYear(item.start),
    end: normalizeYear(item.end),
    status: pickEnum(item.status, PROFILE_ENUMS.status),
  }));

  const skills = {
    langs: cleanStr(sk.langs),
    fw: cleanStr(sk.fw),
    tools: cleanStr(sk.tools),
    soft: cleanStr(sk.soft),
  };

  const certs = sanitizeArray(raw.certs, (item = {}) => ({
    name: cleanStr(item.name),
    issuer: cleanStr(item.issuer),
    start: normalizeMonth(item.start),
    end: normalizeMonth(item.end),
    link: normalizeUrl(item.link),
  }));

  const work = sanitizeArray(raw.work, (item = {}) => ({
    company: cleanStr(item.company),
    title: cleanStr(item.title),
    type: pickEnum(item.type, PROFILE_ENUMS.empType),
    loc: cleanStr(item.loc),
    start: normalizeMonth(item.start),
    end: item.now ? "" : normalizeMonth(item.end),
    now: Boolean(item.now),
    desc: cleanStr(item.desc),
    tech: cleanStr(item.tech),
  }));

  const train = sanitizeArray(raw.train, (item = {}) => ({
    org: cleanStr(item.org),
    role: cleanStr(item.role),
    start: normalizeMonth(item.start),
    end: normalizeMonth(item.end),
    desc: cleanStr(item.desc),
  }));

  const proj = sanitizeArray(raw.proj, (item = {}) => ({
    title: cleanStr(item.title),
    start: normalizeMonth(item.start),
    end: normalizeMonth(item.end),
    desc: cleanStr(item.desc),
    tech: cleanStr(item.tech),
    link: normalizeUrl(item.link),
  }));

  const ach = sanitizeArray(raw.ach, (item = {}) => ({
    title: cleanStr(item.title),
    date: normalizeMonth(item.date),
    link: normalizeUrl(item.link),
  }));

  const res = {
    file: cleanStr(fileName) || cleanStr(r.file),
    linkedin: normalizeUrl(r.linkedin),
    portfolio: normalizeUrl(r.portfolio),
  };

  const plat = {
    github: extractHandle(p.github, /github\.com\/([A-Za-z0-9-]+)/i),
    leetcode: extractHandle(p.leetcode, /leetcode\.com\/(?:u\/)?([A-Za-z0-9_-]+)/i),
    codestudio: extractHandle(p.codestudio, /(?:codingninjas|naukri)\.com\/(?:codestudio|code360)\/profile\/([A-Za-z0-9_-]+)/i),
    gfg: extractHandle(p.gfg, /(?:auth\.)?geeksforgeeks\.org\/(?:user|profile)\/([A-Za-z0-9_-]+)/i),
    interviewbit: extractHandle(p.interviewbit, /interviewbit\.com\/profile\/([A-Za-z0-9_-]+)/i),
    codechef: extractHandle(p.codechef, /codechef\.com\/users\/([A-Za-z0-9_-]+)/i),
    codeforces: extractHandle(p.codeforces, /codeforces\.com\/profile\/([A-Za-z0-9_.-]+)/i),
    hackerrank: extractHandle(p.hackerrank, /hackerrank\.com\/(?:profile\/)?([A-Za-z0-9_-]+)/i),
    atcoder: extractHandle(p.atcoder, /atcoder\.jp\/users\/([A-Za-z0-9_-]+)/i),
  };

  return {
    type,
    basic,
    edu,
    skills,
    bio: cleanStr(raw.bio),
    certs,
    work,
    train,
    proj,
    ach,
    res,
    plat,
  };
}


export const parseCvSchema = {
  body: z.object({
    text: z
      .string({
        required_error:
          "Could not read enough text from this PDF. Please upload a text-based PDF resume.",
      })
      .refine((v) => v.trim().length >= 30, {
        message:
          "Could not read enough text from this PDF. Please upload a text-based PDF resume.",
      }),
    links: z.array(z.string()).optional().default([]),
    fileName: z
      .string()
      .optional()
      .default("")
      .refine((v) => !v || v.toLowerCase().endsWith(".pdf"), {
        message: "Only PDF resumes (.pdf) are supported.",
      }),
  }),
};

export const upsertProfileSchema = {
  body: z.object({}).passthrough(),
};

export const uploadCvFileSchema = {
  body: z.object({
    fileName: z
      .string({ required_error: "Only PDF resumes (.pdf) are supported." })
      .refine((v) => v.toLowerCase().endsWith(".pdf"), {
        message: "Only PDF resumes (.pdf) are supported.",
      }),
    fileData: z
      .string({ required_error: "Missing PDF file data." })
      .min(1, "Missing PDF file data."),
  }),
};

export const updateUsernameSchema = {
  body: z.object({
    username: usernameSchema,
  }).strict(),
};

const stripHtml = (val) => val.replace(/<[^>]*>/g, "").trim();

const safeText = (maxLen) =>
  z
    .string()
    .transform(stripHtml)
    .refine((v) => v.length <= maxLen, {
      message: `Must be at most ${maxLen} characters.`,
    });

const optionalEnum = (allowed) =>
  z.union([z.literal(""), z.enum(allowed)]).optional();

const monthSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-(0[1-9]|1[0-2])$/.test(v), {
    message: "Date must be in YYYY-MM format.",
  });

const yearSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || /^(19\d{2}|20\d{2})$/.test(v), {
    message: "Year must be a 4-digit year (e.g. 2024).",
  });

const dobSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), {
    message: "Date of birth must be in YYYY-MM-DD format.",
  });

const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be at most 500 characters.")
  .refine(
    (v) => {
      if (v === "") return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with http:// or https://." }
  );

const handleSchema = z
  .string()
  .trim()
  .max(64, "Handle must be at most 64 characters.")
  .refine((v) => v === "" || /^[A-Za-z0-9_.-]+$/.test(v), {
    message: "Handle may only contain letters, numbers, underscores, hyphens, and dots.",
  });

function checkDateRange(obj, ctx, allowNow = false) {
  if (allowNow && obj.now) return;
  if (obj.start && obj.end && obj.start > obj.end) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["end"],
      message: "End date cannot be earlier than start date.",
    });
  }
}

export const basicSectionSchema = {
  body: z
    .object({
      type: z.enum(PROFILE_ENUMS.type).optional(),
      basic: z
        .object({
          fullName: safeText(120).optional(),
          nick: safeText(60).optional(),
          phone: safeText(30).optional(),
          gender: optionalEnum(PROFILE_ENUMS.gender),
          dob: dobSchema.optional(),
          country: optionalEnum(PROFILE_ENUMS.country),
          state: safeText(80).optional(),
          city: safeText(80).optional(),
          title: safeText(120).optional(),
          company: safeText(120).optional(),
          exp: safeText(40).optional(),
          notice: optionalEnum(PROFILE_ENUMS.notice),
          ctc: safeText(40).optional(),
          ectc: safeText(40).optional(),
          mode: optionalEnum(PROFILE_ENUMS.mode),
          locs: safeText(200).optional(),
          reloc: z.boolean().optional(),
          looking: optionalEnum(PROFILE_ENUMS.looking),
          roles: safeText(200).optional(),
        })
        .strict(),
    })
    .strict(),
};

const eduItemSchema = z
  .object({
    level: optionalEnum(PROFILE_ENUMS.level),
    inst: safeText(150).optional(),
    degree: optionalEnum(PROFILE_ENUMS.degree),
    branch: optionalEnum(PROFILE_ENUMS.branch),
    scType: optionalEnum(PROFILE_ENUMS.scType),
    score: safeText(20).optional(),
    start: yearSchema.optional(),
    end: yearSchema.optional(),
    status: optionalEnum(PROFILE_ENUMS.status),
  })
  .strict()
  .superRefine((obj, ctx) => checkDateRange(obj, ctx));

export const educationSectionSchema = {
  body: z
    .object({
      edu: z
        .array(eduItemSchema)
        .max(10, "Maximum 10 education entries allowed."),
    })
    .strict(),
};

export const skillsSectionSchema = {
  body: z
    .object({
      skills: z
        .object({
          langs: safeText(500).optional(),
          fw: safeText(500).optional(),
          tools: safeText(500).optional(),
          soft: safeText(500).optional(),
        })
        .strict(),
    })
    .strict(),
};

export const bioSectionSchema = {
  body: z
    .object({
      bio: safeText(500),
    })
    .strict(),
};

const certItemSchema = z
  .object({
    name: safeText(150).optional(),
    issuer: safeText(120).optional(),
    start: monthSchema.optional(),
    end: monthSchema.optional(),
    link: safeHttpUrlSchema.optional(),
  })
  .strict()
  .superRefine((obj, ctx) => checkDateRange(obj, ctx));

export const certificationsSectionSchema = {
  body: z
    .object({
      certs: z
        .array(certItemSchema)
        .max(30, "Maximum 30 certifications allowed."),
    })
    .strict(),
};

const workItemSchema = z
  .object({
    company: safeText(120).optional(),
    title: safeText(120).optional(),
    type: optionalEnum(PROFILE_ENUMS.empType),
    loc: safeText(120).optional(),
    start: monthSchema.optional(),
    end: monthSchema.optional(),
    now: z.boolean().optional(),
    desc: safeText(2000).optional(),
    tech: safeText(500).optional(),
  })
  .strict()
  .superRefine((obj, ctx) => checkDateRange(obj, ctx, true));

export const workSectionSchema = {
  body: z
    .object({
      work: z.array(workItemSchema).max(20, "Maximum 20 work entries allowed."),
    })
    .strict(),
};

const trainItemSchema = z
  .object({
    org: safeText(150).optional(),
    role: safeText(120).optional(),
    start: monthSchema.optional(),
    end: monthSchema.optional(),
    desc: safeText(2000).optional(),
  })
  .strict()
  .superRefine((obj, ctx) => checkDateRange(obj, ctx));

export const trainingsSectionSchema = {
  body: z
    .object({
      train: z
        .array(trainItemSchema)
        .max(20, "Maximum 20 trainings allowed."),
    })
    .strict(),
};

const projItemSchema = z
  .object({
    title: safeText(150).optional(),
    start: monthSchema.optional(),
    end: monthSchema.optional(),
    desc: safeText(2000).optional(),
    tech: safeText(500).optional(),
    link: safeHttpUrlSchema.optional(),
  })
  .strict()
  .superRefine((obj, ctx) => checkDateRange(obj, ctx));

export const projectsSectionSchema = {
  body: z
    .object({
      proj: z
        .array(projItemSchema)
        .max(20, "Maximum 20 projects allowed."),
    })
    .strict(),
};

const achItemSchema = z
  .object({
    title: safeText(200).optional(),
    date: monthSchema.optional(),
    link: safeHttpUrlSchema.optional(),
  })
  .strict();

export const achievementsSectionSchema = {
  body: z
    .object({
      ach: z
        .array(achItemSchema)
        .max(30, "Maximum 30 achievements allowed."),
    })
    .strict(),
};

export const linksSectionSchema = {
  body: z
    .object({
      res: z
        .object({
          linkedin: safeHttpUrlSchema.optional(),
          portfolio: safeHttpUrlSchema.optional(),
          file: safeText(200).optional(),
        })
        .strict()
        .optional(),
      plat: z
        .object({
          github: handleSchema.optional(),
          leetcode: handleSchema.optional(),
          codestudio: handleSchema.optional(),
          gfg: handleSchema.optional(),
          interviewbit: handleSchema.optional(),
          codechef: handleSchema.optional(),
          codeforces: handleSchema.optional(),
          hackerrank: handleSchema.optional(),
          atcoder: handleSchema.optional(),
        })
        .strict()
        .optional(),
    })
    .strict(),
};

export const avatarUploadSchema = {
  body: z
    .object({
      fileData: z.string().min(1, "Missing avatar image data."),
    })
    .strict(),
};

export const privacySectionSchema = {
  body: z
    .object({
      isPublic: z.boolean().optional(),
      showEmail: z.boolean().optional(),
      showPhone: z.boolean().optional(),
      showDob: z.boolean().optional(),
      showLocation: z.boolean().optional(),
      leaderboardOptIn: z.boolean().optional(),
      sections: z
        .object({
          education: z.boolean().optional(),
          skills: z.boolean().optional(),
          bio: z.boolean().optional(),
          certifications: z.boolean().optional(),
          trainings: z.boolean().optional(),
          projects: z.boolean().optional(),
          achievements: z.boolean().optional(),
          links: z.boolean().optional(),
          platforms: z.boolean().optional(),
        })
        .strict()
        .optional(),
    })
    .strict(),
};
