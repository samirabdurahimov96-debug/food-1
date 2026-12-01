import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { UserDTO } from "@/types/domain";

export const SESSION_COOKIE_NAME = "ember_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET?.trim() || "ember-yard-dev-fallback-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: {
  sub: string;
  email: string;
  role: "CLIENT" | "ADMIN";
  name: string;
}): Promise<string> {
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, getJwtSecret(), {
    algorithms: ["HS256"],
  });
  return payload;
}

export async function setSessionCookie(token: string, isHttps = false) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.VERCEL === "1" || isHttps,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<UserDTO | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionToken(token);
    const userId = payload.sub;
    if (!userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        bonusPoints: true,
        createdAt: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      bonusPoints: user.bonusPoints,
      createdAt: user.createdAt.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<UserDTO> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Необходима авторизация", 401);
  }
  return user;
}

export async function requireAdmin(): Promise<UserDTO> {
  const user = await requireAuth();
  if (user.role !== "ADMIN") {
    throw new AuthError("Доступ разрешён только администратору", 403);
  }
  return user;
}
