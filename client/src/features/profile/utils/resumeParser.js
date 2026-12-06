import { parseCvApi } from "../api/profile.api";

/* ── PDF-only validation & layout-aware extraction ──────── */
function isPdfFile(file) {
  const name = (file?.name || "").toLowerCase();
  const mime = (file?.type || "").toLowerCase();
  return name.endsWith(".pdf") && (!mime || mime === "application/pdf");
}

function groupLinesFromItems(items) {
  let lastY = null;
  let line = "";
  const lines = [];

  for (const item of items) {
    const str = item.str || "";
    if (!str.trim() && !line) continue;
    const y = item.transform?.[5];
    if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 4) {
      if (line.trim()) lines.push(line.trim());
      line = str;
    } else {
      line += (line && str && !line.endsWith(" ") && !str.startsWith(" ") ? " " : "") + str;
    }
    lastY = y;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function extractPageTextLayoutAware(items, pageWidth) {
  const positioned = items.filter((it) => (it.str || "").trim().length > 0);
  if (positioned.length === 0) return "";

  // Detect 2-column layouts by checking if substantial content sits on both sides of page center
  const midX = pageWidth * 0.48;
  const leftItems = [];
  const rightItems = [];
  for (const it of positioned) {
    const x = it.transform?.[4] ?? 0;
    if (x < midX) leftItems.push(it);
    else rightItems.push(it);
  }

  const isTwoColumn =
    leftItems.length >= 12 &&
    rightItems.length >= 12 &&
    leftItems.some((it) => (it.transform?.[4] ?? 0) < pageWidth * 0.3) &&
    rightItems.some((it) => (it.transform?.[4] ?? 0) > pageWidth * 0.55);

  if (isTwoColumn) {
    const sortByYThenX = (a, b) => {
      const dy = (b.transform?.[5] ?? 0) - (a.transform?.[5] ?? 0);
      if (Math.abs(dy) > 4) return dy;
      return (a.transform?.[4] ?? 0) - (b.transform?.[4] ?? 0);
    };
    const leftLines = groupLinesFromItems([...leftItems].sort(sortByYThenX));
    const rightLines = groupLinesFromItems([...rightItems].sort(sortByYThenX));
    return [...leftLines, "", ...rightLines].join("\n");
  }

  return groupLinesFromItems(items).join("\n");
}

export async function extractPdfData(file) {
  if (!isPdfFile(file)) {
    throw new Error("Only PDF files (.pdf) are supported.");
  }

  const buffer = await file.arrayBuffer();
  const header = new TextDecoder("ascii").decode(buffer.slice(0, 5));
  if (header !== "%PDF-") {
    throw new Error("Invalid PDF file. Please upload a valid .pdf resume.");
  }

  const [pdfjsLib, workerMod] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;

  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages = [];
  const links = new Set();

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const [content, annotations] = await Promise.all([
      page.getTextContent(),
      page.getAnnotations().catch(() => []),
    ]);

    for (const ann of annotations) {
      const linkUrl = ann?.url || ann?.unsafeUrl;
      if (ann?.subtype === "Link" && linkUrl) {
        links.add(linkUrl);
      }
    }

    const pageText = extractPageTextLayoutAware(content.items, viewport.width);
    if (pageText) pages.push(pageText);
  }

  return {
    text: pages.join("\n\n"),
    links: [...links],
  };
}

export async function extractTextFromResume(file) {
  const { text } = await extractPdfData(file);
  return text;
}

/* ── Dictionaries & Patterns ────────────────────────────── */
const LANGUAGES = [
  "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "C", "Go", "Rust",
  "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "SQL", "HTML", "CSS", "Dart",
  "Bash", "Shell", "MATLAB", "Perl", "Solidity",
];

