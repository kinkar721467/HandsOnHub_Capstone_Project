import profileModel from "../models/profile.model.js";
import { parseCvWithLlm } from "../services/cvParser.service.js";
import { LlmServiceError } from "../services/llm.service.js";
import { sanitizeParsedProfile } from "../schemas/profile.schema.js";
import { AppError } from "../utils/AppError.js";
import logger from "../utils/logger.js";
import { computeProfileStrength } from "../services/profileStrength.js";
import { invalidateDashboardCache } from "../services/dashboard.service.js";
import { getShareLinkForUser } from "../services/publicProfile.service.js";
import {
  deleteUserCvFile,
  ensureUserProfile,
  formatFullProfile,
  getProfileSection,
  getUserAvatarFile,
  getUserCvFile,
  updateOwnUsername,
  updateProfileSection,
  uploadUserAvatar,
  uploadUserCvFile,
} from "../services/profile.service.js";

export async function parseCvController(req, res, next) {
  try {
    const { text, links = [], fileName = "" } = req.body || {};

    const parsed = await parseCvWithLlm({
      text,
      links: Array.isArray(links) ? links.filter((l) => typeof l === "string") : [],
      fileName: String(fileName || "resume.pdf"),
    });

    const draftStrength = await computeProfileStrength(parsed);
    const notDetected = draftStrength.missing.map((m) => m.label);

    return res.status(200).json({
      profile: parsed,
      notDetected,
    });
  } catch (err) {
    if (err instanceof LlmServiceError) {
      return next(new AppError(err.message, err.statusCode || 502, err.code || "LLM_ERROR"));
    }
    return next(err);
  }
}

export async function getProfileController(req, res, next) {
  try {
    const doc = await ensureUserProfile(req.user.id);
    const profileStrength = await computeProfileStrength(doc);
    const profile = formatFullProfile(doc, req.user);

    return res.status(200).json({
      profile,
      profileStrength,
      missing: profileStrength.missing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function upsertProfileController(req, res, next) {
  try {
    res.setHeader("Deprecation", "true");
    logger.warn(
      { userId: req.user.id, path: req.originalUrl },
      "PUT /api/profile is deprecated; migrate callers to /api/profile/:section"
    );

    const body = req.body || {};
    const sanitized = sanitizeParsedProfile(body, body?.res?.file || "");
    const cleanArray = (arr) =>
      Array.isArray(arr)
        ? arr.filter(
            (item) =>
              item &&
              Object.values(item).some((v) => v !== "" && v !== false && v != null)
          )
        : [];

    const updated = await profileModel
      .findOneAndUpdate(
        { userId: req.user.id },
        {
          $set: {
            userId: req.user.id,
            schemaVersion: 2,
            type: sanitized.type,
            basic: sanitized.basic,
            education: cleanArray(sanitized.edu),
            skills: sanitized.skills,
            bio: sanitized.bio,
            certifications: cleanArray(sanitized.certs),
            work: cleanArray(sanitized.work),
            trainings: cleanArray(sanitized.train),
            projects: cleanArray(sanitized.proj),
            achievements: cleanArray(sanitized.ach),
            links: {
              linkedin: sanitized.res?.linkedin || "",
              portfolio: sanitized.res?.portfolio || "",
            },
            platforms: sanitized.plat,
          },
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      )
      .lean();

    const profileStrength = await computeProfileStrength(updated);
    await invalidateDashboardCache(req.user.id);
    const profile = formatFullProfile(updated, req.user);

    return res.status(200).json({
      profile,
      profileStrength,
      missing: profileStrength.missing,
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadCvFileController(req, res, next) {
  try {
    const result = await uploadUserCvFile(req.user.id, req.body || {});
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function getCvFileController(req, res, next) {
  try {
    const cv = await getUserCvFile(req.user.id);
    res.setHeader("Content-Type", cv.contentType);
    res.setHeader("Content-Disposition", `inline; filename="${cv.fileName}"`);
    return res.send(cv.buffer);
  } catch (err) {
    return next(err);
  }
}

export async function deleteCvFileController(req, res, next) {
  try {
    await deleteUserCvFile(req.user.id);
    return res.status(200).json({ message: "CV removed." });
  } catch (err) {
    return next(err);
  }
}

export async function updateUsernameController(req, res, next) {
  try {
    const result = await updateOwnUsername(req.user.id, req.body.username);
    return res.status(200).json({
      message: "Username updated.",
      ...result,
    });
  } catch (err) {
    return next(err);
  }
}

export function getSectionController(sectionName) {
  return async (req, res, next) => {
    try {
      const result = await getProfileSection(req.user.id, sectionName);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  };
}

export function updateSectionController(sectionName) {
  return async (req, res, next) => {
    try {
      const result = await updateProfileSection(req.user.id, sectionName, req.body);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  };
}

export async function getProfileStrengthController(req, res, next) {
  try {
    const profileStrength = await computeProfileStrength(req.user.id);
    return res.status(200).json({ profileStrength });
  } catch (err) {
    return next(err);
  }
}

export async function uploadAvatarController(req, res, next) {
  try {
    const result = await uploadUserAvatar(req.user.id, req.body.fileData);
    return res.status(200).json({
      message: "Avatar updated.",
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAvatarController(req, res, next) {
  try {
    const avatarFile = await getUserAvatarFile(req.params.userId);
    res.setHeader("Content-Type", avatarFile.contentType || "image/png");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Cache-Control", "public, max-age=300");
    return res.send(
      avatarFile.data.buffer ? Buffer.from(avatarFile.data.buffer) : avatarFile.data
    );
  } catch (err) {
    return next(err);
  }
}

export async function getShareLinkController(req, res, next) {
  try {
    const data = await getShareLinkForUser(req.user.id);
    return res.status(200).json({ data });
  } catch (err) {
    return next(err);
  }
}
