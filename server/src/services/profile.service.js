import mongoose from "mongoose";
import profileModel from "../models/profile.model.js";
import userModel from "../models/user.model.js";
import { PROFILE_SECTIONS } from "../config/profileSections.js";
import { computeProfileStrength } from "./profileStrength.js";
import { parseAndValidateAvatar } from "../utils/avatar.js";
import { invalidateDashboardCache } from "./dashboard.service.js";
import { AppError } from "../utils/AppError.js";
import { validateUsername } from "../utils/username.js";

export const MAX_USERNAME_CHANGES = 3;

const EMPTY_BASIC = {
  fullName: "",
  nick: "",
  phone: "",
  gender: "",
  dob: "",
  country: "",
  state: "",
  city: "",
  title: "",
  company: "",
  exp: "",
  notice: "",
  ctc: "",
  ectc: "",
  mode: "",
  locs: "",
  reloc: false,
  looking: "",
  roles: "",
};

const EMPTY_SKILLS = {
  langs: "",
  fw: "",
  tools: "",
  soft: "",
};

const EMPTY_PLATFORMS = {
  github: "",
  leetcode: "",
  codestudio: "",
  gfg: "",
  interviewbit: "",
  codechef: "",
  codeforces: "",
  hackerrank: "",
  atcoder: "",
};

/**
 * Ensures a Profile document exists for `userId`, creating one on first login/load.
 */
export async function ensureUserProfile(userId) {
  return profileModel
    .findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId, schemaVersion: 2 } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
    .lean();
}

/**
 * Formats a MongoDB Profile document into the full UI shape with [] and "" defaults (never null).
 */
export function formatFullProfile(doc = {}, user = {}) {
  const fileName = doc?.cv?.fileName || doc?.cvFile?.fileName || doc?.res?.file || "";
  const hasCvFile = Boolean(fileName || doc?.cv?.key);

  const plat = { ...EMPTY_PLATFORMS, ...(doc?.platforms || doc?.plat || {}) };
  for (const acc of doc?.platformData?.accounts || []) {
    if (acc?.platform && acc?.verified && plat[acc.platform]) {
      plat[`${acc.platform}_ok`] = true;
    }
  }

  return {
    userId: String(doc?.userId || user?.id || ""),
    schemaVersion: doc?.schemaVersion || 2,
    type: doc?.type || "Student",
    basic: { ...EMPTY_BASIC, ...(doc?.basic || {}) },
    edu: Array.isArray(doc?.education) ? doc.education : Array.isArray(doc?.edu) ? doc.edu : [],
    skills: { ...EMPTY_SKILLS, ...(doc?.skills || {}) },
    bio: doc?.bio || "",
    certs: Array.isArray(doc?.certifications)
      ? doc.certifications
      : Array.isArray(doc?.certs)
      ? doc.certs
      : [],
    work: Array.isArray(doc?.work) ? doc.work : [],
    train: Array.isArray(doc?.trainings)
      ? doc.trainings
      : Array.isArray(doc?.train)
      ? doc.train
      : [],
    proj: Array.isArray(doc?.projects)
      ? doc.projects
      : Array.isArray(doc?.proj)
      ? doc.proj
      : [],
    ach: Array.isArray(doc?.achievements)
      ? doc.achievements
      : Array.isArray(doc?.ach)
      ? doc.ach
      : [],
    res: {
      linkedin: doc?.links?.linkedin ?? doc?.res?.linkedin ?? "",
      portfolio: doc?.links?.portfolio ?? doc?.res?.portfolio ?? "",
      file: fileName,
      hasCvFile,
    },
    plat,
    acct: {
      username: user?.username || "",
      email: user?.email || "",
    },
    cv: {
      key: doc?.cv?.key || "",
      fileName,
      size: doc?.cv?.size || doc?.cvFile?.size || 0,
      uploadedAt: doc?.cv?.uploadedAt || doc?.cvFile?.uploadedAt || null,
    },
    parseMeta: {
      notDetected: Array.isArray(doc?.parseMeta?.notDetected)
        ? doc.parseMeta.notDetected
        : [],
      parsedAt: doc?.parseMeta?.parsedAt || null,
    },
    privacy: PROFILE_SECTIONS.privacy.extract(doc),
  };
}

