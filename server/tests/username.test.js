import { describe, it, expect, vi, beforeEach } from "vitest";
import userModel from "../src/models/user.model.js";
import profileModel from "../src/models/profile.model.js";
import {
  buildEmailUsernameBase,
  buildUsernameCandidate,
  isReservedUsername,
  RESERVED_USERNAMES,
  USERNAME_REGEX,
  validateUsername,
} from "../src/utils/username.js";
import {
  createOAuthUserWithRetry,
  generateUniqueUsernameFromEmail,
} from "../src/services/auth.service.js";
import {
  migrateUsernames,
  resolveUniqueUsername,
} from "../scripts/migrate-usernames.js";

describe("Username validation & normalization", () => {
  it("accepts valid 3-20 char lowercase alphanumeric/underscore usernames and normalizes case/spaces", () => {
    expect(validateUsername("  Alice_01 ")).toEqual({
      valid: true,
      normalized: "alice_01",
    });
    expect(validateUsername("abc")).toEqual({ valid: true, normalized: "abc" });
    expect(validateUsername("a".repeat(20))).toEqual({
      valid: true,
      normalized: "a".repeat(20),
    });
  });

  it("rejects too short, too long, or invalid characters", () => {
    expect(validateUsername("ab").valid).toBe(false);
    expect(validateUsername("a".repeat(21)).valid).toBe(false);
    expect(validateUsername("alice-dev").valid).toBe(false);
    expect(validateUsername("alice.dev").valid).toBe(false);
    expect(validateUsername("alice dev").valid).toBe(false);
    expect(validateUsername("").valid).toBe(false);
  });

  it("blocks reserved words case-insensitively", () => {
    for (const word of ["admin", "ADMIN", "root", "api", "auth", "login", "profile", "support"]) {
      expect(isReservedUsername(word)).toBe(true);
      const res = validateUsername(word);
      expect(res.valid).toBe(false);
      expect(res.reason).toMatch(/reserved/i);
    }
    expect(isReservedUsername("me")).toBe(true);
    expect(isReservedUsername("u")).toBe(true);
    expect(RESERVED_USERNAMES.has("handsonhub")).toBe(true);
  });

  it("builds valid non-reserved candidates from email local parts", () => {
    expect(buildEmailUsernameBase("John.Doe+1@example.com")).toBe("johndoe1");
    expect(buildEmailUsernameBase("a@example.com")).toBe("a00");
    const fallback = buildEmailUsernameBase("!!!@example.com");
    expect(fallback).toMatch(/^user_\d+$/);
    expect(isReservedUsername(fallback)).toBe(false);

    for (const reserved of ["admin", "api", "login", "u"]) {
      const candidate = buildEmailUsernameBase(`${reserved}@example.com`);
      expect(candidate).toMatch(USERNAME_REGEX);
      expect(isReservedUsername(candidate)).toBe(false);
    }
  });

  it("builds valid non-reserved candidates from arbitrary seeds", () => {
    expect(buildUsernameCandidate("John.Doe+1")).toBe("john_doe_1");
    expect(buildUsernameCandidate("admin")).toBe("admin_u");
    expect(buildUsernameCandidate("a", "123")).toBe("a_hub");
    expect(buildUsernameCandidate("!!!", "xyz")).toBe("user_xyz");
  });
});

describe("User model schema validation", () => {
  it("requires username and enforces format & reserved-word rules", () => {
    const missing = new userModel({
      email: "test@example.com",
      password: "hashedpassword",
    });
    const missingErr = missing.validateSync();
    expect(missingErr.errors.username).toBeDefined();

    const reserved = new userModel({
      username: "Admin",
      email: "test@example.com",
      password: "hashedpassword",
    });
    const reservedErr = reserved.validateSync();
    expect(reservedErr.errors.username).toBeDefined();

    const invalidChars = new userModel({
      username: "bad-user!",
      email: "test@example.com",
      password: "hashedpassword",
    });
    expect(invalidChars.validateSync().errors.username).toBeDefined();

    const valid = new userModel({
      username: "  Valid_User_9 ",
      email: "test@example.com",
      password: "hashedpassword",
    });
    expect(valid.validateSync()).toBeUndefined();
    expect(valid.username).toBe("valid_user_9");
  });
});

