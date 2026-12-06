import crypto from "node:crypto";
import userModel from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import {
  appendRandomSuffix,
  buildEmailUsernameBase,
  isReservedUsername,
  USERNAME_MAX_LENGTH,
  validateUsername,
} from "../utils/username.js";

/**
 * Checks whether a username is valid, non-reserved, and not taken (case-insensitive).
 */
export async function checkUsernameAvailability(rawUsername) {
  const { valid, normalized, reason } = validateUsername(rawUsername);
  if (!valid) {
    throw new AppError(reason, 400, "INVALID_USERNAME");
  }

  const existing = await userModel
    .findOne({ username: normalized })
    .collation({ locale: "en", strength: 2 })
    .select("_id")
    .lean();

  return {
    available: !existing,
    username: normalized,
  };
}

/**
 * Generates a unique, valid, non-reserved username from an email address.
 */
export async function generateUniqueUsernameFromEmail(email, { forceRandomSuffix = false } = {}) {
  const base = buildEmailUsernameBase(email);

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate =
      attempt === 0 && !forceRandomSuffix ? base : appendRandomSuffix(base);

    if (isReservedUsername(candidate)) continue;

    const existing = await userModel
      .findOne({ username: candidate })
      .collation({ locale: "en", strength: 2 })
      .select("_id")
      .lean();

    if (!existing) return candidate;
  }

  return `u_${crypto.randomBytes(4).toString("hex")}`.slice(0, USERNAME_MAX_LENGTH);
}

function isUsernameDuplicateKeyError(err) {
  if (err?.code !== 11000) return false;
  if (err.keyPattern?.username || err.keyValue?.username) return true;
  if (err.keyPattern?.email || err.keyValue?.email) return false;
  return /username/i.test(err.message || "");
}

/**
 * Creates a user with automatic email-based unique username generation,
 * retrying up to `maxRetries` times if a race condition triggers Mongo 11000 on username.
 */
export async function createUserWithUniqueUsername(userData, email, maxRetries = 5) {
  let retries = 0;

  while (true) {
    const username = await generateUniqueUsernameFromEmail(email, {
      forceRandomSuffix: retries > 0,
    });

    try {
      return await userModel.create({
        ...userData,
        username,
      });
    } catch (err) {
      if (isUsernameDuplicateKeyError(err) && retries < maxRetries) {
        retries += 1;
        continue;
      }
      throw err;
    }
  }
}

export const createOAuthUserWithRetry = createUserWithUniqueUsername;
