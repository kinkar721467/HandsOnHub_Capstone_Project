import mongoose from "mongoose";
import { PROFILE_ENUMS } from "../schemas/profile.schema.js";

const educationItemSchema = new mongoose.Schema(
  {
    level:  { type: String, enum: ["", ...PROFILE_ENUMS.level], default: "" },
    inst:   { type: String, default: "", maxlength: 150, trim: true },
    degree: { type: String, enum: ["", ...PROFILE_ENUMS.degree], default: "" },
    branch: { type: String, enum: ["", ...PROFILE_ENUMS.branch], default: "" },
    scType: { type: String, enum: ["", ...PROFILE_ENUMS.scType], default: "" },
    score:  { type: String, default: "", maxlength: 20, trim: true },
    start:  { type: String, default: "", maxlength: 4, trim: true },
    end:    { type: String, default: "", maxlength: 4, trim: true },
    status: { type: String, enum: ["", ...PROFILE_ENUMS.status], default: "" },
  },
  { _id: false }
);

const certificationItemSchema = new mongoose.Schema(
  {
    name:   { type: String, default: "", maxlength: 150, trim: true },
    issuer: { type: String, default: "", maxlength: 120, trim: true },
    start:  { type: String, default: "", maxlength: 7, trim: true },
    end:    { type: String, default: "", maxlength: 7, trim: true },
    link:   { type: String, default: "", maxlength: 500, trim: true },
  },
  { _id: false }
);

const workItemSchema = new mongoose.Schema(
  {
    company: { type: String, default: "", maxlength: 120, trim: true },
    title:   { type: String, default: "", maxlength: 120, trim: true },
    type:    { type: String, enum: ["", ...PROFILE_ENUMS.empType], default: "" },
    loc:     { type: String, default: "", maxlength: 120, trim: true },
    start:   { type: String, default: "", maxlength: 7, trim: true },
    end:     { type: String, default: "", maxlength: 7, trim: true },
    now:     { type: Boolean, default: false },
    desc:    { type: String, default: "", maxlength: 2000, trim: true },
    tech:    { type: String, default: "", maxlength: 500, trim: true },
  },
  { _id: false }
);

const trainingItemSchema = new mongoose.Schema(
  {
    org:   { type: String, default: "", maxlength: 150, trim: true },
    role:  { type: String, default: "", maxlength: 120, trim: true },
    start: { type: String, default: "", maxlength: 7, trim: true },
    end:   { type: String, default: "", maxlength: 7, trim: true },
    desc:  { type: String, default: "", maxlength: 2000, trim: true },
  },
  { _id: false }
);

const projectItemSchema = new mongoose.Schema(
  {
    title: { type: String, default: "", maxlength: 150, trim: true },
    start: { type: String, default: "", maxlength: 7, trim: true },
    end:   { type: String, default: "", maxlength: 7, trim: true },
    desc:  { type: String, default: "", maxlength: 2000, trim: true },
    tech:  { type: String, default: "", maxlength: 500, trim: true },
    link:  { type: String, default: "", maxlength: 500, trim: true },
  },
  { _id: false }
);

