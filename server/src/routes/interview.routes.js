import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { limitAIRequests, validateInterviewId } from "../middlewares/interview.middleware.js";
import * as interviewController from "../controllers/interview.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", limitAIRequests, interviewController.startInterview);
router.get("/", interviewController.listInterviews);
router.get("/:id", validateInterviewId, interviewController.getInterview);
router.post("/:id/answer", validateInterviewId, limitAIRequests, interviewController.submitAnswer);
router.post("/:id/finish", validateInterviewId, interviewController.finishInterview);

export default router;