/**
 * Updates the authenticated user's own username, enforcing format/reserved rules,
 * case-insensitive uniqueness, and a maximum number of changes.
 */
export async function updateOwnUsername(userId, rawUsername) {
  const { valid, normalized, reason } = validateUsername(rawUsername);
  if (!valid) {
    throw new AppError(reason, 400, "INVALID_USERNAME");
  }

  const user = await userModel
    .findById(userId)
    .select("username usernameChangesCount");

  if (!user) {
    throw new AppError("User not found.", 404, "USER_NOT_FOUND");
  }

  const currentCount = user.usernameChangesCount || 0;
  if (user.username === normalized) {
    return {
      username: user.username,
      remainingChanges: Math.max(0, MAX_USERNAME_CHANGES - currentCount),
    };
  }

  if (currentCount >= MAX_USERNAME_CHANGES) {
    throw new AppError(
      `Username can only be changed ${MAX_USERNAME_CHANGES} times.`,
      403,
      "USERNAME_CHANGE_LIMIT_REACHED"
    );
  }

  const existing = await userModel
    .findOne({ username: normalized, _id: { $ne: user._id } })
    .collation({ locale: "en", strength: 2 })
    .select("_id")
    .lean();

  if (existing) {
    throw new AppError("This username is already taken.", 409, "USERNAME_TAKEN");
  }

  const updated = await userModel
    .findOneAndUpdate(
      {
        _id: user._id,
        $or: [
          { usernameChangesCount: { $lt: MAX_USERNAME_CHANGES } },
          { usernameChangesCount: { $exists: false } },
        ],
      },
      {
        $set: { username: normalized, usernameLastChangedAt: new Date() },
        $inc: { usernameChangesCount: 1 },
      },
      { returnDocument: "after", runValidators: true }
    )
    .select("username usernameChangesCount");

  if (!updated) {
    throw new AppError(
      `Username can only be changed ${MAX_USERNAME_CHANGES} times.`,
      403,
      "USERNAME_CHANGE_LIMIT_REACHED"
    );
  }

  await invalidateDashboardCache(user._id);

  return {
    username: updated.username,
    remainingChanges: Math.max(
      0,
      MAX_USERNAME_CHANGES - (updated.usernameChangesCount || 0)
    ),
  };
}

/**
 * Reads a single profile section for the authenticated user and computes profileStrength
 * from the loaded profile document without an extra DB lookup.
 */
export async function getProfileSection(userId, sectionName) {
  const cfg = PROFILE_SECTIONS[sectionName];
  if (!cfg) {
    throw new AppError(`Unknown profile section: ${sectionName}`, 404, "NOT_FOUND");
  }

  const doc = await profileModel.findOne({ userId }).lean();
  const profileStrength = await computeProfileStrength(doc);

  return {
    data: cfg.extract(doc),
    profileStrength,
  };
}

/**
 * Updates a single profile section for the authenticated user and computes profileStrength
 * from the updated document.
 */
