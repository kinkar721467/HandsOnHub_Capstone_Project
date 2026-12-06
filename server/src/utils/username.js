import crypto from "node:crypto";

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "system",
  "sysadmin",
  "support",
  "help",
  "info",
  "contact",
  "about",
  "privacy",
  "terms",
  "tos",
  "security",
  "status",
  "api",
  "auth",
  "oauth",
  "login",
  "logout",
  "register",
  "signup",
  "signin",
  "signout",
  "verify",
  "reset",
  "forgot",
  "password",
  "me",
  "u",
  "user",
  "users",
  "profile",
  "profiles",
  "settings",
  "account",
  "dashboard",
  "explore",
  "search",
  "public",
  "static",
  "assets",
  "cdn",
  "docs",
  "blog",
  "jobs",
  "careers",
  "team",
  "handsonhub",
  "null",
  "undefined",
  "anonymous",
  "guest",
  "moderator",
  "mod",
  "staff",
  "official",
]);

/**
 * Normalizes a candidate username by trimming whitespace and lowercasing.
 */
export function normalizeUsername(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

/**
 * Checks whether a username is in the reserved words blocklist.
 */
export function isReservedUsername(value) {
  return RESERVED_USERNAMES.has(normalizeUsername(value));
}

/**
 * Validates username format and reserved-word rules.
 */
export function validateUsername(value) {
  const normalized = normalizeUsername(value);
  if (!normalized) {
    return { valid: false, normalized, reason: "Username is required." };
  }
  if (normalized.length < USERNAME_MIN_LENGTH || normalized.length > USERNAME_MAX_LENGTH) {
    return {
      valid: false,
      normalized,
      reason: `Username must be ${USERNAME_MIN_LENGTH}-${USERNAME_MAX_LENGTH} characters.`,
    };
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      reason: "Username may only contain lowercase letters, numbers, and underscores.",
    };
  }
  if (isReservedUsername(normalized)) {
    return {
      valid: false,
      normalized,
      reason: "This username is reserved and cannot be used.",
    };
  }
  return { valid: true, normalized };
}

/**
 * Appends a short random numeric suffix while respecting USERNAME_MAX_LENGTH.
 */
export function appendRandomSuffix(base) {
  const num = crypto.randomInt(100, 99999);
  const suffix = `_${num}`;
  const maxBaseLen = Math.max(1, USERNAME_MAX_LENGTH - suffix.length);
  return `${base.slice(0, maxBaseLen)}${suffix}`;
}

/**
 * Builds a valid, non-reserved username base from an email's local part:
 * lowercases, strips everything except a-z, 0-9 and _, pads to >= 3 chars,
 * and avoids reserved words.
 */
export function buildEmailUsernameBase(email = "") {
  const localPart = String(email).split("@")[0] || "";
  let cleaned = localPart.toLowerCase().replace(/[^a-z0-9_]/g, "");

  if (!cleaned) {
    cleaned = "user";
  }
  if (cleaned.length < USERNAME_MIN_LENGTH) {
    cleaned = cleaned.padEnd(USERNAME_MIN_LENGTH, "0");
  }

  cleaned = cleaned.slice(0, USERNAME_MAX_LENGTH);

  if (isReservedUsername(cleaned)) {
    cleaned = appendRandomSuffix(cleaned);
  }

  return cleaned;
}

/**
 * Builds a valid, non-reserved base username candidate from an arbitrary seed string.
 */
export function buildUsernameCandidate(seed = "", fallbackSuffix = "user") {
  let cleaned = normalizeUsername(String(seed))
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  if (!cleaned) {
    cleaned = `user_${String(fallbackSuffix).replace(/[^a-z0-9_]/gi, "").toLowerCase()}`;
  }

  if (cleaned.length < USERNAME_MIN_LENGTH) {
    cleaned = `${cleaned}_hub`.slice(0, USERNAME_MAX_LENGTH);
  }
  if (cleaned.length < USERNAME_MIN_LENGTH) {
    cleaned = cleaned.padEnd(USERNAME_MIN_LENGTH, "0");
  }

  cleaned = cleaned.slice(0, USERNAME_MAX_LENGTH);

  if (isReservedUsername(cleaned)) {
    const suffix = "_u";
    cleaned = `${cleaned.slice(0, USERNAME_MAX_LENGTH - suffix.length)}${suffix}`;
  }

  return cleaned;
}
