import app from "../server/src/app.js";
import connectDB from "../server/src/config/database.js";

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (err) {
    console.error("Serverless handler error:", err);
    return res.status(500).json({
      message: err?.message || "Database connection or server initialization failed.",
    });
  }
}
