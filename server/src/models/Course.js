import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "Electrical Engineering",
      maxlength: 80,
    },
    status: {
      type: String,
      enum: ["Published", "Draft"],
      default: "Draft",
    },
    gradient: {
      type: [String],
      default: ["#4f46e5", "#0ea5e9"],
    },
    icon: {
      type: String,
      default: "bolt",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    // Recursive curriculum tree: folder (topic/subtopic + optional quiz) & lesson nodes
    nodes: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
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

courseSchema.index({ status: 1, order: 1, createdAt: -1 });
courseSchema.index({ category: 1 });

export default mongoose.model("Course", courseSchema);
