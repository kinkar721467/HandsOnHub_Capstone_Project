import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  assetParamSchema,
  completeLessonSchema,
  createCommentSchema,
  likeCommentSchema,
  listCommentsSchema,
  replyCommentSchema,
  slugParamSchema,
  submitQuizSchema,
} from "../schemas/course.schema.js";
import * as courseController from "../controllers/course.controller.js";

const courseRouter = Router();

courseRouter.get("/", courseController.listPublicCourses);
courseRouter.get("/assets/:assetId", validate(assetParamSchema), courseController.streamCourseAsset);
courseRouter.get("/:slug", validate(slugParamSchema), courseController.getPublicCourseBySlug);
courseRouter.post(
  "/:slug/lessons/:nodeId/complete",
  authenticate,
  validate(completeLessonSchema),
  courseController.markLessonComplete
);
courseRouter.post(
  "/:slug/quiz/:nodeId/submit",
  authenticate,
  validate(submitQuizSchema),
  courseController.submitTopicQuiz
);
courseRouter.get(
  "/:slug/lessons/:nodeId/comments",
  validate(listCommentsSchema),
  courseController.listLessonComments
);
courseRouter.post(
  "/:slug/lessons/:nodeId/comments",
  authenticate,
  validate(createCommentSchema),
  courseController.createLessonComment
);
courseRouter.post(
  "/:slug/comments/:commentId/reply",
  authenticate,
  validate(replyCommentSchema),
  courseController.replyToLessonComment
);
courseRouter.post(
  "/:slug/comments/:commentId/like",
  authenticate,
  validate(likeCommentSchema),
  courseController.toggleLikeLessonComment
);

export default courseRouter;