const achievementItemSchema = new mongoose.Schema(
  {
    title: { type: String, default: "", maxlength: 200, trim: true },
    date:  { type: String, default: "", maxlength: 7, trim: true },
    link:  { type: String, default: "", maxlength: 500, trim: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      unique: true,
      index: true,
    },
    schemaVersion: {
      type: Number,
      default: 2,
    },
    type: {
      type: String,
      enum: PROFILE_ENUMS.type,
      default: "Student",
    },
    basic: {
      fullName: { type: String, default: "", maxlength: 120, trim: true },
      nick:     { type: String, default: "", maxlength: 60, trim: true },
      phone:    { type: String, default: "", maxlength: 30, trim: true },
      gender:   { type: String, enum: ["", ...PROFILE_ENUMS.gender], default: "" },
      dob:      { type: String, default: "", maxlength: 10, trim: true },
      country:  { type: String, enum: ["", ...PROFILE_ENUMS.country], default: "" },
      state:    { type: String, default: "", maxlength: 80, trim: true },
      city:     { type: String, default: "", maxlength: 80, trim: true },
      title:    { type: String, default: "", maxlength: 120, trim: true },
      company:  { type: String, default: "", maxlength: 120, trim: true },
      exp:      { type: String, default: "", maxlength: 40, trim: true },
      notice:   { type: String, enum: ["", ...PROFILE_ENUMS.notice], default: "" },
      ctc:      { type: String, default: "", maxlength: 40, trim: true },
      ectc:     { type: String, default: "", maxlength: 40, trim: true },
      mode:     { type: String, enum: ["", ...PROFILE_ENUMS.mode], default: "" },
      locs:     { type: String, default: "", maxlength: 200, trim: true },
      reloc:    { type: Boolean, default: false },
      looking:  { type: String, enum: ["", ...PROFILE_ENUMS.looking], default: "" },
      roles:    { type: String, default: "", maxlength: 200, trim: true },
    },
    education: {
      type: [educationItemSchema],
      default: [],
      validate: [(v) => v.length <= 10, "Maximum 10 education entries allowed."],
    },
    skills: {
      langs: { type: String, default: "", maxlength: 500, trim: true },
      fw:    { type: String, default: "", maxlength: 500, trim: true },
      tools: { type: String, default: "", maxlength: 500, trim: true },
      soft:  { type: String, default: "", maxlength: 500, trim: true },
    },
    bio: {
      type: String,
      default: "",
      maxlength: 500,
      trim: true,
    },
    certifications: {
      type: [certificationItemSchema],
      default: [],
      validate: [(v) => v.length <= 30, "Maximum 30 certifications allowed."],
    },
    work: {
      type: [workItemSchema],
      default: [],
      validate: [(v) => v.length <= 20, "Maximum 20 work entries allowed."],
    },
    trainings: {
      type: [trainingItemSchema],
      default: [],
      validate: [(v) => v.length <= 20, "Maximum 20 trainings allowed."],
    },
    projects: {
      type: [projectItemSchema],
      default: [],
      validate: [(v) => v.length <= 20, "Maximum 20 projects allowed."],
    },
    achievements: {
      type: [achievementItemSchema],
      default: [],
      validate: [(v) => v.length <= 30, "Maximum 30 achievements allowed."],
    },
    links: {
      linkedin:  { type: String, default: "", maxlength: 500, trim: true },
      portfolio: { type: String, default: "", maxlength: 500, trim: true },
    },
    platforms: {
      github:       { type: String, default: "", maxlength: 64, trim: true },
      leetcode:     { type: String, default: "", maxlength: 64, trim: true },
      codestudio:   { type: String, default: "", maxlength: 64, trim: true },
      gfg:          { type: String, default: "", maxlength: 64, trim: true },
      interviewbit: { type: String, default: "", maxlength: 64, trim: true },
      codechef:     { type: String, default: "", maxlength: 64, trim: true },
      codeforces:   { type: String, default: "", maxlength: 64, trim: true },
      hackerrank:   { type: String, default: "", maxlength: 64, trim: true },
      atcoder:      { type: String, default: "", maxlength: 64, trim: true },
    },
    cv: {
      key:        { type: String, default: "" },
      fileName:   { type: String, default: "" },
      size:       { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null },
    },
    parseMeta: {
      notDetected: { type: [String], default: [] },
      parsedAt:    { type: Date, default: null },
    },
    privacy: {
      isPublic:         { type: Boolean, default: false, index: true },
      showEmail:        { type: Boolean, default: false },
      showPhone:        { type: Boolean, default: false },
      showDob:          { type: Boolean, default: false },
      showLocation:     { type: Boolean, default: true },
      leaderboardOptIn: { type: Boolean, default: false, index: true },
      sections: {
        education:      { type: Boolean, default: true },
        skills:         { type: Boolean, default: true },
        bio:            { type: Boolean, default: true },
        certifications: { type: Boolean, default: true },
        trainings:      { type: Boolean, default: true },
        projects:       { type: Boolean, default: true },
        achievements:   { type: Boolean, default: true },
        links:          { type: Boolean, default: true },
        platforms:      { type: Boolean, default: true },
      },
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    platformData: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({ accounts: [], topicStats: [], dailyActivity: [] }),
    },
    platformChallenges: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    // Legacy binary fields kept select:false until R2/S3 storage is wired
    cvFile: {
      fileName:    { type: String, default: "" },
      contentType: { type: String, default: "application/pdf" },
      size:        { type: Number, default: 0 },
      data:        { type: Buffer, select: false },
      uploadedAt:  { type: Date },
    },
    avatarFile: {
      key:         { type: String, default: "" },
      contentType: { type: String, default: "image/png" },
      size:        { type: Number, default: 0 },
      data:        { type: Buffer, select: false },
      uploadedAt:  { type: Date },
    },
  },
  { timestamps: true }
);

const profileModel = mongoose.model("Profile", profileSchema);

export default profileModel;
