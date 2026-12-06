import { getDashboardData } from "../services/dashboard.service.js";
import {
  createPlatformChallenge,
  removeSyncedPlatform,
  syncAllUserPlatforms,
  verifyAndSyncPlatform,
} from "../services/platformSync.service.js";

/**
 * GET /api/me/dashboard
 */
export async function getMyDashboardController(req, res, next) {
  try {
    const dashboard = await getDashboardData(req.user.id, {
      year: req.query?.year || "",
      month: req.query?.month || "",
    });
    return res.status(200).json({ data: dashboard });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/me/platforms/challenge
 */
export async function createPlatformChallengeController(req, res, next) {
  try {
    const { platform, handle } = req.body || {};
    const challenge = await createPlatformChallenge(req.user.id, platform, handle);
    return res.status(200).json({ data: challenge });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/me/platforms/verify
 */
export async function verifyPlatformController(req, res, next) {
  try {
    const { platform, handle } = req.body || {};
    const account = await verifyAndSyncPlatform(req.user.id, platform, handle);
    const dashboard = await getDashboardData(req.user.id);
    return res.status(200).json({
      message: `${platform} verified and synced.`,
      account,
      dashboard,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/me/platforms/:platform
 */
export async function removePlatformController(req, res, next) {
  try {
    await removeSyncedPlatform(req.user.id, req.params.platform);
    const dashboard = await getDashboardData(req.user.id);
    return res.status(200).json({
      message: "Platform removed.",
      dashboard,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/me/platforms/sync
 */
export async function syncPlatformsController(req, res, next) {
  try {
    const result = await syncAllUserPlatforms(req.user.id);
    const dashboard = await getDashboardData(req.user.id, {
      year: req.query?.year || "",
      month: req.query?.month || "",
    });
    return res.status(200).json({
      ...result,
      dashboard,
    });
  } catch (err) {
    return next(err);
  }
}
