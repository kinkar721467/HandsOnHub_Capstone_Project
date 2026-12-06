import { generateStructuredJson } from "./llm.service.js";
import { PROFILE_ENUMS, sanitizeParsedProfile } from "../schemas/profile.schema.js";

const SYSTEM_PROMPT = `You are a precision CV/Resume parser for a developer & student career platform.
Extract ONLY information explicitly present in the provided resume text and embedded PDF links.
STRICT RULES:
1. Return valid JSON matching the exact schema below.
2. If a field is NOT present in the resume, set it to "" (empty string), false (for booleans), or [] (for empty arrays). NEVER invent, guess, or fabricate values.
3. For enum fields, pick ONLY from the allowed values listed; if none match, use "" (or "Other" where allowed).
4. DATES: Extract all dates whenever present in the CV (otherwise leave ""):
   - basic.dob: "YYYY-MM-DD" if date of birth is stated, else "".
   - work[].start, work[].end, train[].start, train[].end, proj[].start, proj[].end, certs[].start, certs[].end, ach[].date: format as "YYYY-MM" (e.g. "May 2025" -> "2025-05"). If only a year is given, use "YYYY-01". If a job is "Present"/"Current"/"Ongoing", set end: "" and now: true.
   - edu[].start, edu[].end: 4-digit year strings like "2023", "2027".
5. Classify "type" as "Working Professional" only if the candidate has full-time post-graduation professional work experience; otherwise "Student".
6. For "plat", extract only the username/handle (not the full URL) for GitHub, LeetCode, CodeChef, CodeForces, HackerRank, GeeksForGeeks, CodeStudio, InterviewBit, AtCoder.
7. Separate skills into:
   - langs: comma-separated programming languages
   - fw: comma-separated frameworks & libraries
   - tools: comma-separated tools, databases, cloud & DevOps
   - soft: comma-separated soft skills

ALLOWED ENUMS:
- type: ${JSON.stringify(PROFILE_ENUMS.type)}
- gender: ${JSON.stringify(PROFILE_ENUMS.gender)}
- country: ${JSON.stringify(PROFILE_ENUMS.country)}
- edu[].level: ${JSON.stringify(PROFILE_ENUMS.level)}
- edu[].degree: ${JSON.stringify(PROFILE_ENUMS.degree)}
- edu[].branch: ${JSON.stringify(PROFILE_ENUMS.branch)}
- edu[].scType: ${JSON.stringify(PROFILE_ENUMS.scType)}
- edu[].status: ${JSON.stringify(PROFILE_ENUMS.status)}
- basic.looking: ${JSON.stringify(PROFILE_ENUMS.looking)}
- basic.notice: ${JSON.stringify(PROFILE_ENUMS.notice)}
- basic.mode: ${JSON.stringify(PROFILE_ENUMS.mode)}
- work[].type: ${JSON.stringify(PROFILE_ENUMS.empType)}

REQUIRED JSON SHAPE:
{
  "type": "Student",
  "basic": {
    "fullName": "",
    "nick": "",
    "phone": "",
    "gender": "",
    "dob": "",
    "country": "",
    "state": "",
    "city": "",
    "title": "",
    "company": "",
    "exp": "",
    "notice": "",
    "ctc": "",
    "ectc": "",
    "mode": "",
    "locs": "",
    "reloc": false,
    "looking": "",
    "roles": ""
  },
  "edu": [
    {
      "level": "",
      "inst": "",
      "degree": "",
      "branch": "",
      "scType": "",
      "score": "",
      "start": "",
      "end": "",
      "status": ""
    }
  ],
  "skills": {
    "langs": "",
    "fw": "",
    "tools": "",
    "soft": ""
  },
  "bio": "",
  "certs": [{ "name": "", "issuer": "", "start": "", "end": "", "link": "" }],
  "work": [{ "company": "", "title": "", "type": "", "loc": "", "start": "", "end": "", "now": false, "desc": "", "tech": "" }],
  "train": [{ "org": "", "role": "", "start": "", "end": "", "desc": "" }],
  "proj": [{ "title": "", "start": "", "end": "", "desc": "", "tech": "", "link": "" }],
  "ach": [{ "title": "", "date": "", "link": "" }],
  "res": { "linkedin": "", "portfolio": "" },
  "plat": {
    "github": "",
    "leetcode": "",
    "codestudio": "",
    "gfg": "",
    "interviewbit": "",
    "codechef": "",
    "codeforces": "",
    "hackerrank": "",
    "atcoder": ""
  }
}`;

