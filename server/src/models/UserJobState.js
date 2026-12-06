import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobProfile",
      required: true,
    },
    status: {
      type: String,
      enum: ["Applied", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    appliedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userJobStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    savedJobIds: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
    applications: {
      type: [applicationSchema],
      default: [],
    },
    learnedSkills: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const UserJobState = mongoose.model("UserJobState", userJobStateSchema);
export default UserJobState;
