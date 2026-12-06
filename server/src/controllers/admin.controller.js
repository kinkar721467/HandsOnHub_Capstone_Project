import crypto from "crypto";
import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import * as adminService from "../services/admin.service.js";

/**
 * GET /api/admin/overview
 */
export async function getOverview(_req, res, next) {
  try {
    const [totalUsers, activeUsers, pendingUsers, suspendedUsers] =
      await Promise.all([
        userModel.countDocuments(),
        userModel.countDocuments({ status: "Active" }),
        userModel.countDocuments({ status: "Pending" }),
        userModel.countDocuments({ status: "Suspended" }),
      ]);

    const recentUsers = await userModel
      .find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("username email college solved plan status role createdAt");

    return res.status(200).json({
      stats: {
        totalUsers,
        activeUsers,
        pendingUsers,
        suspendedUsers,
      },
      recentUsers,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/users
 */
export async function listUsers(req, res, next) {
  try {
    const result = await adminService.listAdminStudents(req.query);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/users/:id
 */
export async function getUserById(req, res, next) {
  try {
    const detail = await adminService.getAdminStudentDetail(req.params.id);
    return res.status(200).json({ success: true, data: detail });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/users/:id
 */
export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { status, moderationReason, plan, role } = req.body;

    const updates = {};
    if (status && ["Active", "Pending", "Suspended", "Blacklisted"].includes(status)) {
      updates.status = status;
      if (status === "Active") {
        updates.moderationReason = "";
      }
    }
    if (moderationReason !== undefined) {
      updates.moderationReason = moderationReason;
    }
    if (plan && ["Free", "Pro"].includes(plan)) {
      updates.plan = plan;
    }
    if (role && ["user", "admin"].includes(role)) {
      updates.role = role;
    }

    const user = await userModel
      .findByIdAndUpdate(id, updates, { returnDocument: "after" })
      .select("username email college solved plan status moderationReason role verified createdAt");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (updates.status === "Suspended" || updates.status === "Blacklisted") {
      await sessionModel.updateMany(
        { user: user._id, revoked: false },
        { revoked: true }
      );
    }

    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/admin/users/invite
 */
export async function inviteUser(req, res, next) {
  try {
    const { username, email, college } = req.body;
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    const exists = await userModel
      .findOne({
        $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
      })
      .collation({ locale: "en", strength: 2 });

    if (exists) {
      if (exists.email === normalizedEmail) {
        return res
          .status(409)
          .json({ message: "A user with this email already exists." });
      }
      return res
        .status(409)
        .json({ message: "This username is already taken." });
    }

    const user = await userModel.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: crypto.randomBytes(24).toString("hex"),
      college: college?.trim() || "—",
      status: "Pending",
      plan: "Free",
      verified: false,
      provider: "local",
    });

    return res.status(201).json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        college: user.college,
        solved: user.solved,
        plan: user.plan,
        status: user.status,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}
