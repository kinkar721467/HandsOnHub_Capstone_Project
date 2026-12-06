import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { trackToolOpenSchema } from "../schemas/tool.schema.js";
import * as toolController from "../controllers/tool.controller.js";

const toolRouter = Router();

toolRouter.get("/", toolController.listPublicTools);
toolRouter.get("/:slug", validate(trackToolOpenSchema), toolController.getPublicToolBySlug);
toolRouter.post(
  "/:slug/open",
  authenticate,
  validate(trackToolOpenSchema),
  toolController.trackToolOpen
);

export default toolRouter;
