import mongoose from "mongoose";

const toolSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "General",
      maxlength: 60,
    },
    url: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    launchMode: {
      type: String,
      enum: ["embed", "external", "internal"],
      default: "embed",
    },
    status: {
      type: String,
      enum: ["live", "stopped", "coming_soon"],
      default: "live",
    },
    icon: {
      type: String,
      default: "circuit",
      trim: true,
    },
    accentColor: {
      type: String,
      default: "var(--b)",
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

toolSchema.index({ status: 1, order: 1, createdAt: -1 });
toolSchema.index({ category: 1 });

export default mongoose.model("Tool", toolSchema);
