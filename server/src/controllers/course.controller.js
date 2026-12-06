import jwt from "jsonwebtoken";
import config from "../config/config.js";
import * as courseService from "../services/course.service.js";

function extractOptionalUserId(req) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) return null;
    const decoded = jwt.verify(token, config.JWT_SECRET);
    return decoded?.id || null;
  } catch {
    return null;
  }
}

export async function listPublicCourses(req, res, next) {
  try {
    const userId = extractOptionalUserId(req);
    const courses = await courseService.listPublicCourses(userId);
    res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
}

export async function getPublicCourseBySlug(req, res, next) {
  try {
    const userId = extractOptionalUserId(req);
    const course = await courseService.getPublicCourseBySlug(req.params.slug, userId);
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
}

export async function markLessonComplete(req, res, next) {
  try {
    const progress = await courseService.markLessonComplete(
      req.user.id,
      req.params.slug,
      req.params.nodeId,
      req.body.completed
    );
    res.json({ success: true, data: progress });
  } catch (err) {
    next(err);
  }
}

export async function submitTopicQuiz(req, res, next) {
  try {
    const result = await courseService.submitTopicQuiz(
      req.user.id,
      req.params.slug,
      req.params.nodeId,
      req.body.answers
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function streamCourseAsset(req, res, next) {
  try {
    const asset = await courseService.getCourseAsset(req.params.assetId);
    const safeName = String(asset.fileName || "document.pdf").replace(/["\\]/g, "");
    res.setHeader("Content-Type", asset.mimeType || "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(asset.data);
  } catch (err) {
    return next(err);
  }
}

export async function listAdminCourses(_req, res, next) {
  try {
    const courses = await courseService.listAdminCourses();
    res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
}

export async function createAdminCourse(req, res, next) {
  try {
    const course = await courseService.createAdminCourse(req.body, req.user?.id);
    res.status(201).json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminCourse(req, res, next) {
  try {
    const course = await courseService.updateAdminCourse(req.params.id, req.body, req.user?.id);
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminCourseStatus(req, res, next) {
  try {
    const course = await courseService.updateAdminCourseStatus(
      req.params.id,
      req.body.status,
      req.user?.id
    );
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminCourse(req, res, next) {
  try {
    const result = await courseService.deleteAdminCourse(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function uploadCoursePdf(req, res, next) {
  try {
    const result = await courseService.uploadCoursePdf(req.params.id, req.body, req.user?.id);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function listLessonComments(req, res, next) {
  try {
    const userId = extractOptionalUserId(req);
    const comments = await courseService.listLessonComments(
      req.params.slug,
      req.params.nodeId,
      userId
    );
    res.json({ success: true, data: comments });
  } catch (err) {
    next(err);
  }
}

export async function createLessonComment(req, res, next) {
  try {
    const comment = await courseService.createLessonComment(
      req.user.id,
      req.params.slug,
      req.params.nodeId,
      req.body
    );
    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    next(err);
  }
}

export async function replyToLessonComment(req, res, next) {
  try {
    const comment = await courseService.replyToLessonComment(
      req.user.id,
      req.params.slug,
      req.params.commentId,
      req.body.text
    );
    res.json({ success: true, data: comment });
  } catch (err) {
    next(err);
  }
}

export async function toggleLikeLessonComment(req, res, next) {
  try {
    const comment = await courseService.toggleLikeLessonComment(
      req.user.id,
      req.params.slug,
      req.params.commentId
    );
    res.json({ success: true, data: comment });
  } catch (err) {
    next(err);
  }
}
