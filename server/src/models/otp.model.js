import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    // Auto-expire OTP documents after 10 minutes
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 600, // seconds
    },
  }
);

const otpModel = mongoose.model("otps", otpSchema);
export default otpModel;
