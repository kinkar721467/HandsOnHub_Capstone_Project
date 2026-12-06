import { AppError } from "../../utils/AppError.js";

const FETCH_TIMEOUT_MS = 9000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "HandsOnHub-PlatformSync/1.0",
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new AppError("Platform API timed out. Please try again.", 504, "UPSTREAM_TIMEOUT");
    }
    throw new AppError("Could not reach platform API.", 502, "UPSTREAM_ERROR");
  } finally {
    clearTimeout(timer);
  }
}

function toDateStr(tsSeconds) {
  return new Date(Number(tsSeconds) * 1000).toISOString().slice(0, 10);
}

/**
 * Fetches GitHub user existence + last 365 days contribution calendar.
 */
async function fetchGithub(handle) {
  const userRes = await fetchWithTimeout(
    `https://api.github.com/users/${encodeURIComponent(handle)}`,
    {
      headers: process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {},
    }
  );
  if (userRes.status === 404) {
    throw new AppError(`GitHub user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }
  if (!userRes.ok) {
    throw new AppError("GitHub API rate-limited or unavailable.", 502, "UPSTREAM_ERROR");
  }
  const userJson = await userRes.json();

  let dailyActivity = [];
  let totalContributions = 0;

  if (process.env.GITHUB_TOKEN) {
    const gqlRes = await fetchWithTimeout("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
      body: JSON.stringify({
        query: `query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks { contributionDays { date contributionCount } }
              }
            }
          }
        }`,
        variables: { login: handle },
      }),
    });
    if (gqlRes.ok) {
      const gql = await gqlRes.json();
      const cal = gql?.data?.user?.contributionsCollection?.contributionCalendar;
      if (cal) {
        totalContributions = Number(cal.totalContributions || 0);
        for (const w of cal.weeks || []) {
          for (const d of w.contributionDays || []) {
            if (d.date && d.contributionCount > 0) {
              dailyActivity.push({ date: d.date, count: Number(d.contributionCount) });
            }
          }
        }
      }
    }
  } else {
    const contribRes = await fetchWithTimeout(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(handle)}?y=last`
    ).catch(() => null);
    if (contribRes?.ok) {
      const contribJson = await contribRes.json().catch(() => null);
      for (const item of contribJson?.contributions || []) {
        if (item?.date && item.count > 0) {
          dailyActivity.push({ date: item.date, count: Number(item.count) });
          totalContributions += Number(item.count);
        }
      }
    }
  }

  return {
    platform: "github",
    handle,
    verified: true,
    totalSolved: 0, // GitHub is development activity, not problem-solving questions
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    rating: Number(userJson.public_repos || 0),
    rank: totalContributions ? `${totalContributions} contributions` : `${userJson.public_repos || 0} repos`,
    bioText: `${userJson.bio || ""} ${userJson.name || ""}`.trim(),
    topics: [],
    dailyActivity,
  };
}

/**
 * Fetches LeetCode stats, topics, contest rating, and submission calendar via GraphQL.
 */
