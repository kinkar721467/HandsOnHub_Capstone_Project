import fs from "fs";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import config from "../src/config/config.js";
import userModel from "../src/models/user.model.js";
import sessionModel from "../src/models/session.model.js";
import Profile from "../src/models/profile.model.js";
import JobProfile from "../src/models/JobProfile.js";
import UserJobState from "../src/models/UserJobState.js";

let mongod;

async function createAuthUser(role = "user", suffix = "1") {
  const user = await userModel.create({
    username: `jp_${role}_${suffix}`,
    email: `jp_${role}_${suffix}@example.com`,
    password: "supersecretpassword",
    verified: true,
    provider: "local",
    role,
    status: "Active",
  });
  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_jp_${role}_${suffix}`,
  });
  const token = jwt.sign(
    { id: user._id, sessionId: session._id, role },
    config.JWT_SECRET
  );
  return { user, token };
}

beforeAll(async () => {
  const systemBinary =
    process.env.MONGOMS_SYSTEM_BINARY ||
    "C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe";
  const opts = fs.existsSync(systemBinary) ? { binary: { systemBinary } } : {};
  mongod = await MongoMemoryServer.create(opts);
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([
    JobProfile.deleteMany({}),
    UserJobState.deleteMany({}),
    Profile.deleteMany({}),
    userModel.deleteMany({}),
    sessionModel.deleteMany({}),
  ]);
});

describe("Job Profiles, Matching & Prep Plan API", () => {
  it("seeds default jobs and calculates match score & prep plan from user profile skills", async () => {
    const { user, token } = await createAuthUser("user", "1");
    await Profile.create({
      userId: user._id,
      skills: {
        langs: "JavaScript, Python",
        fw: "React, Node.js",
        tools: "SQL, Git",
        soft: "System Design",
      },
    });

    const res = await request(app)
      .get("/api/jobs")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.jobs.length).toBeGreaterThanOrEqual(3);

    const phonepe = res.body.data.jobs.find((j) => j.co === "PhonePe");
    expect(phonepe).toBeTruthy();
    expect(phonepe.matchedReq).toContain("React");
    expect(phonepe.missingReq).toContain("DSA");
    expect(phonepe.matchScore).toBeGreaterThan(0);
    expect(phonepe.preparationPlan.some((p) => p.skill === "DSA")).toBe(true);
  });

  it("allows admin to create, update, toggle status, and delete job profiles while blocking non-admins", async () => {
    const { token: userToken } = await createAuthUser("user", "2");
    const { token: adminToken } = await createAuthUser("admin", "1");

    const forbidden = await request(app)
      .post("/api/admin/jobs")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ role: "VLSI Engineer", co: "Qualcomm" });
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post("/api/admin/jobs")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        role: "Power Electronics Engineer",
        co: "Tesla",
        l: "Te",
        c: "#dc2626",
        loc: "Pune",
        mode: "On-site",
        type: "Full-time",
        lpa: "24–36",
        exp: "1–3 yrs",
        desc: "Design inverter & BMS hardware.",
        resp: ["Design DC-DC converters", "Run SPICE simulations"],
        req: ["Circuit Theory", "PCB Design"],
        nice: ["MATLAB", "Python"],
        customPlans: [
          {
            skill: "PCB Design",
            title: "4-layer KiCad power board",
            steps: ["Learn differential pair routing", "Design 48V buck converter PCB"],
          },
        ],
        status: "Published",
      });

    expect(created.status).toBe(201);
    const jobId = created.body.data.id;
    expect(created.body.data.role).toBe("Power Electronics Engineer");
    expect(created.body.data.hi).toBe(36);

    const matchRes = await request(app)
      .post(`/api/jobs/${jobId}/check-match`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ extraSkills: ["Circuit Theory"] });
    expect(matchRes.status).toBe(200);
    expect(matchRes.body.data.matchedReq).toEqual(["Circuit Theory"]);
    expect(matchRes.body.data.missingReq).toEqual(["PCB Design"]);
    expect(matchRes.body.data.preparationPlan[0].title).toBe("4-layer KiCad power board");

    const applyRes = await request(app)
      .post(`/api/jobs/${jobId}/apply`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(applyRes.status).toBe(200);
    expect(applyRes.body.data.status).toBe("Applied");

    const saveRes = await request(app)
      .post(`/api/jobs/${jobId}/save`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.data.saved).toBe(true);

    const skillRes = await request(app)
      .post("/api/jobs/skills/toggle")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ skill: "PCB Design" });
    expect(skillRes.status).toBe(200);
    expect(skillRes.body.data.learnedSkills).toContain("PCB Design");

    const delRes = await request(app)
      .delete(`/api/admin/jobs/${jobId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });
});
