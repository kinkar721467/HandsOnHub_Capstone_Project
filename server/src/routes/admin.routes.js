import { Router } from "express";
import { authenticate, requireRole } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  getUserByIdSchema,
  inviteUserSchema,
  listUsersSchema,
  updateUserSchema,
} from "../schemas/admin.schema.js";
import * as adminController from "../controllers/admin.controller.js";
import * as toolController from "../controllers/tool.controller.js";
import * as courseController from "../controllers/course.controller.js";
import * as jobProfileController from "../controllers/jobProfile.controller.js";
import {
  createToolSchema,
  deleteToolSchema,
  updateToolSchema,
  updateToolStatusSchema,
} from "../schemas/tool.schema.js";
import {
  createCourseSchema,
  deleteCourseSchema,
  updateCourseSchema,
  updateCourseStatusSchema,
  uploadCoursePdfSchema,
} from "../schemas/course.schema.js";
import {
  createAdminJobSchema,
  jobIdParamSchema,
  updateAdminJobSchema,
  updateAdminJobStatusSchema,
} from "../schemas/jobProfile.schema.js";

const adminRouter = Router();

adminRouter.use(authenticate, requireRole("admin"));

adminRouter.get("/overview", adminController.getOverview);
adminRouter.get("/users", validate(listUsersSchema), adminController.listUsers);
adminRouter.get("/users/:id", validate(getUserByIdSchema), adminController.getUserById);
adminRouter.patch("/users/:id", validate(updateUserSchema), adminController.updateUser);
adminRouter.post("/users/invite", validate(inviteUserSchema), adminController.inviteUser);

adminRouter.get("/tools", toolController.listAdminTools);
adminRouter.post("/tools", validate(createToolSchema), toolController.createAdminTool);
adminRouter.patch("/tools/:id", validate(updateToolSchema), toolController.updateAdminTool);
adminRouter.patch(
  "/tools/:id/status",
  validate(updateToolStatusSchema),
  toolController.updateAdminToolStatus
);
adminRouter.delete("/tools/:id", validate(deleteToolSchema), toolController.deleteAdminTool);

adminRouter.get("/courses", courseController.listAdminCourses);
adminRouter.post("/courses", validate(createCourseSchema), courseController.createAdminCourse);
adminRouter.patch("/courses/:id", validate(updateCourseSchema), courseController.updateAdminCourse);
adminRouter.patch(
  "/courses/:id/status",
  validate(updateCourseStatusSchema),
  courseController.updateAdminCourseStatus
);
adminRouter.post(
  "/courses/:id/upload-pdf",
  validate(uploadCoursePdfSchema),
  courseController.uploadCoursePdf
);
adminRouter.delete("/courses/:id", validate(deleteCourseSchema), courseController.deleteAdminCourse);

adminRouter.get("/jobs", jobProfileController.listAdminJobs);
adminRouter.post("/jobs", validate(createAdminJobSchema), jobProfileController.createAdminJob);
adminRouter.patch("/jobs/:id", validate(updateAdminJobSchema), jobProfileController.updateAdminJob);
adminRouter.patch(
  "/jobs/:id/status",
  validate(updateAdminJobStatusSchema),
  jobProfileController.updateAdminJobStatus
);
adminRouter.delete("/jobs/:id", validate(jobIdParamSchema), jobProfileController.deleteAdminJob);

export default adminRouter;
