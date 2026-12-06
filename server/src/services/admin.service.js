import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";
import { computeUserLeaderboardScores } from "./leaderboardScoring.js";
import { computeProfileStrength } from "./profileStrength.js";
import { AppError } from "../utils/AppError.js";

function normalizeKey(val) {
  return String(val || "").trim().toLowerCase();
}

function splitCount(str) {
  return String(str || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean).length;
}

function buildPgLikeInput(profile) {
  const accounts = Array.isArray(profile?.platformData?.accounts)
    ? profile.platformData.accounts
    : [];
  const dailyActivity = Array.isArray(profile?.platformData?.dailyActivity)
    ? profile.platformData.dailyActivity
    : [];

  const pgLikeAccounts = accounts.map((a) => ({
    platform: a.platform,
    verified: Boolean(a.verified),
    easy_solved: Number(a.easySolved || 0),
    medium_solved: Number(a.mediumSolved || 0),
    hard_solved: Number(a.hardSolved || 0),
    total_solved: Number(a.totalSolved || 0),
    rating: Number(a.rating || 0),
  }));

  const pgLikeDaily = dailyActivity.map((d) => ({
    activity_date: d.date,
    count: Number(d.count || 0),
  }));

  return { accounts, dailyActivity, pgLikeAccounts, pgLikeDaily };
}

function classifyPace({ globalScore, totalSolved, weeklySubmissions, streak, verifiedPlatforms }) {
  if (
    globalScore >= 300 ||
    totalSolved >= 100 ||
    (weeklySubmissions >= 10 && streak >= 5)
  ) {
    return "top_performer";
  }
  if (weeklySubmissions > 0 || streak > 0 || (totalSolved > 0 && verifiedPlatforms > 0)) {
    return "on_track";
  }
  return "needs_attention";
}

