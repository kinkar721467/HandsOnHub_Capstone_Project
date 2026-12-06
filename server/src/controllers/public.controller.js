import jwt from "jsonwebtoken";
import config from "../config/config.js";
import {
  getPublicProfileByUsername,
  getPublicSitemap,
  isBotRequest,
} from "../services/publicProfile.service.js";

function isAdminToken(req) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) return false;
    const decoded = jwt.verify(token, config.JWT_SECRET);
    return decoded?.role === "admin";
  } catch {
    return false;
  }
}

/**
 * GET /public/u/:username
 */
export async function getPublicProfileController(req, res, next) {
  try {
    const isAdmin = isAdminToken(req);
    const data = await getPublicProfileByUsername(req.params.username, {
      isBot: isBotRequest(req.headers),
      isAdmin,
    });

    if (isAdmin) {
      res.setHeader("Cache-Control", "private, no-store");
    } else {
      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    }
    res.setHeader("Vary", "User-Agent");
    return res.status(200).json({ data });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /public/sitemap
 */
export async function getSitemapController(_req, res, next) {
  try {
    const urls = await getPublicSitemap();
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
    return res.status(200).json({ urls });
  } catch (err) {
    return next(err);
  }
}