async function fetchLeetcode(handle) {
  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          aboutMe
          realName
        }
        submitStatsGlobal {
          acSubmissionNum { difficulty count }
        }
        submissionCalendar
        tagProblemCounts {
          advanced { tagName problemsSolved }
          intermediate { tagName problemsSolved }
          fundamental { tagName problemsSolved }
        }
      }
      userContestRanking(username: $username) {
        rating
        globalRanking
      }
    }
  `;

  const res = await fetchWithTimeout("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
    },
    body: JSON.stringify({ query, variables: { username: handle } }),
  });

  if (!res.ok) {
    throw new AppError("LeetCode API unavailable.", 502, "UPSTREAM_ERROR");
  }

  const json = await res.json();
  const matched = json?.data?.matchedUser;
  if (!matched) {
    throw new AppError(`LeetCode user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }

  const acList = matched.submitStatsGlobal?.acSubmissionNum || [];
  const byDiff = Object.fromEntries(acList.map((d) => [d.difficulty, Number(d.count || 0)]));
  const easySolved = byDiff.Easy || 0;
  const mediumSolved = byDiff.Medium || 0;
  const hardSolved = byDiff.Hard || 0;
  const totalSolved = byDiff.All || easySolved + mediumSolved + hardSolved;

  const dailyActivity = [];
  try {
    const cal = JSON.parse(matched.submissionCalendar || "{}");
    const byDate = new Map();
    for (const [ts, count] of Object.entries(cal)) {
      const date = toDateStr(ts);
      byDate.set(date, (byDate.get(date) || 0) + Number(count || 0));
    }
    for (const [date, count] of byDate.entries()) {
      if (count > 0) dailyActivity.push({ date, count });
    }
  } catch {
    // ignore malformed calendar
  }

  const topicMap = new Map();
  const tags = matched.tagProblemCounts || {};
  for (const group of [tags.fundamental || [], tags.intermediate || [], tags.advanced || []]) {
    for (const t of group) {
      if (t?.tagName && t.problemsSolved > 0) {
        topicMap.set(t.tagName, (topicMap.get(t.tagName) || 0) + Number(t.problemsSolved));
      }
    }
  }
  const topics = [...topicMap.entries()]
    .map(([topic, solvedCount]) => ({ topic, solvedCount }))
    .sort((a, b) => b.solvedCount - a.solvedCount)
    .slice(0, 20);

  const contest = json?.data?.userContestRanking;
  return {
    platform: "leetcode",
    handle: matched.username || handle,
    verified: true,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    rating: contest?.rating ? Math.round(Number(contest.rating)) : null,
    rank: contest?.globalRanking ? `#${contest.globalRanking}` : null,
    bioText: `${matched.profile?.aboutMe || ""} ${matched.profile?.realName || ""}`.trim(),
    topics,
    dailyActivity,
  };
}

/**
 * Fetches CodeForces rating, solved difficulty split, topics, and daily activity.
 */
