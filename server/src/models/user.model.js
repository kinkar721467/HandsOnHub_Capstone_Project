import mongoose from "mongoose";
import {
  isReservedUsername,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_REGEX,
} from "../utils/username.js";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      lowercase: true,
      trim: true,
      minlength: [USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters`],
      maxlength: [USERNAME_MAX_LENGTH, `Username must be at most ${USERNAME_MAX_LENGTH} characters`],
      match: [
        USERNAME_REGEX,
        "Username may only contain lowercase letters, numbers, and underscores",
      ],
      validate: {
        validator: (value) => !isReservedUsername(value),
        message: "This username is reserved and cannot be used",
      },
    },
    usernameChangesCount: {
      type: Number,
      default: 0,
    },
    usernameLastChangedAt: {
      type: Date,
      default: null,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    verified: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    status: {
      type: String,
      enum: ["Active", "Pending", "Suspended", "Blacklisted"],
      default: "Active",
    },
    moderationReason: {
      type: String,
      default: "",
      maxlength: 300,
    },
    plan: {
      type: String,
      enum: ["Free", "Pro"],
      default: "Free",
    },
    college: {
      type: String,
      default: "—",
    },
    solved: {
      type: Number,
      default: 0,
    },
    avatar: {
      type: String,
      default: null,
    },
    avatarKey: {
      type: String,
      default: null,
    },
    // "local" | "google" | "github"
    provider: {
      type: String,
      enum: ["local", "google", "github"],
      default: "local",
    },
    providerId: {
      type: String,
      default: null,
    },
    // Forgot-password fields
    passwordResetToken: {
      type: String,
      default: null,
    },
    passwordResetExpiry: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index(
  { username: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

const userModel = mongoose.model("users", userSchema);
export default userModel;
