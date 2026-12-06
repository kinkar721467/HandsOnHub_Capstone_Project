import Tool from "../models/Tool.js";
import { AppError } from "../utils/AppError.js";

const DEFAULT_TOOLS = [
  {
    title: "EC Simulator",
    slug: "ec-simulator",
    description: "Interactive electric circuit visualizer and simulator.",
    category: "Electronics",
    url: "https://hands-on-hub-electronics.vercel.app/",
    launchMode: "embed",
    status: "live",
    icon: "circuit",
    accentColor: "var(--b)",
    tags: ["Circuit", "Electronics", "Visualizer"],
    isFeatured: true,
    order: 1,
  },
  {
    title: "Online Compiler",
    slug: "online-compiler",
    description: "Multi-language online code compiler and runner.",
    category: "Coding",
    url: "",
    launchMode: "internal",
    status: "coming_soon",
    icon: "compiler",
    accentColor: "var(--acc)",
    tags: ["Compiler", "DSA"],
    isFeatured: false,
    order: 2,
  },
];

let seedingPromise = null;

export async function ensureDefaultToolsSeeded() {
  const count = await Tool.countDocuments();
  if (count > 0) return;

  if (!seedingPromise) {
    seedingPromise = (async () => {
      try {
        const recheck = await Tool.countDocuments();
        if (recheck === 0) {
          await Tool.insertMany(DEFAULT_TOOLS, { ordered: false }).catch(() => {});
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
  return base || "tool";
}

async function generateUniqueSlug(title, excludeId = null) {
  const base = slugify(title);
  let candidate = base;
  let suffix = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Tool.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

function toPublicTool(doc) {
  const isLive = doc.status === "live";
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    description: doc.description || "",
    category: doc.category,
    url: isLive ? doc.url || "" : "",
    launchMode: doc.launchMode,
    status: doc.status,
    icon: doc.icon || "circuit",
    accentColor: doc.accentColor || "var(--b)",
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    isFeatured: Boolean(doc.isFeatured),
    order: Number(doc.order || 0),
    usageCount: Number(doc.usageCount || 0),
    updatedAt: doc.updatedAt,
  };
}

function toAdminTool(doc) {
  return {
    ...toPublicTool(doc),
    url: doc.url || "",
    createdAt: doc.createdAt,
  };
}

export async function listPublicTools() {
  await ensureDefaultToolsSeeded();
  const docs = await Tool.find({}).sort({ order: 1, createdAt: -1 }).lean();
  return docs.map(toPublicTool);
}

export async function getPublicToolBySlug(slug) {
  await ensureDefaultToolsSeeded();
  const doc = await Tool.findOne({ slug: String(slug).toLowerCase() }).lean();
  if (!doc) throw new AppError("Tool not found.", 404);
  return toPublicTool(doc);
}

export async function trackToolOpen(slug) {
  const doc = await Tool.findOneAndUpdate(
    { slug: String(slug).toLowerCase(), status: "live" },
    { $inc: { usageCount: 1 } },
    { returnDocument: "after" }
  ).lean();
  if (!doc) throw new AppError("Tool is not available.", 404);
  return { usageCount: doc.usageCount };
}

export async function listAdminTools() {
  await ensureDefaultToolsSeeded();
  const docs = await Tool.find({}).sort({ order: 1, createdAt: -1 }).lean();
  return docs.map(toAdminTool);
}

export async function createAdminTool(data, adminUserId) {
  const slug = await generateUniqueSlug(data.title);
  const doc = await Tool.create({
    ...data,
    slug,
    createdBy: adminUserId || null,
    updatedBy: adminUserId || null,
  });
  return toAdminTool(doc);
}

export async function updateAdminTool(id, data, adminUserId) {
  const existing = await Tool.findById(id);
  if (!existing) throw new AppError("Tool not found.", 404);

  const nextStatus = data.status ?? existing.status;
  const nextLaunchMode = data.launchMode ?? existing.launchMode;
  const nextUrl = data.url !== undefined ? data.url : existing.url;

  if (nextStatus === "live" && nextLaunchMode !== "internal" && !nextUrl) {
    throw new AppError("A valid tool URL is required when status is Live.", 400);
  }

  if (data.title && data.title !== existing.title) {
    existing.slug = await generateUniqueSlug(data.title, existing._id);
  }

  Object.assign(existing, data, { updatedBy: adminUserId || null });
  await existing.save();
  return toAdminTool(existing);
}

export async function updateAdminToolStatus(id, status, adminUserId) {
  const existing = await Tool.findById(id);
  if (!existing) throw new AppError("Tool not found.", 404);

  if (status === "live" && existing.launchMode !== "internal" && !existing.url) {
    throw new AppError("Add a valid tool URL before making this tool Live.", 400);
  }

  existing.status = status;
  existing.updatedBy = adminUserId || null;
  await existing.save();
  return toAdminTool(existing);
}

export async function deleteAdminTool(id) {
  const deleted = await Tool.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError("Tool not found.", 404);
  return { id: String(deleted._id) };
}
