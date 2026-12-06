import dotenv from "dotenv";
dotenv.config();

// Required vars
const required = ["MONGODB_URI", "JWT_SECRET"];
required.forEach((key) => {
  if (!process.env[key]) throw new Error(`${key} is not defined in environment variables`);
});

const config = {
  PORT:                   process.env.PORT || 5000,
  MONGODB_URI:            process.env.MONGODB_URI,
  JWT_SECRET:             process.env.JWT_SECRET,
  CLIENT_ORIGIN:          process.env.CLIENT_ORIGIN || "http://localhost:5173",
  FIREBASE_PROJECT_ID:    process.env.FIREBASE_PROJECT_ID || "",
  FIREBASE_CLIENT_EMAIL:  process.env.FIREBASE_CLIENT_EMAIL || "",
  FIREBASE_PRIVATE_KEY:   process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n") || "",
  ADMIN_PROVISION_SECRET: process.env.ADMIN_PROVISION_SECRET || "",
  ADMIN_EMAILS: (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  // Email service (optional — only needed if using OTP emails)
  GOOGLE_CLIENT_ID:       process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET:   process.env.GOOGLE_CLIENT_SECRET || "",
  GOOGLE_REFRESH_TOKEN:   process.env.GOOGLE_REFRESH_TOKEN || "",
  GOOGLE_USER:            process.env.GOOGLE_USER || "",
  // LLM CV Parser (Groq)
  GROQ_API_KEY:           process.env.GROQ_API_KEY || "",
  GROQ_MODEL:             process.env.GROQ_MODEL || "openai/gpt-oss-120b",
  CV_LLM_TIMEOUT_MS:      Number(process.env.CV_LLM_TIMEOUT_MS || 20000),
  // Postgres & Redis (platform sync & dashboard cache)
  DATABASE_URL:           process.env.DATABASE_URL || "",
  REDIS_URL:              process.env.REDIS_URL || "",
  DASHBOARD_CACHE_TTL_SEC: Number(process.env.DASHBOARD_CACHE_TTL_SEC || 300),
};

export default config;
