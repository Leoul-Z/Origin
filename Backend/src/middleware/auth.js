import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/errors.js";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  setAccessCookie,
  signAccessToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../modules/auth/auth.tokens.js";

const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  phone: true,
  role: true,
  managedHotelId: true,
  createdAt: true,
};

export async function requireAuth(req, res, next) {
  try {
    const accessToken = req.cookies?.[ACCESS_COOKIE_NAME];
    let payload = accessToken ? verifyAccessToken(accessToken) : null;
    let refreshed = false;

    if (!payload) {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
      payload = refreshToken ? verifyRefreshToken(refreshToken) : null;
      refreshed = Boolean(payload);
    }

    if (!payload?.sub || typeof payload.sub !== "string") {
      return next(new AppError(401, "Authentication required"));
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (refreshed) {
      setAccessCookie(res, signAccessToken(user));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "Insufficient permissions"));
    }
    return next();
  };
}
