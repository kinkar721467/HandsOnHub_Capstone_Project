import config from "../config/config.js";
import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";
import { getUserPlatformDashboardData } from "../models/platform.pg.model.js";
import { computeActivityMetrics } from "./dashboard.service.js";
import { serializePublicProfile } from "../serializers/publicProfile.serializer.js";
import { AppError } from "../utils/AppError.js";
import { normalizeUsername } from "../utils/username.js";

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|curl|wget|python-requests|headless|lighthouse|pagespeed|facebookexternalhit|twitterbot|linkedinbot|slackbot|whatsapp|discordbot|semrush|ahrefs|bingpreview|googlebot/i;

/**
 * Returns true if the request appears to come from a crawler, bot, or prefetch.
 */
export function isBotRequest(headers = {}) {
  const ua = String(headers["user-agent"] || "").trim();
  const purpose = String(headers.purpose || headers["x-purpose"] || "").toLowerCase();
  if (!ua) return true;
  if (purpose === "prefetch" || purpose === "preview") return true;
  return BOT_UA_REGEX.test(ua);
}

/**
 * Loads and serializes a public profile by username using a strict allowlist.
 * Returns 404 for missing, suspended, or private profiles.
 */
export async function getPublicProfileByUsername(
  rawUsername,
  { isBot = false, isAdmin = false } = {}
) {
  const username = normalizeUsername(rawUsername);
  if (!username) {
    throw new AppError("Profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const user = await userModel
    .findOne({ username })
    .collation({ locale: "en", strength: 2 })
    .select("username email avatar college status")
    .lean();

  if (!user || (!isAdmin && (user.status === "Suspended" || user.status === "Blacklisted"))) {
    throw new AppError("Profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  const profile = await profileModel.findOne({ userId: user._id }).lean();
  const privacy = profile?.privacy || profile?.privacy_settings || {};
  const isPublic = Boolean(privacy.isPublic ?? profile?.isPublic ?? false);

  if (!isAdmin && (!profile || !isPublic)) {
    throw new AppError("Profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  if (!profile) {
    throw new AppError("Profile not found.", 404, "PROFILE_NOT_FOUND");
  }

  let viewCount = Number(profile.viewCount || 0);
  if (!isBot && !isAdmin) {
    await profileModel.updateOne(
      { _id: profile._id },
      { $inc: { viewCount: 1 } }
    );
    viewCount += 1;
  }

  let perPlatform = [];
  let topTopics = [];
  let totalSolved = 0;
  let activity = null;

  if (privacy?.sections?.platforms !== false) {
    const pgData = await getUserPlatformDashboardData(user._id);
    const mongoData = profile?.platformData || {};
    const accountsSource =
      pgData.accounts?.length > 0 ? pgData.accounts : mongoData.accounts || [];
    const topicsSource =
      pgData.topicStats?.length > 0 ? pgData.topicStats : mongoData.topicStats || [];
    const dailySource =
      pgData.dailyActivity?.length > 0 ? pgData.dailyActivity : mongoData.dailyActivity || [];

    perPlatform = accountsSource.map((acc) => {
      const t = Number(acc.totalSolved ?? acc.total_solved ?? 0);
      totalSolved += t;
      return {
        platform: acc.platform,
        handle: acc.handle,
        verified: Boolean(acc.verified),
        totalSolved: t,
        easySolved: Number(acc.easySolved ?? acc.easy_solved ?? 0),
        mediumSolved: Number(acc.mediumSolved ?? acc.medium_solved ?? 0),
        hardSolved: Number(acc.hardSolved ?? acc.hard_solved ?? 0),
        rating: acc.rating ?? null,
        rank: acc.rank ?? null,
      };
    });
    topTopics = topicsSource.map((row) => ({
      topic: row.topic,
      solvedCount: Number(row.solvedCount ?? row.solved_count ?? 0),
    }));
    activity = computeActivityMetrics(dailySource);
  }

  return serializePublicProfile({
    user,
    profile,
    perPlatform,
    topTopics,
    totalSolved,
    activity,
    viewCount,
  });
}

/**
 * Returns public, non-suspended profile URLs for sitemap generation.
 */
export async function getPublicSitemap() {
  const publicProfiles = await profileModel
    .find({
      $or: [
        { "privacy.isPublic": true },
        { "privacy_settings.isPublic": true },
        { isPublic: true },
      ],
    })
    .select("userId updatedAt")
    .lean();

  if (publicProfiles.length === 0) return [];

  const userIds = publicProfiles.map((p) => p.userId);
  const users = await userModel
    .find({ _id: { $in: userIds }, status: { $nin: ["Suspended", "Blacklisted"] } })
    .select("_id username")
    .lean();

  const usernameById = new Map(users.map((u) => [String(u._id), u.username]));

  return publicProfiles
    .map((p) => {
      const username = usernameById.get(String(p.userId));
      if (!username) return null;
      return {
        username,
        url: `${config.CLIENT_ORIGIN}/u/${username}`,
        updatedAt: p.updatedAt || null,
      };
    })
    .filter(Boolean);
}

/**
 * Returns the authenticated user's shareable public profile link and visibility status.
 */
export async function getShareLinkForUser(userId) {
  const [user, profile] = await Promise.all([
    userModel.findById(userId).select("username").lean(),
    profileModel
      .findOne({ userId })
      .select("isPublic privacy.isPublic privacy_settings.isPublic")
      .lean(),
  ]);

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  const isPublic = Boolean(
    profile?.privacy?.isPublic ??
      profile?.privacy_settings?.isPublic ??
      profile?.isPublic ??
      false
  );

  return {
    username: user.username,
    isPublic,
    shareUrl: `${config.CLIENT_ORIGIN}/u/${user.username}`,
    apiUrl: `/public/u/${user.username}`,
  };
}
