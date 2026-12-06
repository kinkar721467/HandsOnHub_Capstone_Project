import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { PROFILE_SECTIONS } from "../config/profileSections.js";
import {
  avatarUploadSchema,
  parseCvSchema,
  updateUsernameSchema,
  uploadCvFileSchema,
  upsertProfileSchema,
} from "../schemas/profile.schema.js";
import {
  deleteCvFileController,
  getAvatarController,
  getCvFileController,
  getProfileController,
  getProfileStrengthController,
  getSectionController,
  getShareLinkController,
  parseCvController,
  updateSectionController,
  updateUsernameController,
  uploadAvatarController,
  uploadCvFileController,
  upsertProfileController,
} from "../controllers/profile.controller.js";

const profileRouter = Router();
const cvParseLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 20 });
const usernameChangeLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many username change attempts. Please try again later.",
});
const sectionWriteLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 60,
  message: "Too many profile update requests. Please wait a moment and try again.",
});

profileRouter.get("/avatar/:userId", getAvatarController);

profileRouter.use(authenticate);

profileRouter.get("/", getProfileController);
profileRouter.put("/", sectionWriteLimiter, validate(upsertProfileSchema), upsertProfileController);
profileRouter.get("/strength", getProfileStrengthController);
profileRouter.get("/share-link", getShareLinkController);
profileRouter.patch(
  "/username",
  usernameChangeLimiter,
  validate(updateUsernameSchema),
  updateUsernameController
);
profileRouter.put(
  "/avatar",
  sectionWriteLimiter,
  validate(avatarUploadSchema),
  uploadAvatarController
);

for (const [section, cfg] of Object.entries(PROFILE_SECTIONS)) {
  profileRouter.get(`/${section}`, getSectionController(section));
  profileRouter.put(
    `/${section}`,
    sectionWriteLimiter,
    validate(cfg.schema),
    updateSectionController(section)
  );
}

profileRouter.post("/parse-cv", cvParseLimiter, validate(parseCvSchema), parseCvController);
profileRouter.post("/cv", sectionWriteLimiter, validate(uploadCvFileSchema), uploadCvFileController);
profileRouter.get("/cv", getCvFileController);
profileRouter.delete("/cv", deleteCvFileController);

export default profileRouter;
