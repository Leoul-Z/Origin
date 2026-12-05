import express from "express";
import { requireAuth } from "../../middleware/auth.js";
import { authRateLimiter } from "../../middleware/rateLimit.js";
import { validate } from "../../middleware/validate.js";
import {
  login,
  logout,
  me,
  register,
  updateMe,
  updatePassword,
} from "./auth.controller.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "./auth.schema.js";

export const authRouter = express.Router();

authRouter.post("/register", authRateLimiter, validate(registerSchema), register);
authRouter.post("/login", authRateLimiter, validate(loginSchema), login);
authRouter.post("/logout", requireAuth, logout);
authRouter.get("/me", requireAuth, me);
authRouter.patch("/me", requireAuth, validate(updateProfileSchema), updateMe);
authRouter.post(
  "/change-password",
  requireAuth,
  validate(changePasswordSchema),
  updatePassword,
);
