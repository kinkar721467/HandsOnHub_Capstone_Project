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
import Course from "../src/models/Course.js";
import CourseAsset from "../src/models/CourseAsset.js";
import CourseProgress from "../src/models/CourseProgress.js";
import CourseComment from "../src/models/CourseComment.js";

let mongod;

async function createAuth(role = "user", suffix = "1") {
  const user = await userModel.create({
    username: `crs_${role}_${suffix}`,
    email: `crs_${role}_${suffix}@example.com`,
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
    Course.deleteMany({}),
    CourseAsset.deleteMany({}),
    CourseProgress.deleteMany({}),
    CourseComment.deleteMany({}),
    userModel.deleteMany({}),
    sessionModel.deleteMany({}),
  ]);
});

describe("Courses, Nested Folders, PDF Upload & Quiz API", () => {
  it("seeds Electrical Engineering course by default with nested topics, EC Simulator tool, and quiz", async () => {
    const res = await request(app).get("/api/courses");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);

    const ee = res.body.data[0];
    expect(ee.slug).toBe("electrical-engineering");
    expect(ee.status).toBe("Published");
    expect(ee.stats.lessons).toBe(2);
    expect(ee.stats.quizzes).toBe(1);
  });

  it("allows admin to upload PDF, save nested folder tree, and user to complete lessons & quiz", async () => {
    const { token: adminToken } = await createAuth("admin", "a1");
    const { token: userToken } = await createAuth("user", "u1");

    // Seed default course first
    const listAdmin = await request(app)
      .get("/api/admin/courses")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(listAdmin.status).toBe(200);
    const ee = listAdmin.body.data[0];

    // Upload PDF
    const fakePdfBase64 = Buffer.from("%PDF-1.4\n%Mock PDF\n").toString("base64");
    const pdfRes = await request(app)
      .post(`/api/admin/courses/${ee.id}/upload-pdf`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        fileName: "thevenin-notes.pdf",
        dataUrl: `data:application/pdf;base64,${fakePdfBase64}`,
      });
    expect(pdfRes.status).toBe(201);
    expect(pdfRes.body.data.url).toMatch(/^\/api\/courses\/assets\//);

    // Stream PDF back
    const streamRes = await request(app).get(pdfRes.body.data.url);
    expect(streamRes.status).toBe(200);
    expect(streamRes.headers["content-type"]).toContain("application/pdf");

    // Update course with nested subtopic + PDF lesson + YouTube lesson
    const updatedNodes = [
      ...ee.nodes,
      {
        id: "topic-network-theorems",
        type: "folder",
        title: "Network Theorems",
        description: "Thevenin and Norton equivalents",
        quiz: null,
        children: [
          {
            id: "sub-thevenin",
            type: "folder",
            title: "Thevenin Theorem",
            description: "",
            quiz: null,
            children: [
              {
                id: "lesson-thevenin-pdf",
                type: "lesson",
                title: "Thevenin Lecture Notes",
                contentType: "pdf",
                pdfUrl: pdfRes.body.data.url,
                pdfFileName: "thevenin-notes.pdf",
                durationMinutes: 15,
              },
            ],
          },
        ],
      },
    ];

    const patchRes = await request(app)
      .patch(`/api/admin/courses/${ee.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ nodes: updatedNodes });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.stats.lessons).toBe(3);

    // User marks a lesson complete
    const completeRes = await request(app)
      .post(`/api/courses/${ee.slug}/lessons/lesson-thevenin-pdf/complete`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ completed: true });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.completedLessonIds).toContain("lesson-thevenin-pdf");

    // User submits topic quiz
    const quizRes = await request(app)
      .post(`/api/courses/${ee.slug}/quiz/topic-basic-circuits/submit`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ answers: [1, 1, 2] });
    expect(quizRes.status).toBe(200);
    expect(quizRes.body.data.score).toBe(3);
    expect(quizRes.body.data.total).toBe(3);
    expect(quizRes.body.data.percentage).toBe(100);

    // Users can post Q&A / Discussion comments, reply, and like
    const commentRes = await request(app)
      .post(`/api/courses/${ee.slug}/lessons/lesson-ohms-notes/comments`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tab: "qa", text: "Why does doubling R halve I?" });
    expect(commentRes.status).toBe(201);
    const commentId = commentRes.body.data.id;

    const replyRes = await request(app)
      .post(`/api/courses/${ee.slug}/comments/${commentId}/reply`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ text: "Because I = V / R when V is constant." });
    expect(replyRes.status).toBe(200);
    expect(replyRes.body.data.replies).toHaveLength(1);

    const likeRes = await request(app)
      .post(`/api/courses/${ee.slug}/comments/${commentId}/like`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(likeRes.status).toBe(200);
    expect(likeRes.body.data.likesCount).toBe(1);
    expect(likeRes.body.data.likedByMe).toBe(true);
  });
});
