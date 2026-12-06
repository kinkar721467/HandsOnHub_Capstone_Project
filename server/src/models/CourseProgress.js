import mongoose from "mongoose";

const quizScoreSchema = new mongoose.Schema(
  {
    nodeId: { type: String, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const courseProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    completedLessonIds: {
      type: [String],
      default: [],
    },
    quizScores: {
      type: [quizScoreSchema],
      default: [],
    },
    lastNodeId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

courseProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.model("CourseProgress", courseProgressSchema);
