import crypto from "crypto";
import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";

/**
 * GET /api/admin/overview
 */
export async function getOverview(_req, res) {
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
    console.error("[admin.getOverview]", err);
    return res.status(500).json({ message: "Failed to load admin overview." });
  }
}

/**
 * GET /api/admin/users
 */
export async function listUsers(req, res) {
  try {
    const { status = "All", q = "" } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (q.trim()) {
      const regex = new RegExp(q.trim(), "i");
      filter.$or = [{ username: regex }, { email: regex }, { college: regex }];
    }

    const users = await userModel
      .find(filter)
      .sort({ createdAt: -1 })
      .select("username email college solved plan status role verified createdAt");

    return res.status(200).json({ users });
  } catch (err) {
    console.error("[admin.listUsers]", err);
    return res.status(500).json({ message: "Failed to load users." });
  }
}

/**
 * PATCH /api/admin/users/:id
 */
export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { status, plan, role } = req.body;

    const updates = {};
    if (status && ["Active", "Pending", "Suspended"].includes(status)) {
      updates.status = status;
    }
    if (plan && ["Free", "Pro"].includes(plan)) {
      updates.plan = plan;
    }
    if (role && ["user", "admin"].includes(role)) {
      updates.role = role;
    }

    const user = await userModel
      .findByIdAndUpdate(id, updates, { new: true })
      .select("username email college solved plan status role verified createdAt");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (updates.status === "Suspended") {
      await sessionModel.updateMany(
        { user: user._id, revoked: false },
        { revoked: true }
      );
    }

    return res.status(200).json({ user });
  } catch (err) {
    console.error("[admin.updateUser]", err);
    return res.status(500).json({ message: "Failed to update user." });
  }
}

/**
 * POST /api/admin/users/invite
 */
export async function inviteUser(req, res) {
  try {
    const { username, email, college } = req.body;
    if (!username || !email) {
      return res.status(400).json({ message: "Name and email are required." });
    }

    const exists = await userModel.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res
        .status(409)
        .json({ message: "A user with this email already exists." });
    }

    const user = await userModel.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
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
    console.error("[admin.inviteUser]", err);
    return res.status(500).json({ message: "Failed to invite user." });
  }
}
