import Course from "../models/Course.js";
import CourseAsset from "../models/CourseAsset.js";
import CourseProgress from "../models/CourseProgress.js";
import CourseComment from "../models/CourseComment.js";
import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";
import { AppError } from "../utils/AppError.js";

const DEFAULT_COURSES = [
  {
    title: "Electrical Engineering",
    slug: "electrical-engineering",
    subtitle: "Circuit theory, electronics simulation, and hands-on ECE fundamentals",
    description:
      "Master core Electrical & Electronics Engineering concepts with structured topics, visual circuit simulations, notes, PDFs, and practice quizzes.",
    category: "Electrical Engineering",
    status: "Published",
    gradient: ["#4f46e5", "#0ea5e9"],
    icon: "bolt",
    order: 1,
    nodes: [
      {
        id: "topic-basic-circuits",
        type: "folder",
        title: "Basic Circuit Theory",
        description: "Core laws, passive components, and DC circuit analysis.",
        quiz: {
          title: "Basic Circuit Theory — Practice Quiz",
          questions: [
            {
              id: "q-ohm-1",
              question: "According to Ohm's Law, what is the current through a 10 Ω resistor with 20 V across it?",
              options: ["0.5 A", "2 A", "10 A", "200 A"],
              correctIndex: 1,
              explanation: "I = V / R = 20 V / 10 Ω = 2 A.",
            },
            {
              id: "q-kcl-2",
              question: "Kirchhoff's Current Law (KCL) is based on the conservation of:",
              options: ["Energy", "Charge", "Momentum", "Resistance"],
              correctIndex: 1,
              explanation: "KCL states that the algebraic sum of currents entering a node is zero (conservation of charge).",
            },
            {
              id: "q-series-3",
              question: "Two 6 Ω resistors connected in parallel have an equivalent resistance of:",
              options: ["12 Ω", "6 Ω", "3 Ω", "1.5 Ω"],
              correctIndex: 2,
              explanation: "For equal parallel resistors, R_eq = R / 2 = 6 / 2 = 3 Ω.",
            },
          ],
        },
        children: [
          {
            id: "sub-ohms-law",
            type: "folder",
            title: "Ohm's Law & KVL / KCL",
            description: "Voltage, current, resistance, and node/mesh equations.",
            quiz: null,
            children: [
              {
                id: "lesson-ohms-notes",
                type: "lesson",
                title: "Fundamentals of Voltage, Current & Resistance",
                description: "Core definitions and Ohm's Law formulas for DC circuits.",
                contentType: "text",
                textContent:
                  "### Ohm's Law\n\nOhm's Law states that the current flowing through a conductor between two points is directly proportional to the voltage across the two points:\n\n**V = I × R**\n\n- **V (Voltage):** Measured in Volts (V)\n- **I (Current):** Measured in Amperes (A)\n- **R (Resistance):** Measured in Ohms (Ω)\n\n### Kirchhoff's Laws\n1. **KCL (Current Law):** Sum of currents entering a node equals sum of currents leaving.\n2. **KVL (Voltage Law):** Algebraic sum of all voltages around any closed loop is zero.\n\nUse the **EC Simulator Lab** next to build and test these circuits interactively.",
                durationMinutes: 10,
              },
              {
                id: "lesson-ec-simulator",
                type: "lesson",
                title: "EC Simulator — Interactive Circuit Lab",
                description: "Build, test, and visualize DC/AC circuits live using the EC Simulator.",
                contentType: "tool",
                toolUrl: "https://hands-on-hub-electronics.vercel.app/",
                toolTitle: "EC Simulator",
                durationMinutes: 20,
              },
            ],
          },
        ],
      },
    ],
  },
];

let seedingPromise = null;

export async function ensureDefaultCoursesSeeded() {
  const count = await Course.countDocuments();
  if (count > 0) return;

  if (!seedingPromise) {
    seedingPromise = (async () => {
      try {
        const recheck = await Course.countDocuments();
        if (recheck === 0) {
          await Course.insertMany(DEFAULT_COURSES, { ordered: false }).catch(() => {});
        }
      } finally {
        seedingPromise = null;
      }
    })();
  }
  await seedingPromise;
}

