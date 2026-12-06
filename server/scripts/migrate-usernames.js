import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import config from "../src/config/config.js";
import userModel from "../src/models/user.model.js";
import logger from "../src/utils/logger.js";
import {
  appendRandomSuffix,
  buildEmailUsernameBase,
  isReservedUsername,
  USERNAME_MAX_LENGTH,
  validateUsername,
} from "../src/utils/username.js";

/**
 * Generates a unique username from an email (or fallback seed) not present in `taken` and not reserved.
 */
export function resolveUniqueUsername(emailOrSeed, taken) {
  const base = buildEmailUsernameBase(emailOrSeed);
  if (!taken.has(base) && !isReservedUsername(base)) {
    return base;
  }

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = appendRandomSuffix(base);
    if (!taken.has(candidate) && !isReservedUsername(candidate)) {
      return candidate;
    }
  }

  let counter = 1;
  while (true) {
    const suffix = `_${counter}`;
    const trimmedBase = base.slice(0, Math.max(1, USERNAME_MAX_LENGTH - suffix.length));
    const candidate = `${trimmedBase}${suffix}`;
    if (!taken.has(candidate) && !isReservedUsername(candidate)) {
      return candidate;
    }
    counter += 1;
  }
}

/**
 * Migrates users with missing, invalid, reserved, or duplicate usernames.
 */
export async function migrateUsernames() {
  const users = await userModel
    .find({}, { _id: 1, username: 1, email: 1 })
    .sort({ createdAt: 1, _id: 1 })
    .lean();

  const seen = new Set();
  let updatedCount = 0;

  for (const user of users) {
    const check = validateUsername(user.username);
    if (check.valid && !seen.has(check.normalized)) {
      seen.add(check.normalized);
      if (user.username !== check.normalized) {
        await userModel.updateOne(
          { _id: user._id },
          { $set: { username: check.normalized } }
        );
        updatedCount += 1;
      }
      continue;
    }

    const seed = user.email || (user.username ? `${user.username}@local` : "user@local");
    const nextUsername = resolveUniqueUsername(seed, seen);

    seen.add(nextUsername);
    await userModel.updateOne(
      { _id: user._id },
      { $set: { username: nextUsername } }
    );
    updatedCount += 1;
  }

  // Ensure case-insensitive unique index is synced cleanly
  try {
    const indexes = await userModel.collection.indexes();
    const legacyUsernameIdx = indexes.find(
      (idx) => idx.name === "username_1" && idx.collation?.locale !== "en"
    );
    if (legacyUsernameIdx) {
      await userModel.collection.dropIndex("username_1");
    }
  } catch (err) {
    logger.warn({ err: err.message }, "Could not inspect/drop legacy username index");
  }

  await userModel.syncIndexes();

  return { totalUsers: users.length, updatedCount };
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  try {
    await mongoose.connect(config.MONGODB_URI);
    const result = await migrateUsernames();
    logger.info(result, "Username migration completed");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Username migration failed");
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}
