import {
  changePassword,
  loginUser,
  registerUser,
  updateProfile,
} from "./auth.service.js";
import { clearAuthCookies, setAuthCookies } from "./auth.tokens.js";

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    setAuthCookies(res, user);
    return res.status(201).json({ user });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body);
    setAuthCookies(res, user);
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  clearAuthCookies(res);
  return res.status(200).json({ message: "Logged out" });
}

export function me(req, res) {
  return res.status(200).json({ user: req.user });
}

export async function updateMe(req, res, next) {
  try {
    const user = await updateProfile(req.user.id, req.body);
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}

export async function updatePassword(req, res, next) {
  try {
    await changePassword(req.user.id, req.body);
    return res.status(200).json({ message: "Password updated" });
  } catch (err) {
    return next(err);
  }
}