function slugify(text) {
  const base = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "course";
}

async function generateUniqueSlug(title, excludeId = null) {
  const base = slugify(title);
  let candidate = base;
  let suffix = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Course.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

function countTreeStats(nodes = []) {
  let lessons = 0;
  let folders = 0;
  let quizzes = 0;
  let totalMinutes = 0;

  function walk(list) {
    for (const node of list || []) {
      if (node.type === "folder") {
        folders += 1;
        if (node.quiz && Array.isArray(node.quiz.questions) && node.quiz.questions.length > 0) {
          quizzes += 1;
        }
        walk(node.children || []);
      } else if (node.type === "lesson") {
        lessons += 1;
        totalMinutes += Number(node.durationMinutes || 0);
      }
    }
  }

  walk(nodes);
  return { lessons, folders, quizzes, totalMinutes };
}

function findFolderById(nodes = [], targetId) {
  for (const node of nodes || []) {
    if (node.type === "folder") {
      if (node.id === targetId) return node;
      const found = findFolderById(node.children || [], targetId);
      if (found) return found;
    }
  }
  return null;
}

function serializeCourse(doc, progress = null) {
  const stats = countTreeStats(doc.nodes);
  const completedCount = progress?.completedLessonIds?.length || 0;
  const progressPct =
    stats.lessons > 0 ? Math.min(100, Math.round((completedCount / stats.lessons) * 100)) : 0;

  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    subtitle: doc.subtitle || "",
    description: doc.description || "",
    category: doc.category,
    status: doc.status,
    gradient: Array.isArray(doc.gradient) && doc.gradient.length === 2 ? doc.gradient : ["#4f46e5", "#0ea5e9"],
    icon: doc.icon || "bolt",
    order: Number(doc.order || 0),
    nodes: Array.isArray(doc.nodes) ? doc.nodes : [],
    stats,
    progress: progress
      ? {
          completedLessonIds: progress.completedLessonIds || [],
          quizScores: progress.quizScores || [],
          lastNodeId: progress.lastNodeId || "",
          percentage: progressPct,
        }
      : {
          completedLessonIds: [],
          quizScores: [],
          lastNodeId: "",
          percentage: 0,
        },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function listPublicCourses(userId = null) {
  await ensureDefaultCoursesSeeded();
  const docs = await Course.find({ status: "Published" })
    .sort({ order: 1, createdAt: -1 })
    .lean();

  let progressMap = new Map();
  if (userId && docs.length > 0) {
    const progresses = await CourseProgress.find({
      userId,
      courseId: { $in: docs.map((d) => d._id) },
    }).lean();
    progressMap = new Map(progresses.map((p) => [String(p.courseId), p]));
  }

  return docs.map((d) => serializeCourse(d, progressMap.get(String(d._id))));
}

export async function getPublicCourseBySlug(slug, userId = null) {
  await ensureDefaultCoursesSeeded();
  const doc = await Course.findOne({
    slug: String(slug).toLowerCase(),
    status: "Published",
  }).lean();
  if (!doc) throw new AppError("Course not found.", 404);

  const progress = userId
    ? await CourseProgress.findOne({ userId, courseId: doc._id }).lean()
    : null;

  return serializeCourse(doc, progress);
}

export async function markLessonComplete(userId, slug, nodeId, completed = true) {
  const course = await Course.findOne({
    slug: String(slug).toLowerCase(),
    status: "Published",
  }).lean();
  if (!course) throw new AppError("Course not found.", 404);

  const update = completed
    ? { $addToSet: { completedLessonIds: nodeId }, $set: { lastNodeId: nodeId } }
    : { $pull: { completedLessonIds: nodeId }, $set: { lastNodeId: nodeId } };

  const progress = await CourseProgress.findOneAndUpdate(
    { userId, courseId: course._id },
    update,
    { upsert: true, returnDocument: "after" }
  ).lean();

  return serializeCourse(course, progress).progress;
}

export async function submitTopicQuiz(userId, slug, nodeId, answers = []) {
  const course = await Course.findOne({
    slug: String(slug).toLowerCase(),
    status: "Published",
  }).lean();
  if (!course) throw new AppError("Course not found.", 404);

  const folder = findFolderById(course.nodes, nodeId);
  if (!folder || !folder.quiz || !Array.isArray(folder.quiz.questions) || folder.quiz.questions.length === 0) {
    throw new AppError("Quiz not found for this topic.", 404);
  }

  const questions = folder.quiz.questions;
  let score = 0;
  const results = questions.map((q, idx) => {
    const selected = Number(answers[idx] ?? -1);
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation || "",
    };
  });

  const existing = await CourseProgress.findOne({ userId, courseId: course._id });
  const quizEntry = {
    nodeId,
    score,
    total: questions.length,
    completedAt: new Date(),
  };

  if (!existing) {
    await CourseProgress.create({
      userId,
      courseId: course._id,
      quizScores: [quizEntry],
      lastNodeId: nodeId,
    });
  } else {
    const filtered = (existing.quizScores || []).filter((q) => q.nodeId !== nodeId);
    filtered.push(quizEntry);
    existing.quizScores = filtered;
    existing.lastNodeId = nodeId;
    await existing.save();
  }

  return {
    nodeId,
    score,
    total: questions.length,
    percentage: Math.round((score / questions.length) * 100),
    results,
  };
}

export async function listAdminCourses() {
  await ensureDefaultCoursesSeeded();
  const docs = await Course.find({}).sort({ order: 1, createdAt: -1 }).lean();
  return docs.map((d) => serializeCourse(d));
}

export async function createAdminCourse(data, adminUserId) {
  const slug = await generateUniqueSlug(data.title);
  const doc = await Course.create({
    ...data,
    slug,
    createdBy: adminUserId || null,
    updatedBy: adminUserId || null,
  });
  return serializeCourse(doc);
}

export async function updateAdminCourse(id, data, adminUserId) {
  const existing = await Course.findById(id);
  if (!existing) throw new AppError("Course not found.", 404);

  if (data.title && data.title !== existing.title) {
    existing.slug = await generateUniqueSlug(data.title, existing._id);
  }

  Object.assign(existing, data, { updatedBy: adminUserId || null });
  await existing.save();
  return serializeCourse(existing);
}

export async function updateAdminCourseStatus(id, status, adminUserId) {
  const existing = await Course.findById(id);
  if (!existing) throw new AppError("Course not found.", 404);
  existing.status = status;
  existing.updatedBy = adminUserId || null;
  await existing.save();
  return serializeCourse(existing);
}

export async function deleteAdminCourse(id) {
  const deleted = await Course.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError("Course not found.", 404);
  await Promise.all([
    CourseAsset.deleteMany({ courseId: deleted._id }),
    CourseProgress.deleteMany({ courseId: deleted._id }),
  ]);
  return { id: String(deleted._id) };
}

export async function uploadCoursePdf(courseId, { fileName, dataUrl }, adminUserId) {
  const course = await Course.exists({ _id: courseId });
  if (!course) throw new AppError("Course not found.", 404);

  const match = String(dataUrl || "").match(/^data:application\/pdf(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new AppError("Please upload a valid PDF file.", 400);
  }

  const buffer = Buffer.from(match[1], "base64");
  const maxBytes = 6 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    throw new AppError("PDF file size must be between 1 byte and 6 MB.", 400);
  }

  const asset = await CourseAsset.create({
    courseId,
    fileName: fileName.slice(0, 200),
    mimeType: "application/pdf",
    size: buffer.length,
    data: buffer,
    uploadedBy: adminUserId || null,
  });

  return {
    assetId: String(asset._id),
    url: `/api/courses/assets/${asset._id}`,
    fileName: asset.fileName,
    size: asset.size,
  };
}

export async function getCourseAsset(assetId) {
  const asset = await CourseAsset.findById(assetId).select("+data").lean();
  if (!asset || !asset.data) {
    throw new AppError("PDF asset not found.", 404);
  }
  return asset;
}

function serializeComment(doc, currentUserId = null) {
  const likes = Array.isArray(doc.likes) ? doc.likes.map(String) : [];
  return {
    id: String(doc._id),
    lessonId: doc.lessonId,
    tab: doc.tab || "discussion",
    authorName: doc.authorName,
    authorUsername: doc.authorUsername,
    authorAvatar: doc.authorAvatar || null,
    text: doc.text,
    likesCount: likes.length,
    likedByMe: Boolean(currentUserId && likes.includes(String(currentUserId))),
    replies: (doc.replies || []).map((r) => ({
      id: String(r._id),
      authorName: r.authorName,
      authorUsername: r.authorUsername,
      authorAvatar: r.authorAvatar || null,
      text: r.text,
      createdAt: r.createdAt,
    })),
    createdAt: doc.createdAt,
  };
}

async function resolveCommentAuthor(userId) {
  const [user, profile] = await Promise.all([
    userModel.findById(userId).select("username avatar").lean(),
    profileModel.findOne({ userId }).select("basic.fullName").lean(),
  ]);
  if (!user) throw new AppError("User not found.", 404);
  return {
    authorName: profile?.basic?.fullName?.trim() || user.username,
    authorUsername: user.username,
    authorAvatar: user.avatar || null,
  };
}

export async function listLessonComments(slug, lessonId, currentUserId = null) {
  const course = await Course.findOne({ slug: String(slug).toLowerCase(), status: "Published" })
    .select("_id")
    .lean();
  if (!course) throw new AppError("Course not found.", 404);

  const docs = await CourseComment.find({ courseId: course._id, lessonId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return docs.map((d) => serializeComment(d, currentUserId));
}

export async function createLessonComment(userId, slug, lessonId, { tab = "discussion", text }) {
  const course = await Course.findOne({ slug: String(slug).toLowerCase(), status: "Published" })
    .select("_id")
    .lean();
  if (!course) throw new AppError("Course not found.", 404);

  const author = await resolveCommentAuthor(userId);
  const doc = await CourseComment.create({
    courseId: course._id,
    lessonId,
    userId,
    ...author,
    tab,
    text,
  });

  return serializeComment(doc.toObject(), userId);
}

export async function replyToLessonComment(userId, slug, commentId, text) {
  const course = await Course.findOne({ slug: String(slug).toLowerCase(), status: "Published" })
    .select("_id")
    .lean();
  if (!course) throw new AppError("Course not found.", 404);

  const author = await resolveCommentAuthor(userId);
  const updated = await CourseComment.findOneAndUpdate(
    { _id: commentId, courseId: course._id },
    {
      $push: {
        replies: {
          userId,
          ...author,
          text,
          createdAt: new Date(),
        },
      },
    },
    { returnDocument: "after" }
  ).lean();

  if (!updated) throw new AppError("Comment not found.", 404);
  return serializeComment(updated, userId);
}

export async function toggleLikeLessonComment(userId, slug, commentId) {
  const course = await Course.findOne({ slug: String(slug).toLowerCase(), status: "Published" })
    .select("_id")
    .lean();
  if (!course) throw new AppError("Course not found.", 404);

  const existing = await CourseComment.findOne({ _id: commentId, courseId: course._id });
  if (!existing) throw new AppError("Comment not found.", 404);

  const uid = String(userId);
  const already = existing.likes.some((id) => String(id) === uid);
  if (already) {
    existing.likes = existing.likes.filter((id) => String(id) !== uid);
  } else {
    existing.likes.push(userId);
  }
  await existing.save();
  return serializeComment(existing.toObject(), userId);
}
