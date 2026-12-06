import JobProfile from "../models/JobProfile.js";
import UserJobState from "../models/UserJobState.js";
import Profile from "../models/profile.model.js";
import { AppError } from "../utils/AppError.js";

const DEFAULT_JOBS = [
  {
    role: "Full Stack Developer",
    co: "PhonePe",
    l: "Ph",
    c: "#7c3aed",
    loc: "Bengaluru",
    mode: "Hybrid",
    type: "Full-time",
    lpa: "22–38",
    hi: 38,
    exp: "0–2 yrs",
    desc: "Build payment experiences used by hundreds of millions of people. You will own features end to end, from React screens to Node.js services.",
    resp: [
      "Ship web features across the React frontend and Node.js APIs",
      "Design schemas and write efficient SQL",
      "Review code and improve reliability of critical payment flows",
    ],
    req: ["React", "Node.js", "JavaScript", "SQL", "DSA", "System Design"],
    nice: ["Docker", "AWS", "TypeScript"],
    status: "Published",
  },
  {
    role: "React Engineer",
    co: "CRED",
    l: "C",
    c: "#111827",
    loc: "Bengaluru",
    mode: "On-site",
    type: "Full-time",
    lpa: "20–32",
    hi: 32,
    exp: "0–2 yrs",
    desc: "Craft high-polish interfaces for a design-led fintech product. Performance and attention to detail matter as much as features.",
    resp: [
      "Build reusable React components with strong typing",
      "Profile and improve rendering performance",
      "Work closely with designers on motion and interaction",
    ],
    req: ["React", "JavaScript", "TypeScript", "DSA"],
    nice: ["Next.js", "Testing", "GraphQL"],
    status: "Published",
  },
  {
    role: "Backend Developer",
    co: "Meesho",
    l: "Me",
    c: "#be185d",
    loc: "Bengaluru",
    mode: "Remote",
    type: "Full-time",
    lpa: "18–28",
    hi: 28,
    exp: "0–2 yrs",
    desc: "Work on high-traffic services powering a marketplace for millions of sellers. You will build scalable APIs and own data pipelines.",
    resp: [
      "Build and scale REST services in Node.js",
      "Optimise queries and caching with Redis",
      "Participate in design reviews and on-call",
    ],
    req: ["Node.js", "SQL", "System Design", "Redis", "DSA"],
    nice: ["Kafka", "Docker", "Kubernetes"],
    status: "Published",
  },
  {
    role: "Embedded Systems Engineer",
    co: "Ather Energy",
    l: "At",
    c: "#0d9488",
    loc: "Bengaluru",
    mode: "On-site",
    type: "Full-time",
    lpa: "14–22",
    hi: 22,
    exp: "0–2 yrs",
    desc: "Develop firmware, circuit diagnostics, and real-time telemetry systems for next-generation electric vehicles.",
    resp: [
      "Write reliable embedded C/C++ firmware for STM32 controllers",
      "Validate power electronics and CAN bus communication",
      "Analyze PCB schematics and sensor calibration pipelines",
    ],
    req: ["C++", "Embedded C", "Circuit Theory", "RTOS"],
    nice: ["Python", "Git", "CAN Bus"],
    status: "Published",
  },
];

const CURATED_SKILL_PLANS = {
  typescript: {
    title: "Add static typing to React & Node",
    steps: [
      "Complete TypeScript Fundamentals (interfaces, generics, narrowing)",
      "Migrate one existing React component & API helper to strict TS",
      "Practice 10 typed utility & async API patterns",
    ],
  },
  docker: {
    title: "Containerize your full-stack app",
    steps: [
      "Write a multi-stage Dockerfile for Express + React",
      "Configure docker-compose with MongoDB and Redis",
      "Run healthchecks and optimize image size",
    ],
  },
  aws: {
    title: "Deploy & monitor in the cloud",
    steps: [
      "Deploy a REST API on EC2 / ECS behind HTTPS",
      "Store user assets in S3 with scoped IAM policies",
      "Set up CloudWatch logs and CPU/memory alarms",
    ],
  },
  redis: {
    title: "Master caching & rate limiting",
    steps: [
      "Implement cache-aside reads with TTL invalidation",
      "Build a sliding-window API rate limiter using Redis",
      "Benchmark response latency before and after caching",
    ],
  },
  "system design": {
    title: "Design scalable distributed systems",
    steps: [
      "Study load balancing, sharding, and read-replica patterns",
      "Design URL shortener, rate limiter, and notification feed",
      "Practice explaining trade-offs aloud in 20-minute drills",
    ],
  },
};

