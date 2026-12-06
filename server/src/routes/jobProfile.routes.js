import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  checkJobMatchSchema,
  jobIdParamSchema,
  toggleLearnedSkillSchema,
} from "../schemas/jobProfile.schema.js";
import * as jobProfileController from "../controllers/jobProfile.controller.js";

const jobProfileRouter = Router();

jobProfileRouter.use(authenticate);

jobProfileRouter.get("/", jobProfileController.listUserJobs);
jobProfileRouter.post(
  "/:id/check-match",
  validate(checkJobMatchSchema),
  jobProfileController.checkJobMatch
);
jobProfileRouter.post(
  "/:id/apply",
  validate(jobIdParamSchema),
  jobProfileController.applyToJob
);
jobProfileRouter.post(
  "/:id/save",
  validate(jobIdParamSchema),
  jobProfileController.toggleSaveJob
);
jobProfileRouter.post(
  "/skills/toggle",
  validate(toggleLearnedSkillSchema),
  jobProfileController.toggleLearnedSkill
);

export default jobProfileRouter;