const FRAMEWORKS = [
  "React", "Next.js", "Vue", "Nuxt", "Angular", "Svelte", "Node.js", "Express",
  "NestJS", "Fastify", "Django", "Flask", "FastAPI", "Spring Boot", "Spring",
  "Tailwind CSS", "Tailwind", "Bootstrap", "Material UI", "Redux", "GraphQL",
  "React Native", "Flutter", "TensorFlow", "PyTorch", "Scikit-learn", "Pandas",
  "NumPy", "Laravel", "Ruby on Rails", "ASP.NET", "Electron", "Vite",
];

const TOOLS = [
  "Git", "GitHub", "GitLab", "Docker", "Kubernetes", "AWS", "Azure", "GCP",
  "Google Cloud", "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite",
  "Firebase", "Supabase", "Linux", "Nginx", "Jenkins", "GitHub Actions",
  "CI/CD", "Terraform", "Figma", "Jira", "Postman", "VS Code", "Webpack",
  "Prisma", "Mongoose", "Kafka", "Elasticsearch", "Vercel", "Netlify",
];

const SOFT_SKILLS = [
  "Communication", "Leadership", "Problem-solving", "Problem Solving",
  "Teamwork", "Collaboration", "Time Management", "Agile", "Scrum",
  "Critical Thinking", "Adaptability", "Mentoring", "Public Speaking",
  "Project Management", "Analytical",
];

