import logger from "../utils/logger.js";
import { AppError } from "../utils/AppError.js";

/**
 * 404 handler for unmatched routes.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, "NOT_FOUND"));
}

/**
 * Central Express error handler returning a consistent JSON error envelope.
 */
export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || "INTERNAL_ERROR";
  let message = err.message || "Internal server error.";
  let details = err.details;

  // Zod validation errors
  if (err.name === "ZodError" || Array.isArray(err.issues)) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    details = (err.issues || []).map((issue) => ({
      path: issue.path?.join(".") || "",
      message: issue.message,
    }));
    message = details[0]?.message || "Validation failed.";
  } else if (err.name === "ValidationError" && err.errors) {
    // Mongoose validation error
    statusCode = 400;
    code = "VALIDATION_ERROR";
    details = Object.entries(err.errors).map(([path, e]) => ({
      path,
      message: e.message,
    }));
    message = details[0]?.message || "Validation failed.";
  } else if (err.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = "Invalid resource identifier.";
  } else if (err.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_KEY";
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    if (field === "username") {
      message = "This username is already taken.";
    } else if (field === "email") {
      message = "An account with this email already exists.";
    } else {
      message = "Resource already exists.";
    }
  } else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    code = "INVALID_JSON";
    message = "Invalid JSON payload.";
  } else if (!(err instanceof AppError) && statusCode >= 500) {
    message = "Internal server error.";
  }

  if (statusCode >= 500) {
    logger.error(
      { err, method: req.method, path: req.originalUrl },
      "Unhandled server error"
    );
  } else {
    logger.warn(
      { code, statusCode, method: req.method, path: req.originalUrl },
      message
    );
  }

  return res.status(statusCode).json({
    message,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  });
}
