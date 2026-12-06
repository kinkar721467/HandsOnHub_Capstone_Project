import mongoose from "mongoose";

const speechSchema = new mongoose.Schema({
  durationSeconds: Number,
  wordCount: Number,
  wordsPerMinute: Number,
}, { _id: false });

const turnSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, default: "" },
  score: { type: Number, min: 0, max: 100 },
  feedback: String,
  improvement: String,
  speech: { type: speechSchema, default: undefined },
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true, index: true },
  type: { type: String, enum: ["technical", "system", "hr", "mock"], required: true },
  mode: { type: String, enum: ["text", "voice", "video"], default: "text" },
  company: { type: String, default: "", maxlength: 100 },
  difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
  turns: [turnSchema],
  status: { type: String, enum: ["active", "completed"], default: "active" },
  score: { type: Number, default: null },
  endedAt: Date,
}, { timestamps: true });
interviewSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model("interviews", interviewSchema);
