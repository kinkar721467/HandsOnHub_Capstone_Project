import pino from "pino";

const isTest = process.env.NODE_ENV === "test";

const logger = pino({
  level: process.env.LOG_LEVEL || (isTest ? "silent" : "info"),
  redact: {
    paths: [
      "password",
      "*.password",
      "newPassword",
      "*.newPassword",
      "token",
      "*.token",
      "idToken",
      "*.idToken",
      "accessToken",
      "*.accessToken",
      "refreshToken",
      "*.refreshToken",
      "otp",
      "*.otp",
      "phone",
      "*.phone",
      "basic.phone",
      "*.basic.phone",
      "text",
      "*.text",
      "fileData",
      "*.fileData",
      "req.headers.authorization",
      "req.headers.cookie",
      "headers.authorization",
      "headers.cookie",
    ],
    censor: "[REDACTED]",
  },
});

export default logger;
