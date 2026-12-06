import mongoose from "mongoose";

const replySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    authorName: { type: String, required: true, trim: true, maxlength: 100 },
    authorUsername: { type: String, required: true, trim: true, maxlength: 60 },
    authorAvatar: { type: String, default: null },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const courseCommentSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    lessonId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    authorName: { type: String, required: true, trim: true, maxlength: 100 },
    authorUsername: { type: String, required: true, trim: true, maxlength: 60 },
    authorAvatar: { type: String, default: null },
    tab: {
      type: String,
      enum: ["discussion", "qa"],
      default: "discussion",
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    likes: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
    replies: {
      type: [replySchema],
      default: [],
    },
  },
  { timestamps: true }
);

courseCommentSchema.index({ courseId: 1, lessonId: 1, createdAt: -1 });

export default mongoose.model("CourseComment", courseCommentSchema);