const MONTHS_MAP = {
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

const DEGREE_MAP = [
  { pattern: /\b(b\.?\s*tech|bachelor\s+of\s+technology)\b/i, value: "B.Tech", level: "Bachelor’s" },
  { pattern: /\b(b\.?\s*e\.?|bachelor\s+of\s+engineering)\b/i, value: "B.E.", level: "Bachelor’s" },
  { pattern: /\b(bca|bachelor\s+of\s+computer\s+applications)\b/i, value: "BCA", level: "Bachelor’s" },
  { pattern: /\b(b\.?\s*sc|bachelor\s+of\s+science)\b/i, value: "B.Sc", level: "Bachelor’s" },
  { pattern: /\b(b\.?\s*com|bachelor\s+of\s+commerce)\b/i, value: "B.Com", level: "Bachelor’s" },
  { pattern: /\b(m\.?\s*tech|master\s+of\s+technology)\b/i, value: "M.Tech", level: "Master’s" },
  { pattern: /\b(mca|master\s+of\s+computer\s+applications)\b/i, value: "MCA", level: "Master’s" },
  { pattern: /\b(mba|master\s+of\s+business\s+administration)\b/i, value: "MBA", level: "Master’s" },
  { pattern: /\b(m\.?\s*sc|master\s+of\s+science)\b/i, value: "M.Sc", level: "Master’s" },
  { pattern: /\b(ph\.?\s*d|doctorate)\b/i, value: "Other", level: "PhD" },
  { pattern: /\b(diploma)\b/i, value: "Other", level: "Diploma" },
  { pattern: /\b(12th|hsc|higher\s+secondary|intermediate|class\s*xii)\b/i, value: "Other", level: "12th" },
  { pattern: /\b(10th|ssc|matriculation|class\s*x)\b/i, value: "Other", level: "10th" },
];

const BRANCH_MAP = [
  { pattern: /\b(computer\s+science|cse|cs\b)\b/i, value: "Computer Science" },
  { pattern: /\b(information\s+technology|it\b)\b/i, value: "Information Technology" },
  { pattern: /\b(electronics|ece|communication)\b/i, value: "Electronics" },
  { pattern: /\b(electrical|eee)\b/i, value: "Electrical" },
  { pattern: /\b(mechanical)\b/i, value: "Mechanical" },
  { pattern: /\b(civil)\b/i, value: "Civil" },
  { pattern: /\b(data\s+science|ai|machine\s+learning|artificial\s+intelligence)\b/i, value: "Data Science" },
];

const CITY_STATE_COUNTRY = [
  { city: "Bengaluru", aliases: ["bengaluru", "bangalore"], state: "Karnataka", country: "India" },
  { city: "Hyderabad", aliases: ["hyderabad"], state: "Telangana", country: "India" },
  { city: "Pune", aliases: ["pune"], state: "Maharashtra", country: "India" },
  { city: "Mumbai", aliases: ["mumbai", "bombay"], state: "Maharashtra", country: "India" },
  { city: "Chennai", aliases: ["chennai", "madras"], state: "Tamil Nadu", country: "India" },
  { city: "New Delhi", aliases: ["new delhi", "delhi"], state: "Delhi", country: "India" },
  { city: "Gurugram", aliases: ["gurugram", "gurgaon"], state: "Haryana", country: "India" },
  { city: "Noida", aliases: ["noida"], state: "Uttar Pradesh", country: "India" },
  { city: "Kolkata", aliases: ["kolkata", "calcutta"], state: "West Bengal", country: "India" },
  { city: "Ahmedabad", aliases: ["ahmedabad"], state: "Gujarat", country: "India" },
  { city: "Jaipur", aliases: ["jaipur"], state: "Rajasthan", country: "India" },
  { city: "Kochi", aliases: ["kochi", "cochin"], state: "Kerala", country: "India" },
  { city: "Indore", aliases: ["indore"], state: "Madhya Pradesh", country: "India" },
  { city: "Chandigarh", aliases: ["chandigarh"], state: "Chandigarh", country: "India" },
  { city: "San Francisco", aliases: ["san francisco"], state: "California", country: "United States" },
  { city: "New York", aliases: ["new york", "nyc"], state: "New York", country: "United States" },
  { city: "Seattle", aliases: ["seattle"], state: "Washington", country: "United States" },
  { city: "Austin", aliases: ["austin"], state: "Texas", country: "United States" },
  { city: "London", aliases: ["london"], state: "Greater London", country: "United Kingdom" },
  { city: "Toronto", aliases: ["toronto"], state: "Ontario", country: "Canada" },
  { city: "Berlin", aliases: ["berlin"], state: "Berlin", country: "Germany" },
  { city: "Sydney", aliases: ["sydney"], state: "New South Wales", country: "Australia" },
  { city: "Singapore", aliases: ["singapore"], state: "Singapore", country: "Singapore" },
];

const COUNTRY_NAMES = [
  "India", "United States", "United Kingdom", "Canada", "Germany", "Australia", "Singapore",
];

/* ── Helpers ────────────────────────────────────────────── */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchKeywords(text, list) {
  const found = [];
  for (const item of list) {
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9])${escapeRegex(item)}(?:$|[^a-zA-Z0-9])`, "i");
    if (regex.test(text)) {
      found.push(item);
    }
  }
  return Array.from(new Set(found));
}

function parseMonthYear(str) {
  if (!str) return "";
  const m = str.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[,\s\-/]+((?:19|20)\d{2})\b/i);
  if (m) {
    const mm = MONTHS_MAP[m[1].toLowerCase()];
    if (mm) return `${m[2]}-${mm}`;
  }
  const ym = str.match(/\b((?:19|20)\d{2})[-/](0[1-9]|1[0-2])\b/);
  if (ym) return `${ym[1]}-${ym[2]}`;
  return "";
}

function parseDateRange(line) {
  const parts = line.split(/\s*(?:–|—|-|to)\s*/i);
  const start = parseMonthYear(parts[0] || "");
  const isNow = /\b(present|current|ongoing|till\s*date|now)\b/i.test(line);
  const end = isNow ? "" : parseMonthYear(parts[1] || "");
  return { start, end, now: isNow };
}

function splitSections(rawText) {
  const lines = rawText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim());

  const SECTION_PATTERNS = [
    { key: "summary", re: /^(summary|professional\s+summary|about(\s+me)?|profile|objective|career\s+objective)$/i },
    { key: "education", re: /^(education|academic(\s+background|\s+qualifications)?|qualifications)$/i },
    { key: "experience", re: /^(experience|work\s+experience|employment(\s+history)?|professional\s+experience|internships?|training(\s*&\s*internships?)?)$/i },
    { key: "projects", re: /^(projects?|personal\s+projects?|academic\s+projects?|key\s+projects?)$/i },
    { key: "skills", re: /^(skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack)$/i },
    { key: "certifications", re: /^(certifications?|certificates?|licenses?\s*(&|and)?\s*certifications?)$/i },
    { key: "achievements", re: /^(achievements?|awards?(\s*&\s*honors?)?|honors?|accomplishments?)$/i },
  ];

  const sections = { header: [] };
  let current = "header";

  for (const line of lines) {
    if (!line) continue;
    const cleanHeader = line.replace(/[:\-–—|_]+$/g, "").trim();
    let matched = null;
    if (cleanHeader.length <= 42) {
      for (const sp of SECTION_PATTERNS) {
        if (sp.re.test(cleanHeader)) {
          matched = sp.key;
          break;
        }
      }
    }
    if (matched) {
      current = matched;
      if (!sections[current]) sections[current] = [];
    } else {
      if (!sections[current]) sections[current] = [];
      sections[current].push(line);
    }
  }

  return sections;
}

function extractName(headerLines) {
  for (const line of headerLines.slice(0, 6)) {
    const clean = line.replace(/[|•·]/g, " ").trim();
    if (!clean || clean.length > 48) continue;
    if (/@|http|www\.|\.com|\+?\d[\d\s\-]{6,}|linkedin|github/i.test(clean)) continue;
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && words.length <= 4 && words.every((w) => /^[A-Za-z.\-']+$/.test(w))) {
      return words.join(" ");
    }
  }
  return "";
}

function extractEducation(eduLines = []) {
  if (!eduLines.length) return [];
  const entries = [];
  let current = null;

  for (const line of eduLines) {
    const degreeMatch = DEGREE_MAP.find((d) => d.pattern.test(line));
    const isInstLine = /\b(university|institute|college|school|academy|iit|nit|iiit|bits)\b/i.test(line);

    if (degreeMatch || isInstLine || !current) {
      if (current && (current.inst || current.level || current.degree)) {
        entries.push(current);
      }
      current = {};
    }

    if (degreeMatch) {
      current.degree = current.degree || degreeMatch.value;
      current.level = current.level || degreeMatch.level;
    }

    const branchMatch = BRANCH_MAP.find((b) => b.pattern.test(line));
    if (branchMatch && !current.branch) {
      current.branch = branchMatch.value;
    }

    if (isInstLine && !current.inst) {
      current.inst = line
        .replace(/\b((?:19|20)\d{2})\s*(?:–|—|-|to)\s*((?:19|20)\d{2}|present|current)\b/gi, "")
        .replace(/[|•·].*$/, "")
        .trim();
    }

    const cgpaMatch = line.match(/\b(?:cgpa|gpa)\s*[:\-]?\s*(\d+(?:\.\d+)?)(?:\s*\/\s*10)?/i);
    if (cgpaMatch) {
      current.scType = "CGPA";
      current.score = cgpaMatch[1];
    } else {
      const pctMatch = line.match(/\b(\d{2}(?:\.\d+)?)\s*%/);
      if (pctMatch) {
        current.scType = "Percentage";
        current.score = pctMatch[1];
      }
    }

    const yearsFound = line.match(/\b(20\d{2}|19\d{2})\b/g);
    if (yearsFound?.length >= 2) {
      current.start = current.start || yearsFound[0];
      current.end = current.end || yearsFound[1];
    } else if (yearsFound?.length === 1) {
      if (/expected|grad|pursuing|present/i.test(line)) {
        current.end = current.end || yearsFound[0];
        current.status = "Studying";
      } else {
        current.end = current.end || yearsFound[0];
      }
    }

    if (/\b(pursuing|studying|present|expected)\b/i.test(line)) {
      current.status = "Studying";
    } else if (current.end && Number(current.end) <= new Date().getFullYear() && !current.status) {
      current.status = "Graduated";
    }
  }

  if (current && (current.inst || current.level || current.degree)) {
    entries.push(current);
  }

  return entries.filter((e) => e.inst || e.level || e.degree);
}

function extractExperience(expLines = []) {
  if (!expLines.length) return [];
  const entries = [];
  let current = null;

  for (const line of expLines) {
    const isBullet = /^[•\-*▪◦]/.test(line);
    const hasDate = /\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|(?:19|20)\d{2}\s*(?:–|—|-|to))/i.test(line);

    if (!isBullet && (hasDate || !current)) {
      if (current && (current.company || current.title)) {
        entries.push(current);
      }
      current = { desc: "" };
      const dateInfo = parseDateRange(line);
      if (dateInfo.start) current.start = dateInfo.start;
      if (dateInfo.end) current.end = dateInfo.end;
      if (dateInfo.now) current.now = true;

      const cleaned = line
        .replace(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,]+\d{4}\s*(?:–|—|-|to)?\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,]+\d{4}|present|current|now)?/gi, "")
        .replace(/^\s*[|,\-–—]+\s*|\s*[|,\-–—]+\s*$/g, "")
        .trim();

      if (cleaned.includes("|") || cleaned.includes(" at ") || cleaned.includes(" - ")) {
        const parts = cleaned.split(/\s*(?:\|| at | - | – )\s*/i).filter(Boolean);
        current.title = parts[0] || "";
        current.company = parts[1] || "";
        if (parts[2]) current.loc = parts[2];
      } else if (cleaned) {
        current.title = cleaned;
      }
    } else if (current) {
      if (!current.company && !isBullet && line.length < 70 && !hasDate) {
        const parts = line.split(/\s*(?:\||,|–|-)\s*/).filter(Boolean);
        current.company = parts[0] || "";
        if (parts[1] && !current.loc) current.loc = parts[1];
      } else {
        current.desc = current.desc ? `${current.desc}\n${line}` : line;
      }
    }
  }

  if (current && (current.company || current.title)) {
    entries.push(current);
  }

  return entries.map((e) => {
    const tech = [
      ...matchKeywords(e.desc || "", LANGUAGES),
      ...matchKeywords(e.desc || "", FRAMEWORKS),
      ...matchKeywords(e.desc || "", TOOLS),
    ];
    return {
      ...e,
      tech: Array.from(new Set(tech)).slice(0, 8).join(", "),
    };
  });
}

function extractProjects(projLines = []) {
  if (!projLines.length) return [];
  const entries = [];
  let current = null;

  for (const line of projLines) {
    const isBullet = /^[•\-*▪◦]/.test(line);
    const urlMatch = line.match(/https?:\/\/[^\s)]+/i);

    if (!isBullet && line.length < 90 && (!current || (current.desc && !line.toLowerCase().startsWith("tech")))) {
      if (current && current.title) {
        entries.push(current);
      }
      const dateInfo = parseDateRange(line);
      const cleanTitle = line
        .replace(/https?:\/\/[^\s)]+/gi, "")
        .replace(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s,]+\d{4}.*$/i, "")
        .replace(/[|•·\-–—]+$/g, "")
        .trim();
      current = {
        title: cleanTitle,
        start: dateInfo.start || "",
        end: dateInfo.end || "",
        desc: "",
        link: urlMatch ? urlMatch[0] : "",
      };
    } else if (current) {
      if (urlMatch && !current.link) current.link = urlMatch[0];
      current.desc = current.desc ? `${current.desc}\n${line}` : line;
    }
  }

  if (current && current.title) {
    entries.push(current);
  }

  return entries.map((p) => {
    const tech = [
      ...matchKeywords(`${p.title} ${p.desc}`, LANGUAGES),
      ...matchKeywords(`${p.title} ${p.desc}`, FRAMEWORKS),
      ...matchKeywords(`${p.title} ${p.desc}`, TOOLS),
    ];
    return {
      ...p,
      tech: Array.from(new Set(tech)).slice(0, 8).join(", "),
    };
  });
}

function extractCerts(certLines = []) {
  if (!certLines.length) return [];
  return certLines
    .filter((l) => l.length > 3)
    .slice(0, 6)
    .map((line) => {
      const clean = line.replace(/^[•\-*▪◦]\s*/, "");
      const urlMatch = clean.match(/https?:\/\/[^\s)]+/i);
      const parts = clean.replace(/https?:\/\/[^\s)]+/gi, "").split(/\s*(?:\||–|-|by|from)\s*/i);
      return {
        name: (parts[0] || clean).trim(),
        issuer: (parts[1] || "").trim(),
        link: urlMatch ? urlMatch[0] : "",
      };
    })
    .filter((c) => c.name);
}

function extractAchievements(achLines = []) {
  if (!achLines.length) return [];
  return achLines
    .filter((l) => l.length > 4)
    .slice(0, 6)
    .map((line) => {
      const clean = line.replace(/^[•\-*▪◦]\s*/, "");
      const urlMatch = clean.match(/https?:\/\/[^\s)]+/i);
      return {
        title: clean.replace(/https?:\/\/[^\s)]+/gi, "").trim(),
        date: parseMonthYear(clean),
        link: urlMatch ? urlMatch[0] : "",
      };
    })
    .filter((a) => a.title);
}

/* ── Main Parser ────────────────────────────────────────── */
function parseResumeTextLocally(rawText, fileName) {
  const sections = splitSections(rawText);
  const fullName = extractName(sections.header);

  const phoneMatch = rawText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
  const phone = phoneMatch && phoneMatch[0].replace(/\D/g, "").length >= 10 ? phoneMatch[0].trim() : "";

  // Location
  let city = "";
  let state = "";
  let country = "";
  const lowerHeader = (sections.header.join(" ") + "\n" + rawText.slice(0, 800)).toLowerCase();
  for (const loc of CITY_STATE_COUNTRY) {
    if (loc.aliases.some((a) => new RegExp(`\\b${escapeRegex(a)}\\b`, "i").test(lowerHeader))) {
      city = loc.city;
      state = loc.state;
      country = loc.country;
      break;
    }
  }
  if (!country) {
    for (const c of COUNTRY_NAMES) {
      if (new RegExp(`\\b${escapeRegex(c)}\\b`, "i").test(lowerHeader)) {
        country = c;
        break;
      }
    }
  }

  // Links & Platforms
  const linkedinMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+/i);
  const githubMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9\-_]+)/i);
  const leetcodeMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?leetcode\.com\/(?:u\/)?([A-Za-z0-9\-_]+)/i);
  const codeforcesMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?codeforces\.com\/profile\/([A-Za-z0-9\-_]+)/i);
  const codechefMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?codechef\.com\/users\/([A-Za-z0-9\-_]+)/i);
  const hackerrankMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?hackerrank\.com\/(?:profile\/)?([A-Za-z0-9\-_]+)/i);
  const gfgMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?geeksforgeeks\.org\/user\/([A-Za-z0-9\-_]+)/i);

  const allUrls = rawText.match(/https?:\/\/[^\s)>,]+/gi) || [];
  const portfolioUrl = allUrls.find(
    (u) => !/linkedin\.com|github\.com|leetcode\.com|codeforces\.com|codechef\.com|hackerrank\.com|geeksforgeeks\.org/i.test(u)
  ) || "";

  // Skills & Bio
  const skillText = [...(sections.skills || []), rawText].join("\n");
  const langs = matchKeywords(skillText, LANGUAGES).join(", ");
  const fw = matchKeywords(skillText, FRAMEWORKS).join(", ");
  const tools = matchKeywords(skillText, TOOLS).join(", ");
  const soft = matchKeywords(skillText, SOFT_SKILLS).join(", ");
  const bio = (sections.summary || []).join(" ").slice(0, 500).trim();

  // Education, Experience, Projects, Certs, Achievements
  const edu = extractEducation(sections.education);
  const expEntries = extractExperience(sections.experience);
  const proj = extractProjects(sections.projects);
  const certs = extractCerts(sections.certifications);
  const ach = extractAchievements(sections.achievements);

  // Determine Student vs Working professional
  const expYearsMatch = rawText.match(/(\d+(?:\.\d+)?)\+?\s*years?\s+(?:of\s+)?experience/i);
  const hasFullTimeWork = expEntries.some((e) => !/\bintern\b/i.test(e.title || ""));
  const isPro = Boolean(expYearsMatch || (expEntries.length > 0 && hasFullTimeWork));
  const type = isPro ? "Working professional" : "Student";

  const basic = {};
  if (fullName) basic.fullName = fullName;
  if (phone) basic.phone = phone;
  if (country) basic.country = country;
  if (state) basic.state = state;
  if (city) basic.city = city;

  if (isPro) {
    if (expEntries[0]?.title) basic.title = expEntries[0].title;
    if (expEntries[0]?.company) basic.company = expEntries[0].company;
    if (expYearsMatch) basic.exp = expYearsMatch[1];
  } else {
    if (expEntries.some((e) => /\bintern\b/i.test(e.title || ""))) {
      basic.looking = "Internship + Full-time";
    }
    if (expEntries[0]?.title) {
      basic.roles = expEntries[0].title;
    }
  }

  const plat = {};
  if (githubMatch?.[1]) {
    plat.github = githubMatch[1];
    plat.github_ok = true;
  }
  if (leetcodeMatch?.[1]) {
    plat.leetcode = leetcodeMatch[1];
    plat.leetcode_ok = true;
  }
  if (codeforcesMatch?.[1]) {
    plat.codeforces = codeforcesMatch[1];
    plat.codeforces_ok = true;
  }
  if (codechefMatch?.[1]) {
    plat.codechef = codechefMatch[1];
    plat.codechef_ok = true;
  }
  if (hackerrankMatch?.[1]) {
    plat.hackerrank = hackerrankMatch[1];
    plat.hackerrank_ok = true;
  }
  if (gfgMatch?.[1]) {
    plat.gfg = gfgMatch[1];
    plat.gfg_ok = true;
  }

  const res = { file: fileName };
  if (linkedinMatch?.[0]) res.linkedin = linkedinMatch[0];
  if (portfolioUrl) res.portfolio = portfolioUrl;

  const work = isPro ? expEntries : [];
  const train = !isPro
    ? expEntries.map((e) => ({
        org: e.company || "",
        role: e.title || "",
        start: e.start || "",
        end: e.end || "",
        desc: e.desc || "",
      }))
    : [];

  return {
    type,
    basic,
    edu,
    skills: { langs, fw, tools, soft },
    bio,
    certs,
    work,
    train,
    proj,
    ach,
    res,
    plat,
  };
}

export async function parseResumeFile(file) {
  const { text, links } = await extractPdfData(file);
  if (!text || text.trim().length < 30) {
    throw new Error("Could not extract readable text from this PDF. Please upload a text-based PDF resume.");
  }

  try {
    const { data } = await parseCvApi({
      text,
      links,
      fileName: file.name,
    });
    if (data?.profile) {
      return { ...data.profile, _source: "groq" };
    }
  } catch {
    // Fall back to deterministic local parser if API is unavailable or rate-limited
  }

  const localText = links.length ? `${text}\n${links.join("\n")}` : text;
  return { ...parseResumeTextLocally(localText, file.name), _source: "local" };
}
