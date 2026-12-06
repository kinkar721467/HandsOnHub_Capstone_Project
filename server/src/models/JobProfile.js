import mongoose from "mongoose";

const customPlanSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true, trim: true, maxlength: 80 },
    title: { type: String, default: "", trim: true, maxlength: 140 },
    steps: { type: [String], default: [] },
  },
  { _id: false }
);

const jobProfileSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 140 },
    co: { type: String, required: true, trim: true, maxlength: 120 },
    l: { type: String, default: "JB", trim: true, maxlength: 4 },
    c: { type: String, default: "#7c3aed", trim: true, maxlength: 20 },
    loc: { type: String, default: "Bengaluru", trim: true, maxlength: 100 },
    mode: {
      type: String,
      enum: ["Remote", "Hybrid", "On-site"],
      default: "Hybrid",
    },
    type: {
      type: String,
      enum: ["Full-time", "Internship", "Contract"],
      default: "Full-time",
    },
    lpa: { type: String, default: "12–24", trim: true, maxlength: 40 },
    hi: { type: Number, default: 24, min: 0, max: 500 },
    exp: { type: String, default: "0–2 yrs", trim: true, maxlength: 40 },
    desc: { type: String, default: "", trim: true, maxlength: 2000 },
    resp: { type: [String], default: [] },
    req: { type: [String], default: [] },
    nice: { type: [String], default: [] },
    customPlans: { type: [customPlanSchema], default: [] },
    status: {
      type: String,
      enum: ["Published", "Draft"],
      default: "Published",
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

const JobProfile = mongoose.model("JobProfile", jobProfileSchema);
export default JobProfile;
