import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import userModel from "../src/models/user.model.js";
import sessionModel from "../src/models/session.model.js";
import profileModel from "../src/models/profile.model.js";
import config from "../src/config/config.js";

function mockUserFindOne(resolvedValue) {
  return vi.spyOn(userModel, "findOne").mockReturnValue({
    collation: () => ({
      select: () => ({
        lean: async () => resolvedValue,
      }),
    }),
  });
}

describe("GET /api/auth/username-available", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns available: true for a valid unused username", async () => {
    const spy = mockUserFindOne(null);

    const res = await request(app)
      .get("/api/auth/username-available")
      .query({ username: "  New_User_42 " });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ available: true, username: "new_user_42" });
    expect(spy).toHaveBeenCalledWith({ username: "new_user_42" });
  });

  it("returns available: false when username is taken (case-insensitive)", async () => {
    mockUserFindOne({ _id: "65f000000000000000000001" });

    const res = await request(app)
      .get("/api/auth/username-available")
      .query({ username: "Alice_01" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ available: false, username: "alice_01" });
  });

  it("returns 400 VALIDATION_ERROR for invalid format or reserved words", async () => {
    const shortRes = await request(app)
      .get("/api/auth/username-available")
      .query({ username: "ab" });
    expect(shortRes.status).toBe(400);
    expect(shortRes.body.error.code).toBe("VALIDATION_ERROR");

    const badCharRes = await request(app)
      .get("/api/auth/username-available")
      .query({ username: "bad-name!" });
    expect(badCharRes.status).toBe(400);
    expect(badCharRes.body.error.code).toBe("VALIDATION_ERROR");

    const reservedRes = await request(app)
      .get("/api/auth/username-available")
      .query({ username: "Admin" });
    expect(reservedRes.status).toBe(400);
    expect(reservedRes.body.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("Helmet, Zod validation & Central Error Handler", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sets helmet security headers", async () => {
    const res = await request(app).get("/api/auth/nonexistent");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
  });

  it("returns consistent 404 JSON error format for unknown routes", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      message: "Route not found: GET /api/does-not-exist",
      error: {
        code: "NOT_FOUND",
        message: "Route not found: GET /api/does-not-exist",
      },
    });
  });

  it("validates POST /api/auth/register with Zod", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "not-an-email", password: "123" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Array.isArray(res.body.error.details)).toBe(true);
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(2);
  });

  it("validates POST /api/auth/login with Zod", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "bad", password: "" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("validates POST /api/auth/oauth with Zod", async () => {
    const res = await request(app)
      .post("/api/auth/oauth")
      .send({ idToken: "", provider: "facebook" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("validates PATCH /api/admin/users/:id params & body with Zod", async () => {
    const token = jwt.sign(
      { id: "65f000000000000000000099", sessionId: "65f000000000000000000088", role: "admin" },
      config.JWT_SECRET
    );
    vi.spyOn(sessionModel, "findOne").mockResolvedValue({
      _id: "65f000000000000000000088",
      revoked: false,
    });
    vi.spyOn(userModel, "findById").mockReturnValue({
      select: async () => ({
        _id: "65f000000000000000000099",
        username: "admin_user",
        email: "admin@example.com",
        role: "admin",
        status: "Active",
        plan: "Pro",
        verified: true,
        provider: "local",
      }),
    });

    const res = await request(app)
      .patch("/api/admin/users/not-an-object-id")
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "Active" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.message).toBe("Invalid user ID.");
  });

  it("validates POST /api/profile/parse-cv with Zod", async () => {
    const token = jwt.sign(
      { id: "65f000000000000000000010", sessionId: "65f000000000000000000011", role: "user" },
      config.JWT_SECRET
    );
    vi.spyOn(sessionModel, "findOne").mockResolvedValue({
      _id: "65f000000000000000000011",
      revoked: false,
    });
    vi.spyOn(userModel, "findById").mockReturnValue({
      select: async () => ({
        _id: "65f000000000000000000010",
        username: "student_1",
        email: "student@example.com",
        role: "user",
        status: "Active",
        plan: "Free",
        verified: true,
        provider: "local",
      }),
    });

    const res = await request(app)
      .post("/api/profile/parse-cv")
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "too short", fileName: "resume.txt" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 500 INTERNAL_ERROR without leaking internal error details", async () => {
    vi.spyOn(userModel, "findOne").mockReturnValue({
      collation: () => ({
        select: () => ({
          lean: async () => {
            throw new Error("Sensitive DB connection string");
          },
        }),
      }),
    });

    const res = await request(app)
      .get("/api/auth/username-available")
      .query({ username: "valid_name" });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      message: "Internal server error.",
      error: {
        code: "INTERNAL_ERROR",
        message: "Internal server error.",
      },
    });
  });
});

describe("PATCH /api/profile/username", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function mockAuthenticatedUser(userOverrides = {}) {
    const userId = userOverrides._id || "65f000000000000000000050";
    const token = jwt.sign(
      { id: userId, sessionId: "65f000000000000000000051", role: "user" },
      config.JWT_SECRET
    );
    vi.spyOn(sessionModel, "findOne").mockResolvedValue({
      _id: "65f000000000000000000051",
      revoked: false,
    });

    const userDoc = {
      _id: userId,
      username: "old_name",
      email: "user@example.com",
      role: "user",
      status: "Active",
      plan: "Free",
      verified: true,
      provider: "local",
      usernameChangesCount: 0,
      ...userOverrides,
    };

    vi.spyOn(userModel, "findById").mockReturnValue({
      select: async () => userDoc,
    });

    return { token, userDoc };
  }

  it("updates username when valid, available, and under change limit", async () => {
    const { token } = mockAuthenticatedUser({ usernameChangesCount: 1 });
    mockUserFindOne(null);
    vi.spyOn(userModel, "findOneAndUpdate").mockReturnValue({
      select: async () => ({ username: "new_handle", usernameChangesCount: 2 }),
    });

    const res = await request(app)
      .patch("/api/profile/username")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "  New_Handle " });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      message: "Username updated.",
      username: "new_handle",
      remainingChanges: 1,
    });
  });

  it("rejects reserved words and invalid usernames with 400", async () => {
    const { token } = mockAuthenticatedUser();

    const res = await request(app)
      .patch("/api/profile/username")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "u" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 409 when username is already taken", async () => {
    const { token } = mockAuthenticatedUser();
    mockUserFindOne({ _id: "65f000000000000000000099" });

    const res = await request(app)
      .patch("/api/profile/username")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "taken_name" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("USERNAME_TAKEN");
  });

  it("returns 403 when username change limit is reached", async () => {
    const { token } = mockAuthenticatedUser({ usernameChangesCount: 3 });

    const res = await request(app)
      .patch("/api/profile/username")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "another_name" });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("USERNAME_CHANGE_LIMIT_REACHED");
  });

  it("rate limits repeated PATCH /api/profile/username requests", async () => {
    const { token } = mockAuthenticatedUser({ _id: "65f000000000000000000077" });

    for (let i = 0; i < 5; i += 1) {
      const okRes = await request(app)
        .patch("/api/profile/username")
        .set("Authorization", `Bearer ${token}`)
        .send({ username: "old_name" });
      expect(okRes.status).toBe(200);
    }

    const limitedRes = await request(app)
      .patch("/api/profile/username")
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "old_name" });

    expect(limitedRes.status).toBe(429);
    expect(limitedRes.body.error.code).toBe("RATE_LIMIT_EXCEEDED");
  });
});