describe("OAuth username generation & 11000 race-condition retry", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("appends a short random number when the email-based username is already taken", async () => {
    const findOneSpy = vi.spyOn(userModel, "findOne").mockImplementation(() => ({
      collation: () => ({
        select: () => ({
          lean: async () => (findOneSpy.mock.calls.length === 1 ? { _id: "taken" } : null),
        }),
      }),
    }));

    const username = await generateUniqueUsernameFromEmail("alice.smith@example.com");
    expect(username).toMatch(/^alicesmith_\d+$/);
    expect(findOneSpy).toHaveBeenCalledTimes(2);
  });

  it("retries up to 5 times when userModel.create throws duplicate key error 11000 on username", async () => {
    vi.spyOn(userModel, "findOne").mockReturnValue({
      collation: () => ({
        select: () => ({
          lean: async () => null,
        }),
      }),
    });

    const dupErr = Object.assign(new Error("E11000 duplicate key error collection: users index: username_1"), {
      code: 11000,
      keyPattern: { username: 1 },
    });

    const createSpy = vi
      .spyOn(userModel, "create")
      .mockRejectedValueOnce(dupErr)
      .mockRejectedValueOnce(dupErr)
      .mockImplementationOnce(async (doc) => ({ _id: "u1", ...doc }));

    const created = await createOAuthUserWithRetry(
      { email: "alice@example.com", password: "x", provider: "google" },
      "alice@example.com",
      5
    );

    expect(createSpy).toHaveBeenCalledTimes(3);
    expect(created.username).toMatch(/^alice_\d+$/);
  });

  it("throws after exhausting 5 retries on username 11000 errors", async () => {
    vi.spyOn(userModel, "findOne").mockReturnValue({
      collation: () => ({
        select: () => ({
          lean: async () => null,
        }),
      }),
    });

    const dupErr = Object.assign(new Error("E11000 username"), {
      code: 11000,
      keyPattern: { username: 1 },
    });

    const createSpy = vi.spyOn(userModel, "create").mockRejectedValue(dupErr);

    await expect(
      createOAuthUserWithRetry(
        { email: "alice@example.com", password: "x", provider: "google" },
        "alice@example.com",
        5
      )
    ).rejects.toThrow(/E11000/);

    expect(createSpy).toHaveBeenCalledTimes(6);
  });

  it("does not retry when 11000 is on email", async () => {
    vi.spyOn(userModel, "findOne").mockReturnValue({
      collation: () => ({
        select: () => ({
          lean: async () => null,
        }),
      }),
    });

    const emailDupErr = Object.assign(new Error("E11000 email"), {
      code: 11000,
      keyPattern: { email: 1 },
    });

    const createSpy = vi.spyOn(userModel, "create").mockRejectedValue(emailDupErr);

    await expect(
      createOAuthUserWithRetry(
        { email: "alice@example.com", password: "x", provider: "google" },
        "alice@example.com",
        5
      )
    ).rejects.toThrow(/E11000/);

    expect(createSpy).toHaveBeenCalledTimes(1);
  });
});

describe("Profile model defaults", () => {
  it("sets public profile to private (isPublic: false) by default", () => {
    const profile = new profileModel({ userId: "65f000000000000000000001" });
    expect(profile.privacy.isPublic).toBe(false);
  });
});

describe("Username migration script", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves unique usernames avoiding collisions and reserved words", () => {
    const taken = new Set(["alice"]);
    const next = resolveUniqueUsername("alice@example.com", taken);
    expect(next).toMatch(/^alice_\d+$/);
    expect(taken.has(next)).toBe(false);

    const reservedNext = resolveUniqueUsername("u@example.com", taken);
    expect(reservedNext).toMatch(USERNAME_REGEX);
    expect(isReservedUsername(reservedNext)).toBe(false);
  });

  it("migrates missing, invalid, reserved, and duplicate usernames idempotently", async () => {
    const docs = [
      { _id: "65f000000000000000000001", username: "Alice", email: "alice@example.com" },
      { _id: "65f000000000000000000002", username: "alice", email: "alice2@example.com" },
      { _id: "65f000000000000000000003", username: "", email: "bob.smith@example.com" },
      { _id: "65f000000000000000000004", username: "admin", email: "admin@example.com" },
      { _id: "65f000000000000000000005", username: "valid_user", email: "v@example.com" },
    ];

    vi.spyOn(userModel, "find").mockReturnValue({
      sort: () => ({
        lean: async () => docs,
      }),
    });
    const updateSpy = vi.spyOn(userModel, "updateOne").mockResolvedValue({ modifiedCount: 1 });
    vi.spyOn(userModel, "syncIndexes").mockResolvedValue([]);
    vi.spyOn(userModel.collection, "indexes").mockResolvedValue([]);

    const result = await migrateUsernames();

    expect(result).toEqual({ totalUsers: 5, updatedCount: 4 });
    expect(updateSpy).toHaveBeenCalledWith(
      { _id: "65f000000000000000000001" },
      { $set: { username: "alice" } }
    );
    expect(updateSpy).toHaveBeenCalledWith(
      { _id: "65f000000000000000000002" },
      { $set: { username: "alice2" } }
    );
    expect(updateSpy).toHaveBeenCalledWith(
      { _id: "65f000000000000000000003" },
      { $set: { username: "bobsmith" } }
    );
    const fourthCall = updateSpy.mock.calls[3];
    expect(fourthCall[0]).toEqual({ _id: "65f000000000000000000004" });
    expect(fourthCall[1].$set.username).toMatch(/^admin_\d+$/);
  });
});