async function fetchCodeforces(handle) {
  const [infoRes, statusRes] = await Promise.all([
    fetchWithTimeout(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
    fetchWithTimeout(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=2000`),
  ]);

  if (infoRes.status === 400) {
    throw new AppError(`CodeForces user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }
  if (!infoRes.ok) {
    throw new AppError("CodeForces API unavailable.", 502, "UPSTREAM_ERROR");
  }

  const infoJson = await infoRes.json();
  if (infoJson.status !== "OK" || !infoJson.result?.[0]) {
    throw new AppError(`CodeForces user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }
  const profile = infoJson.result[0];

  const solvedProblems = new Map();
  const dailyMap = new Map();
  const topicMap = new Map();

  if (statusRes.ok) {
    const statusJson = await statusRes.json().catch(() => null);
    for (const sub of statusJson?.result || []) {
      const date = toDateStr(sub.creationTimeSeconds);
      dailyMap.set(date, (dailyMap.get(date) || 0) + 1);

      if (sub.verdict === "OK" && sub.problem) {
        const pid = `${sub.problem.contestId || "x"}-${sub.problem.index || sub.problem.name}`;
        if (!solvedProblems.has(pid)) {
          solvedProblems.set(pid, Number(sub.problem.rating || 0));
          for (const tag of sub.problem.tags || []) {
            topicMap.set(tag, (topicMap.get(tag) || 0) + 1);
          }
        }
      }
    }
  }

  let easySolved = 0;
  let mediumSolved = 0;
  let hardSolved = 0;
  for (const r of solvedProblems.values()) {
    if (!r || r < 1200) easySolved += 1;
    else if (r < 1800) mediumSolved += 1;
    else hardSolved += 1;
  }

  return {
    platform: "codeforces",
    handle: profile.handle || handle,
    verified: true,
    totalSolved: solvedProblems.size,
    easySolved,
    mediumSolved,
    hardSolved,
    rating: profile.rating ? Number(profile.rating) : null,
    rank: profile.rank || null,
    bioText: `${profile.firstName || ""} ${profile.lastName || ""} ${profile.organization || ""}`.trim(),
    topics: [...topicMap.entries()]
      .map(([topic, solvedCount]) => ({ topic, solvedCount }))
      .sort((a, b) => b.solvedCount - a.solvedCount)
      .slice(0, 20),
    dailyActivity: [...dailyMap.entries()].map(([date, count]) => ({ date, count })),
  };
}

/**
 * Fetches AtCoder submissions & rating history from Kenkoooo + AtCoder JSON.
 */
async function fetchAtcoder(handle) {
  const oneYearAgoSec = Math.floor(Date.now() / 1000) - 365 * 86400;
  const [subRes, histRes, profileHtmlRes] = await Promise.all([
    fetchWithTimeout(
      `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=${oneYearAgoSec}`
    ),
    fetchWithTimeout(`https://atcoder.jp/users/${encodeURIComponent(handle)}/history/json`).catch(() => null),
    fetchWithTimeout(`https://atcoder.jp/users/${encodeURIComponent(handle)}`).catch(() => null),
  ]);

  if (subRes.status === 404) {
    throw new AppError(`AtCoder user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }
  if (!subRes.ok) {
    throw new AppError("AtCoder API unavailable.", 502, "UPSTREAM_ERROR");
  }

  const subs = await subRes.json();
  const solvedIds = new Set();
  const dailyMap = new Map();

  for (const s of Array.isArray(subs) ? subs : []) {
    const date = toDateStr(s.epoch_second);
    dailyMap.set(date, (dailyMap.get(date) || 0) + 1);
    if (s.result === "AC" && s.problem_id) {
      solvedIds.add(s.problem_id);
    }
  }

  let rating = null;
  if (histRes?.ok) {
    const hist = await histRes.json().catch(() => []);
    if (Array.isArray(hist) && hist.length > 0) {
      rating = Number(hist[hist.length - 1]?.NewRating ?? 0) || null;
    }
  }

  let bioText = "";
  if (profileHtmlRes?.ok) {
    bioText = await profileHtmlRes.text().catch(() => "");
  }

  return {
    platform: "atcoder",
    handle,
    verified: true,
    totalSolved: solvedIds.size,
    easySolved: solvedIds.size,
    mediumSolved: 0,
    hardSolved: 0,
    rating,
    rank: null,
    bioText,
    topics: [],
    dailyActivity: [...dailyMap.entries()].map(([date, count]) => ({ date, count })),
  };
}

/**
 * Fetches GeeksForGeeks profile stats & problem difficulty breakdown via GFG's JSON APIs.
 */
async function fetchGfg(handle) {
  const [infoRes, subsRes, profilePageRes] = await Promise.all([
    fetchWithTimeout(
      `https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${encodeURIComponent(handle)}`
    ),
    fetchWithTimeout("https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handle, requestType: "", year: "", month: "" }),
    }).catch(() => null),
    fetchWithTimeout(`https://www.geeksforgeeks.org/user/${encodeURIComponent(handle)}/`).catch(() => null),
  ]);

  if (infoRes.status === 400 || infoRes.status === 404) {
    throw new AppError(`GeeksForGeeks user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }
  if (!infoRes.ok) {
    throw new AppError("GeeksForGeeks API unavailable.", 502, "UPSTREAM_ERROR");
  }

  const infoJson = await infoRes.json().catch(() => null);
  const userInfo = infoJson?.data;
  if (!userInfo) {
    throw new AppError(`GeeksForGeeks user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }

  let school = 0;
  let basic = 0;
  let easy = 0;
  let medium = 0;
  let hard = 0;

  if (subsRes?.ok) {
    const subsJson = await subsRes.json().catch(() => null);
    const result = subsJson?.result || {};
    school = Object.keys(result.School || {}).length;
    basic = Object.keys(result.Basic || {}).length;
    easy = Object.keys(result.Easy || {}).length;
    medium = Object.keys(result.Medium || {}).length;
    hard = Object.keys(result.Hard || {}).length;
  }

  const easySolved = school + basic + easy;
  const totalSolved = Number(userInfo.total_problems_solved ?? easySolved + medium + hard);
  const score = Number(userInfo.score || 0);

  const pageHtml = profilePageRes?.ok ? await profilePageRes.text().catch(() => "") : "";

  return {
    platform: "gfg",
    handle,
    verified: true,
    totalSolved,
    easySolved,
    mediumSolved: medium,
    hardSolved: hard,
    rating: score || null,
    rank: score ? `Score ${score}` : null,
    bioText: `${userInfo.name || ""} ${userInfo.designation || ""} ${userInfo.institute_name || ""} ${userInfo.organization_name || ""} ${pageHtml}`.trim(),
    topics: [],
    dailyActivity: [],
  };
}

/**
 * Fetches HackerRank public badges/scores to verify handle existence and collect stats.
 */
async function fetchHackerrank(handle) {
  const [badgesRes, scoresRes, profileRes] = await Promise.all([
    fetchWithTimeout(`https://www.hackerrank.com/rest/hackers/${encodeURIComponent(handle)}/badges`),
    fetchWithTimeout(`https://www.hackerrank.com/rest/hackers/${encodeURIComponent(handle)}/scores_elo`).catch(() => null),
    fetchWithTimeout(`https://www.hackerrank.com/rest/hackers/${encodeURIComponent(handle)}`).catch(() => null),
  ]);

  if (badgesRes.status === 404) {
    throw new AppError(`HackerRank user "${handle}" not found.`, 404, "HANDLE_NOT_FOUND");
  }
  if (!badgesRes.ok) {
    throw new AppError("HackerRank API unavailable.", 502, "UPSTREAM_ERROR");
  }

  const badgesJson = await badgesRes.json().catch(() => ({}));
  const models = Array.isArray(badgesJson?.models) ? badgesJson.models : [];
  const totalSolved = models.reduce((sum, b) => sum + Number(b.solved || 0), 0);

  let topBadge = null;
  for (const b of models) {
    if (b.stars > 0 && (!topBadge || b.stars > topBadge.stars)) {
      topBadge = b;
    }
  }

  let rating = null;
  if (scoresRes?.ok) {
    const scoresJson = await scoresRes.json().catch(() => []);
    const algo = Array.isArray(scoresJson)
      ? scoresJson.find((s) => /algorithm/i.test(s.name || ""))
      : null;
    if (algo?.practice?.score) {
      rating = Math.round(Number(algo.practice.score));
    }
  }

  let bioText = "";
  if (profileRes?.ok) {
    const pJson = await profileRes.json().catch(() => null);
    const m = pJson?.model || {};
    bioText = [
      m.short_bio,
      m.name,
      m.personal_first_name,
      m.personal_last_name,
      m.website,
      m.jobs_headline,
      m.linkedin_url,
      m.github_url,
      m.job_title,
      m.company,
    ]
      .filter(Boolean)
      .join(" ");
  }

  return {
    platform: "hackerrank",
    handle,
    verified: true,
    totalSolved,
    easySolved: totalSolved,
    mediumSolved: 0,
    hardSolved: 0,
    rating,
    rank: topBadge ? `${topBadge.stars}★ ${topBadge.badge_name}` : null,
    bioText,
    topics: [],
    dailyActivity: [],
  };
}

export const SUPPORTED_SYNC_PLATFORMS = new Set([
  "github",
  "leetcode",
  "codeforces",
  "gfg",
  "atcoder",
  "hackerrank",
]);

const FETCHERS = {
  github: fetchGithub,
  leetcode: fetchLeetcode,
  codeforces: fetchCodeforces,
  atcoder: fetchAtcoder,
  gfg: fetchGfg,
  hackerrank: fetchHackerrank,
};

/**
 * Verifies a platform username against the platform's public endpoint
 * and returns normalized stats, topics, and daily activity.
 */
export async function fetchPlatformProfileData(platform, rawHandle) {
  const key = String(platform || "").trim().toLowerCase();
  const handle = String(rawHandle || "").trim();

  if (!SUPPORTED_SYNC_PLATFORMS.has(key)) {
    throw new AppError(`Unsupported platform: ${platform}`, 400, "UNSUPPORTED_PLATFORM");
  }
  if (!handle) {
    throw new AppError("Platform username is required.", 400, "INVALID_HANDLE");
  }

  return FETCHERS[key](handle);
}
