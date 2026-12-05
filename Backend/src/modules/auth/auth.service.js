import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../lib/errors.js";

const BCRYPT_ROUNDS = 12;

function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    managedHotelId: user.managedHotelId,
    createdAt: user.createdAt,
  };
}
export async function registerUser({ username, email, phone, password }) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "Email or username already in use");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      phone,
      passwordHash,
      role: "USER",
    },
  });

  return toPublicUser(user);
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  return toPublicUser(user);
}

export async function updateProfile(userId, { username, email, phone }) {
  if (username !== undefined || email !== undefined) {
    const conflicts = [];
    if (username !== undefined) conflicts.push({ username });
    if (email !== undefined) conflicts.push({ email });

    const existing = await prisma.user.findFirst({
      where: {
        id: { not: userId },
        OR: conflicts,
      },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(409, "Email or username already in use");
    }
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(username !== undefined ? { username } : {}),
      ...(email !== undefined ? { email } : {}),
      ...(phone !== undefined ? { phone } : {}),
    },
  });

  return toPublicUser(user);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}
