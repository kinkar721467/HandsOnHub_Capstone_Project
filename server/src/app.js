import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRouter from './routes/auth.routes.js';
import adminRouter from './routes/admin.routes.js';
import profileRouter from './routes/profile.routes.js';
import meRouter from './routes/me.routes.js';
import publicRouter from './routes/public.routes.js';
import leaderboardRouter from './routes/leaderboard.routes.js';
import toolRouter from './routes/tool.routes.js';
import courseRouter from './routes/course.routes.js';
import jobProfileRouter from './routes/jobProfile.routes.js';
import interviewRouter from './routes/interview.routes.js';
import config from './config/config.js';
import logger from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors({
  origin: config.CLIENT_ORIGIN,
  credentials: true,
}));
app.use(express.json({ limit: "8mb" }));
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    logger.info(
      {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Date.now() - start,
      },
      "HTTP request"
    );
  });
  next();
});
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/profile", profileRouter);
app.use("/api/me", meRouter);
app.use("/me", meRouter);
app.use("/public", publicRouter);
app.use("/api/public", publicRouter);
app.use("/api/leaderboard", leaderboardRouter);
app.use("/api/tools", toolRouter);
app.use("/api/courses", courseRouter);
app.use("/api/jobs", jobProfileRouter);
app.use("/api/interviews", interviewRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