function parseSkillTokens(raw = "") {
  return String(raw || "")
    .split(/[,;\n|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeSkill(s = "") {
  return String(s || "").trim().toLowerCase();
}

function parseMaxSalary(lpa = "") {
  const nums = String(lpa || "").match(/\d+/g);
  if (!nums || nums.length === 0) return 20;
  return Math.max(...nums.map(Number));
}

function computeJobMatchDetails(job, normalizedSkillSet) {
  const req = Array.isArray(job.req) ? job.req : [];
  const nice = Array.isArray(job.nice) ? job.nice : [];

  const matchedReq = req.filter((s) => normalizedSkillSet.has(normalizeSkill(s)));
  const missingReq = req.filter((s) => !normalizedSkillSet.has(normalizeSkill(s)));
  const matchedNice = nice.filter((s) => normalizedSkillSet.has(normalizeSkill(s)));
  const missingNice = nice.filter((s) => !normalizedSkillSet.has(normalizeSkill(s)));

  const reqRatio = req.length > 0 ? matchedReq.length / req.length : 1;
  const niceRatio = nice.length > 0 ? matchedNice.length / nice.length : 1;
  const weight = nice.length > 0 ? reqRatio * 0.8 + niceRatio * 0.2 : reqRatio;
  const matchScore = Math.round(weight * 100);

  const customMap = new Map(
    (job.customPlans || []).map((p) => [normalizeSkill(p.skill), p])
  );

  const preparationPlan = [...missingReq, ...missingNice].map((skill, idx) => {
    const key = normalizeSkill(skill);
    const custom = customMap.get(key);
    const curated = CURATED_SKILL_PLANS[key];
    return {
      priority: idx < missingReq.length ? "Required" : "Bonus",
      skill,
      title: custom?.title || curated?.title || `Master ${skill}`,
      steps:
        custom?.steps?.length > 0
          ? custom.steps
          : curated?.steps || [
              `Learn core ${skill} concepts and fundamentals`,
              `Build one practical mini-project using ${skill}`,
              `Solve interview & real-world scenarios on ${skill}`,
            ],
    };
  });

  return {
    matchScore,
    matchedReq,
    missingReq,
    matchedNice,
    missingNice,
    preparationPlan,
  };
}

function serializeJob(doc, userState = null, normalizedSkillSet = new Set()) {
  const ageDays = Math.max(
    1,
    Math.floor((Date.now() - new Date(doc.createdAt || Date.now()).getTime()) / 86400000)
  );
  const idStr = String(doc._id);
  const app = userState?.applications?.find((a) => String(a.jobId) === idStr);
  const saved = Boolean(userState?.savedJobIds?.some((id) => String(id) === idStr));
  const match = computeJobMatchDetails(doc, normalizedSkillSet);

  return {
    id: idStr,
    role: doc.role,
    co: doc.co,
    l: doc.l || doc.co.slice(0, 2),
    c: doc.c || "#7c3aed",
    loc: doc.loc || "Bengaluru",
    mode: doc.mode || "Hybrid",
    type: doc.type || "Full-time",
    lpa: doc.lpa || "12–24",
    hi: Number.isFinite(doc.hi) ? doc.hi : parseMaxSalary(doc.lpa),
    exp: doc.exp || "0–2 yrs",
    age: ageDays,
    desc: doc.desc || "",
    resp: doc.resp || [],
    req: doc.req || [],
    nice: doc.nice || [],
    customPlans: doc.customPlans || [],
    status: doc.status || "Published",
    st: app?.status || null,
    saved,
    ...match,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function ensureSeedJobs() {
  const count = await JobProfile.countDocuments();
  if (count === 0) {
    await JobProfile.insertMany(DEFAULT_JOBS);
  }
}

async function getUserSkillsAndState(userId) {
  const [profile, state] = await Promise.all([
    Profile.findOne({ userId }).select("skills").lean(),
    UserJobState.findOne({ userId }).lean(),
  ]);

  const rawProfileSkills = [
    ...parseSkillTokens(profile?.skills?.langs),
    ...parseSkillTokens(profile?.skills?.fw),
    ...parseSkillTokens(profile?.skills?.tools),
    ...parseSkillTokens(profile?.skills?.soft),
  ];
  const learned = Array.isArray(state?.learnedSkills) ? state.learnedSkills : [];
  const allDisplaySkills = [...new Set([...rawProfileSkills, ...learned])];
  const normalizedSet = new Set(allDisplaySkills.map(normalizeSkill));

  return { state, allDisplaySkills, normalizedSet };
}

export async function listUserJobs(userId) {
  await ensureSeedJobs();
  const [jobs, { state, allDisplaySkills, normalizedSet }] = await Promise.all([
    JobProfile.find({ status: "Published" }).sort({ createdAt: -1 }).lean(),
    getUserSkillsAndState(userId),
  ]);

  return {
    jobs: jobs.map((j) => serializeJob(j, state, normalizedSet)),
    profileSkills: allDisplaySkills,
    learnedSkills: state?.learnedSkills || [],
  };
}

export async function checkJobMatch(userId, jobId, extraSkills = []) {
  const job = await JobProfile.findOne({ _id: jobId, status: "Published" }).lean();
  if (!job) throw new AppError("Job profile not found.", 404);

  const { state, allDisplaySkills, normalizedSet } = await getUserSkillsAndState(userId);
  const combinedNormalized = new Set([
    ...normalizedSet,
    ...extraSkills.map(normalizeSkill).filter(Boolean),
  ]);
  const match = computeJobMatchDetails(job, combinedNormalized);

  return {
    job: serializeJob(job, state, combinedNormalized),
    checkedSkills: [...new Set([...allDisplaySkills, ...extraSkills])],
    ...match,
  };
}

export async function applyToJob(userId, jobId) {
  const exists = await JobProfile.exists({ _id: jobId, status: "Published" });
  if (!exists) throw new AppError("Job profile not found.", 404);

  let state = await UserJobState.findOne({ userId });
  if (!state) {
    state = await UserJobState.create({
      userId,
      applications: [{ jobId, status: "Applied" }],
    });
  } else {
    const already = state.applications.some((a) => String(a.jobId) === String(jobId));
    if (!already) {
      state.applications.push({ jobId, status: "Applied" });
      await state.save();
    }
  }

  const app = state.applications.find((a) => String(a.jobId) === String(jobId));
  return { jobId: String(jobId), status: app?.status || "Applied" };
}

export async function toggleSaveJob(userId, jobId) {
  const exists = await JobProfile.exists({ _id: jobId, status: "Published" });
  if (!exists) throw new AppError("Job profile not found.", 404);

  let state = await UserJobState.findOne({ userId });
  if (!state) {
    state = await UserJobState.create({ userId, savedJobIds: [jobId] });
    return { jobId: String(jobId), saved: true };
  }

  const hasSaved = state.savedJobIds.some((id) => String(id) === String(jobId));
  if (hasSaved) {
    state.savedJobIds = state.savedJobIds.filter((id) => String(id) !== String(jobId));
  } else {
    state.savedJobIds.push(jobId);
  }
  await state.save();
  return { jobId: String(jobId), saved: !hasSaved };
}

export async function toggleLearnedSkill(userId, skill) {
  const clean = String(skill || "").trim();
  if (!clean) throw new AppError("Skill name is required.", 400);

  let state = await UserJobState.findOne({ userId });
  if (!state) {
    state = await UserJobState.create({ userId, learnedSkills: [clean] });
  } else {
    const norm = normalizeSkill(clean);
    const exists = state.learnedSkills.some((s) => normalizeSkill(s) === norm);
    if (exists) {
      state.learnedSkills = state.learnedSkills.filter((s) => normalizeSkill(s) !== norm);
    } else {
      state.learnedSkills.push(clean);
    }
    await state.save();
  }

  return { learnedSkills: state.learnedSkills };
}

export async function listAdminJobs() {
  await ensureSeedJobs();
  const jobs = await JobProfile.find({}).sort({ createdAt: -1 }).lean();
  return jobs.map((j) => serializeJob(j));
}

export async function createAdminJob(payload, adminUserId) {
  const hi = Number.isFinite(payload.hi) ? payload.hi : parseMaxSalary(payload.lpa);
  const monogram = (payload.l || payload.co.slice(0, 2)).trim();
  const created = await JobProfile.create({
    ...payload,
    l: monogram,
    hi,
    createdBy: adminUserId || null,
  });
  return serializeJob(created.toObject());
}

export async function updateAdminJob(id, payload) {
  const patch = { ...payload };
  if (patch.lpa && !Number.isFinite(patch.hi)) {
    patch.hi = parseMaxSalary(patch.lpa);
  }
  const updated = await JobProfile.findByIdAndUpdate(
    id,
    { $set: patch },
    { returnDocument: "after", runValidators: true }
  ).lean();
  if (!updated) throw new AppError("Job profile not found.", 404);
  return serializeJob(updated);
}

export async function updateAdminJobStatus(id, status) {
  const updated = await JobProfile.findByIdAndUpdate(
    id,
    { $set: { status } },
    { returnDocument: "after" }
  ).lean();
  if (!updated) throw new AppError("Job profile not found.", 404);
  return serializeJob(updated);
}

export async function deleteAdminJob(id) {
  const deleted = await JobProfile.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError("Job profile not found.", 404);
  await UserJobState.updateMany(
    {},
    {
      $pull: {
        savedJobIds: deleted._id,
        applications: { jobId: deleted._id },
      },
    }
  );
  return { id: String(deleted._id) };
}
