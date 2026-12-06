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
import Tool from "../src/models/Tool.js";

let mongod;

async function createAuthUser(role = "user", suffix = "1") {
  const user = await userModel.create({
    username: `tool_${role}_${suffix}`,
    email: `tool_${role}_${suffix}@example.com`,
    password: "supersecretpassword",
    verified: true,
    provider: "local",
    role,
    status: "Active",
  });
  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash: `hash_${role}_${suffix}`,
  });
  const token = jwt.sign(
    { id: user._id, sessionId: session._id, role },
    config.JWT_SECRET
  );
  return { user, token };
}

beforeAll(async () => {
  const systemBinary = process.env.MONGOMS_SYSTEM_BINARY || "C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe";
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
    Tool.deleteMany({}),
    userModel.deleteMany({}),
    sessionModel.deleteMany({}),
  ]);
});

describe("Tools API", () => {
  it("seeds EC Simulator (live) and Online Compiler (coming_soon) by default", async () => {
    const res = await request(app).get("/api/tools");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);

    const ec = res.body.data.find((t) => t.slug === "ec-simulator");
    const compiler = res.body.data.find((t) => t.slug === "online-compiler");

    expect(ec).toBeDefined();
    expect(ec.status).toBe("live");
    expect(ec.launchMode).toBe("embed");
    expect(ec.url).toBe("https://hands-on-hub-electronics.vercel.app/");

    expect(compiler).toBeDefined();
    expect(compiler.status).toBe("coming_soon");
    expect(compiler.url).toBe("");
  });

  it("blocks non-admin access to /api/admin/tools", async () => {
    const unauth = await request(app).get("/api/admin/tools");
    expect(unauth.status).toBe(401);

    const { token: userToken } = await createAuthUser("user", "u1");
    const forbidden = await request(app)
      .get("/api/admin/tools")
      .set("Authorization", `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);
  });

  it("allows admin to create, update, stop (hiding URL from users), and delete tools", async () => {
    const { token: adminToken } = await createAuthUser("admin", "a1");

    // Reject unsafe URL
    const badRes = await request(app)
      .post("/api/admin/tools")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Bad Tool",
        category: "Security",
        url: "javascript:alert(1)",
        status: "live",
      });
    expect(badRes.status).toBe(400);

    // Create valid tool
    const createRes = await request(app)
      .post("/api/admin/tools")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Logic Gate Lab",
        description: "Interactive digital logic simulator",
        category: "Electronics",
        url: "https://logic-lab.example.com/",
        launchMode: "embed",
        status: "live",
        tags: ["Digital", "Gates"],
      });
    expect(createRes.status).toBe(201);
    const created = createRes.body.data;
    expect(created.slug).toBe("logic-gate-lab");
    expect(created.status).toBe("live");

    // Stop the tool -> public endpoint omits url while admin retains it
    const stopRes = await request(app)
      .patch(`/api/admin/tools/${created.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "stopped" });
    expect(stopRes.status).toBe(200);
    expect(stopRes.body.data.status).toBe("stopped");

    const publicSingle = await request(app).get(`/api/tools/${created.slug}`);
    expect(publicSingle.status).toBe(200);
    expect(publicSingle.body.data.status).toBe("stopped");
    expect(publicSingle.body.data.url).toBe("");

    const adminList = await request(app)
      .get("/api/admin/tools")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminList.status).toBe(200);
    const adminItem = adminList.body.data.find((t) => t.id === created.id);
    expect(adminItem.url).toBe("https://logic-lab.example.com/");

    // Delete the tool
    const delRes = await request(app)
      .delete(`/api/admin/tools/${created.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const afterDel = await request(app).get(`/api/tools/${created.slug}`);
    expect(afterDel.status).toBe(404);
  });
});