export async function updateProfileSection(userId, sectionName, payload) {
  const cfg = PROFILE_SECTIONS[sectionName];
  if (!cfg) {
    throw new AppError(`Unknown profile section: ${sectionName}`, 404, "NOT_FOUND");
  }

  const setFields = {
    ...cfg.toSet(payload),
    userId,
  };

  const updated = await profileModel
    .findOneAndUpdate(
      { userId },
      { $set: setFields },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
    .lean();

  const profileStrength = await computeProfileStrength(updated);
  await invalidateDashboardCache(userId);

  return {
    data: cfg.extract(updated),
    profileStrength,
  };
}

/**
 * Validates and stores a user's avatar image.
 * TODO: Upload validated buffer to Cloudflare R2 / AWS S3 and store only key + external URL.
 */
export async function uploadUserAvatar(userId, fileData) {
  const { contentType, ext, buffer, size } = parseAndValidateAvatar(fileData);
  const now = Date.now();
  const key = `avatars/${userId}-${now}.${ext}`;
  const url = `/api/profile/avatar/${userId}?v=${now}`;

  await profileModel.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        avatarFile: {
          key,
          contentType,
          size,
          data: buffer,
          uploadedAt: new Date(),
        },
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  await userModel.findByIdAndUpdate(userId, {
    $set: { avatar: url, avatarKey: key },
  });

  await invalidateDashboardCache(userId);

  return {
    avatar: url,
    key,
    contentType,
    size,
  };
}

/**
 * Loads the stored avatar binary for serving via GET /api/profile/avatar/:userId.
 */
export async function getUserAvatarFile(targetUserId) {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new AppError("Invalid user identifier.", 400, "INVALID_ID");
  }

  const [doc, targetUser] = await Promise.all([
    profileModel
      .findOne({ userId: targetUserId })
      .select("+avatarFile.data")
      .lean(),
    userModel
      .findById(targetUserId)
      .select("status")
      .lean(),
  ]);

  if (!doc?.avatarFile?.data || !targetUser || targetUser.status === "Suspended") {
    throw new AppError("Avatar not found.", 404, "AVATAR_NOT_FOUND");
  }

  return doc.avatarFile;
}

/**
 * Validates and stores a user's PDF resume in MongoDB.
 */
export async function uploadUserCvFile(userId, { fileName, fileData }) {
  const cleanName = String(fileName || "resume.pdf")
    .replace(/[/\\"\r\n]/g, "")
    .trim()
    .slice(0, 200);

  if (!cleanName.toLowerCase().endsWith(".pdf")) {
    throw new AppError("Only PDF resumes (.pdf) are supported.", 400, "INVALID_CV_TYPE");
  }

  let base64 = String(fileData || "").trim();
  if (base64.startsWith("data:")) {
    const match = base64.match(/^data:application\/pdf(?:;[^;,]+)*;base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) {
      throw new AppError("Invalid PDF data URL.", 400, "INVALID_CV_DATA");
    }
    base64 = match[1];
  } else if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) {
    throw new AppError("Invalid base64 PDF payload.", 400, "INVALID_CV_DATA");
  }

  const buffer = Buffer.from(base64.replace(/\s+/g, ""), "base64");
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    throw new AppError("PDF must be between 1 byte and 5 MB.", 400, "INVALID_CV_SIZE");
  }
  if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new AppError("Invalid PDF file.", 400, "INVALID_PDF_HEADER");
  }

  const now = new Date();
  const cvKey = `cv/${userId}-${now.getTime()}.pdf`;
  const updated = await profileModel
    .findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          cv: {
            key: cvKey,
            fileName: cleanName,
            size: buffer.length,
            uploadedAt: now,
          },
          cvFile: {
            fileName: cleanName,
            contentType: "application/pdf",
            size: buffer.length,
            data: buffer,
            uploadedAt: now,
          },
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
    .lean();

  return {
    fileName: updated.cvFile?.fileName || cleanName,
    size: buffer.length,
    hasCvFile: true,
  };
}

/**
 * Loads the stored CV PDF for the authenticated user.
 */
export async function getUserCvFile(userId) {
  const doc = await profileModel
    .findOne({ userId })
    .select("+cvFile.data")
    .lean();

  if (!doc?.cvFile?.data) {
    throw new AppError("No saved CV file found.", 404, "CV_NOT_FOUND");
  }

  const safeName = String(doc.cvFile.fileName || "resume.pdf").replace(/["\r\n]/g, "");
  return {
    fileName: safeName,
    contentType: doc.cvFile.contentType || "application/pdf",
    buffer: doc.cvFile.data.buffer ? Buffer.from(doc.cvFile.data.buffer) : doc.cvFile.data,
  };
}

/**
 * Removes the stored CV PDF and clears CV metadata for the authenticated user.
 */
export async function deleteUserCvFile(userId) {
  await profileModel.findOneAndUpdate(
    { userId },
    {
      $unset: { cvFile: 1, "res.file": 1 },
      $set: { cv: { key: "", fileName: "", size: 0, uploadedAt: null } },
    }
  );
}
