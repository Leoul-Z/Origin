import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

export const ACCESS_COOKIE_NAME = "accessToken";
export const REFRESH_COOKIE_NAME = "refreshToken";

const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: "15m",
  });
}

export function signRefreshToken(user) {
  return jwt.sign({ sub: user.id }, env.REFRESH_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, env.REFRESH_SECRET);
  } catch {
    return null;
  }
}

function baseCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setAccessCookie(res, token) {
  res.cookie(ACCESS_COOKIE_NAME, token, {
    ...baseCookieOptions(),
    maxAge: ACCESS_TTL_MS,
  });
}

export function setAuthCookies(res, user) {
  setAccessCookie(res, signAccessToken(user));
  res.cookie(REFRESH_COOKIE_NAME, signRefreshToken(user), {
    ...baseCookieOptions(),
    maxAge: REFRESH_TTL_MS,
  });
}

export function clearAuthCookies(res) {
  const opts = baseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, opts);
  res.clearCookie(REFRESH_COOKIE_NAME, opts);
}
