import { Router } from "express";
import { authenticate, requireRole } from "../middlewares/auth.middleware.js";
import * as adminController from "../controllers/admin.controller.js";

const adminRouter = Router();

adminRouter.use(authenticate, requireRole("admin"));

adminRouter.get("/overview", adminController.getOverview);
adminRouter.get("/users", adminController.listUsers);
adminRouter.patch("/users/:id", adminController.updateUser);
adminRouter.post("/users/invite", adminController.inviteUser);

export default adminRouter;
