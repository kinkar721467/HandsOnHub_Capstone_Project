import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  changePasswordSchema,
  revokeSessionParamSchema,
  updateSettingsSchema,
} from "../schemas/settings.schema.js";
import * as settingsController from "../controllers/settings.controller.js";

const settingsRouter = Router();

settingsRouter.use(authenticate);

settingsRouter.get("/", settingsController.getMySettings);
settingsRouter.patch("/", validate(updateSettingsSchema), settingsController.updateMySettings);
settingsRouter.post(
  "/change-password",
  validate(changePasswordSchema),
  settingsController.changeMyPassword
);
settingsRouter.post("/sessions/revoke-others", settingsController.revokeOtherSessions);
settingsRouter.delete(
  "/sessions/:sessionId",
  validate(revokeSessionParamSchema),
  settingsController.revokeSession
);

export default settingsRouter;
