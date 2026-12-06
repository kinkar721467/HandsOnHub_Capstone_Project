import mongoose from "mongoose";

const userSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
      unique: true,
      index: true,
    },
    notifications: {
      emailUpdates: { type: Boolean, default: true },
      courseReminders: { type: Boolean, default: true },
      jobAlerts: { type: Boolean, default: true },
      leaderboardAlerts: { type: Boolean, default: false },
    },
    learning: {
      dailyGoalMinutes: { type: Number, default: 30, min: 10, max: 300 },
      weeklyLessonTarget: { type: Number, default: 5, min: 1, max: 50 },
      preferredTrack: {
        type: String,
        default: "Electrical Engineering",
        trim: true,
        maxlength: 100,
      },
      autoPlayVideos: { type: Boolean, default: false },
    },
    privacy: {
      showOnLeaderboard: { type: Boolean, default: true },
      allowRecruiterReachout: { type: Boolean, default: true },
    },
    appearance: {
      compactMode: { type: Boolean, default: false },
      codeFontSize: { type: Number, default: 14, min: 12, max: 20 },
    },
  },
  { timestamps: true }
);

const UserSettings = mongoose.model("UserSettings", userSettingsSchema);
export default UserSettings;
