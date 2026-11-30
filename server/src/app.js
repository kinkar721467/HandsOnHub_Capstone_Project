import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRouter from './routes/auth.routes.js';
import adminRouter from './routes/admin.routes.js';
import interviewRouter from './routes/interview.routes.js';
import config from './config/config.js';

const app = express();

app.use(cors({
  origin: config.CLIENT_ORIGIN,
  credentials: true,
}));
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/interviews", interviewRouter);

export default app;