const PLATFORM_LINK_PATTERNS = [
  ["github", /github\.com\/([A-Za-z0-9-]+)/i],
  ["leetcode", /leetcode\.com\/(?:u\/)?([A-Za-z0-9_-]+)/i],
  ["codestudio", /(?:codingninjas|naukri)\.com\/(?:codestudio|code360)\/profile\/([A-Za-z0-9_-]+)/i],
  ["gfg", /(?:auth\.)?geeksforgeeks\.org\/(?:user|profile)\/([A-Za-z0-9_-]+)/i],
  ["interviewbit", /interviewbit\.com\/profile\/([A-Za-z0-9_-]+)/i],
  ["codechef", /codechef\.com\/users\/([A-Za-z0-9_-]+)/i],
  ["codeforces", /codeforces\.com\/profile\/([A-Za-z0-9_.-]+)/i],
  ["hackerrank", /hackerrank\.com\/(?:profile\/)?([A-Za-z0-9_-]+)/i],
  ["atcoder", /atcoder\.jp\/users\/([A-Za-z0-9_-]+)/i],
];

/**
 * Deterministically backfills missing links, platform handles, and phone numbers
 * from raw CV text and embedded PDF link annotations without overwriting LLM values.
 */
export function backfillFromTextAndLinks(sanitized, { text = "", links = [] } = {}) {
  const result = {
    ...sanitized,
    basic: { ...(sanitized.basic || {}) },
    res: { ...(sanitized.res || {}) },
    plat: { ...(sanitized.plat || {}) },
  };

  const textUrls = (String(text).match(/https?:\/\/[^\s)>,\]"']+/gi) || []).map((u) =>
    u.replace(/[.,;!?]+$/, "")
  );
  const allLinks = [...new Set([...(links || []), ...textUrls].map((u) => String(u).trim()))];

  // 1. Phone backfill from tel: links or text
  if (!result.basic.phone) {
    const telLink = allLinks.find((u) => /^tel:/i.test(u));
    if (telLink) {
      result.basic.phone = telLink.replace(/^tel:/i, "").trim();
    } else {
      const phoneMatches = String(text).match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,5}\)|\d{3,5})(?:[\s.-]?\d{3,5}){1,2}/g) || [];
      const validPhone = phoneMatches.find((m) => {
        const digits = m.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      });
      if (validPhone) {
        result.basic.phone = validPhone.trim();
      }
    }
  }

  // 2. LinkedIn, platform handles, and portfolio URL backfill
  for (const url of allLinks) {
    if (/^mailto:|^tel:/i.test(url)) continue;

    if (!result.res.linkedin && /linkedin\.com\/in\//i.test(url)) {
      result.res.linkedin = url;
      continue;
    }

    let matchedPlatform = false;
    for (const [key, regex] of PLATFORM_LINK_PATTERNS) {
      const m = url.match(regex);
      if (m?.[1]) {
        matchedPlatform = true;
        if (!result.plat[key]) {
          result.plat[key] = m[1].replace(/[/?#].*$/, "");
        }
      }
    }

    if (
      !matchedPlatform &&
      !result.res.portfolio &&
      /^https?:\/\//i.test(url) &&
      !/linkedin\.com/i.test(url)
    ) {
      result.res.portfolio = url;
    }
  }

  return result;
}

export async function parseCvWithLlm({ text, links = [], fileName = "" }) {
  const trimmedText = String(text || "").slice(0, 24000);
  const uniqueLinks = [...new Set(links.filter(Boolean))].slice(0, 40);

  const userPrompt = [
    `FILE NAME: ${fileName || "resume.pdf"}`,
    uniqueLinks.length ? `EMBEDDED PDF LINKS:\n${uniqueLinks.join("\n")}` : "",
    `RESUME TEXT:\n${trimmedText}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const rawParsed = await generateStructuredJson({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
  });

  const backfilled = backfillFromTextAndLinks(rawParsed || {}, {
    text,
    links: uniqueLinks,
  });
  return sanitizeParsedProfile(backfilled, fileName);
}
