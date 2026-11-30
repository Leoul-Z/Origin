import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";
import { env } from "../config/env.js";

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.flatten().fieldErrors,
    });
  }

  if (err?.code === "P2002") {
    return res.status(409).json({
      error: "Resource already exists",
    });
  }

  if (env.NODE_ENV !== "production") {
    console.error(err);
  }

  return res.status(500).json({
    error: "Internal server error",
  });
}