function buildStudentMetrics(user, profile, strengthObj) {
  const eduList = Array.isArray(profile?.education) ? profile.education : [];
  const primaryEdu = eduList[0] || null;
  const college =
    primaryEdu?.inst?.trim() ||
    (user.college && user.college !== "—" ? user.college.trim() : "") ||
    "—";

  const country = profile?.basic?.country?.trim() || "";
  const state = profile?.basic?.state?.trim() || "";
  const city = profile?.basic?.city?.trim() || "";

  const { accounts, pgLikeAccounts, pgLikeDaily } = buildPgLikeInput(profile);
  const scores = computeUserLeaderboardScores({
    accounts: pgLikeAccounts,
    dailyActivity: pgLikeDaily,
  });

  const breakdown = scores?.breakdown || {};
  const globalScore = Number(scores?.globalScore || 0);
  const weeklyScore = Number(scores?.weeklyScore || 0);
  const totalSolved = Number(breakdown.totalSolved ?? user.solved ?? 0);
  const easySolved = Number(breakdown.easy || 0);
  const mediumSolved = Number(breakdown.medium || 0);
  const hardSolved = Number(breakdown.hard || 0);
  const streak = Number(breakdown.streak || 0);
  const weeklySubmissions = Number(breakdown.weeklySubmissions || 0);
  const verifiedPlatforms = Number(breakdown.verifiedPlatforms || 0);

  let lastSyncedAt = null;
  for (const acc of accounts) {
    if (acc.lastSyncedAt) {
      const ts = new Date(acc.lastSyncedAt).getTime();
      if (!lastSyncedAt || ts > new Date(lastSyncedAt).getTime()) {
        lastSyncedAt = acc.lastSyncedAt;
      }
    }
  }

  const skills = profile?.skills || {};
  const skillsCount =
    splitCount(skills.languages) +
    splitCount(skills.frameworks) +
    splitCount(skills.tools) +
    splitCount(skills.soft);

  const hasResume = Boolean(profile?.resume?.fileName || profile?.resume?.data);
  const projectsCount = Array.isArray(profile?.projects) ? profile.projects.length : 0;
  const pace = classifyPace({
    globalScore,
    totalSolved,
    weeklySubmissions,
    streak,
    verifiedPlatforms,
  });

  return {
    id: String(user._id),
    username: user.username,
    name: profile?.basic?.fullName?.trim() || user.username,
    email: user.email,
    avatar: user.avatar || null,
    role: user.role || "user",
    status: user.status || "Active",
    moderationReason: user.moderationReason || "",
    verified: Boolean(user.verified),
    provider: user.provider || "local",
    college,
    degree: primaryEdu?.degree || primaryEdu?.level || "",
    gradYear: primaryEdu?.end || "",
    country,
    state,
    city,
    isPublic: Boolean(profile?.privacy?.isPublic ?? false),
    globalScore,
    weeklyScore,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    streak,
    weeklySubmissions,
    verifiedPlatforms,
    connectedPlatforms: accounts.length,
    profileStrength: Number(strengthObj?.percentage || 0),
    hasResume,
    projectsCount,
    skillsCount,
    lastSyncedAt,
    pace,
    breakdown: scores?.breakdown || null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function listAdminStudents({
  status = "All",
  q = "",
  country = "",
  state = "",
  college = "",
  pace = "All",
} = {}) {
  const users = await userModel
    .find({})
    .sort({ createdAt: -1 })
    .select("-password -__v")
    .lean();

  const userIds = users.map((u) => u._id);
  const profiles = await profileModel
    .find({ userId: { $in: userIds } })
    .select("-resume.data -avatarFile.data -__v")
    .lean();

  const profileMap = new Map(profiles.map((p) => [String(p.userId), p]));

  const strengths = await Promise.all(
    users.map((u) => {
      const p = profileMap.get(String(u._id));
      return p ? computeProfileStrength(p) : Promise.resolve({ percentage: 0 });
    })
  );

  const enriched = users.map((u, idx) =>
    buildStudentMetrics(u, profileMap.get(String(u._id)), strengths[idx])
  );

  // Compute global and college ranks among Active students
  const activeStudents = enriched
    .filter((s) => s.status === "Active")
    .sort((a, b) => {
      if (b.globalScore !== a.globalScore) return b.globalScore - a.globalScore;
      if (b.totalSolved !== a.totalSolved) return b.totalSolved - a.totalSolved;
      return b.streak - a.streak;
    });

  const globalRankMap = new Map();
  const collegeBuckets = new Map();
  activeStudents.forEach((s, i) => {
    globalRankMap.set(s.id, i + 1);
    const colKey = normalizeKey(s.college);
    if (colKey && colKey !== "—") {
      const list = collegeBuckets.get(colKey) || [];
      list.push(s.id);
      collegeBuckets.set(colKey, list);
    }
  });

  const collegeRankMap = new Map();
  for (const list of collegeBuckets.values()) {
    list.forEach((id, i) => collegeRankMap.set(id, i + 1));
  }

  const withRanks = enriched.map((s) => ({
    ...s,
    globalRank: globalRankMap.get(s.id) || null,
    collegeRank: collegeRankMap.get(s.id) || null,
  }));

  // Distinct filter options across all students
  const countries = Array.from(new Set(withRanks.map((s) => s.country).filter(Boolean))).sort();
  const statesByCountry = {};
  for (const s of withRanks) {
    if (!s.state) continue;
    const key = s.country || "All";
    if (!statesByCountry[key]) statesByCountry[key] = new Set();
    statesByCountry[key].add(s.state);
  }
  const states = Array.from(
    new Set(
      withRanks
        .filter((s) => !country || normalizeKey(s.country) === normalizeKey(country))
        .map((s) => s.state)
        .filter(Boolean)
    )
  ).sort();
  const colleges = Array.from(
    new Set(withRanks.map((s) => s.college).filter((c) => c && c !== "—"))
  ).sort();

  const summary = {
    totalStudents: withRanks.length,
    topPerformers: withRanks.filter((s) => s.pace === "top_performer").length,
    onTrack: withRanks.filter((s) => s.pace === "on_track").length,
    needsAttention: withRanks.filter((s) => s.pace === "needs_attention").length,
    suspendedOrBlacklisted: withRanks.filter(
      (s) => s.status === "Suspended" || s.status === "Blacklisted"
    ).length,
  };

  // Apply query filters
  const qNorm = normalizeKey(q);
  const countryNorm = normalizeKey(country);
  const stateNorm = normalizeKey(state);
  const collegeNorm = normalizeKey(college);

  const filtered = withRanks.filter((s) => {
    if (status && status !== "All" && s.status !== status) return false;
    if (pace && pace !== "All" && s.pace !== pace) return false;
    if (countryNorm && normalizeKey(s.country) !== countryNorm) return false;
    if (stateNorm && normalizeKey(s.state) !== stateNorm) return false;
    if (collegeNorm && normalizeKey(s.college) !== collegeNorm) return false;
    if (!qNorm) return true;
    return `${s.name} ${s.username} ${s.email} ${s.college} ${s.city} ${s.state} ${s.country}`
      .toLowerCase()
      .includes(qNorm);
  });

  return {
    users: filtered,
    filterOptions: { countries, states, colleges },
    summary,
  };
}

export async function getAdminStudentDetail(userId) {
  const user = await userModel.findById(userId).select("-password -__v").lean();
  if (!user) {
    throw new AppError("Student not found.", 404);
  }

  const profile = await profileModel
    .findOne({ userId: user._id })
    .select("-resume.data -avatarFile.data -__v")
    .lean();

  const strengthObj = profile ? await computeProfileStrength(profile) : { percentage: 0 };
  const metrics = buildStudentMetrics(user, profile, strengthObj);

  return {
    student: metrics,
    profileStrength: strengthObj,
    documents: {
      user,
      profile: profile || null,
    },
  };
}
