import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
    },
    // ip / userAgent are optional — can be empty strings on some proxy setups
    ip: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const sessionModel = mongoose.model("sessions", sessionSchema);
export default sessionModel;
