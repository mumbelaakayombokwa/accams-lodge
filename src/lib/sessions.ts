import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma.js";

export const SESSION_COOKIE_NAME = "session";
export const SESSION_LIFETIME_MS = 1000 * 60 * 60 * 24 * 30;

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
}

export interface CurrentSession {
  session: { id: string; userId: string; expiresAt: Date } | null;
  user: SessionUser | null;
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function readSessionToken(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie") ?? "";
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0 || part.slice(0, separator).trim() !== SESSION_COOKIE_NAME) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim()) || null;
    } catch {
      return null;
    }
  }
  return null;
}

export async function createSession(token: string, userId: string) {
  return prisma.session.create({
    data: {
      id: hashSessionToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
    },
  });
}

export async function getCurrentSession(request: Request): Promise<CurrentSession> {
  const token = readSessionToken(request);
  if (!token) return { session: null, user: null };

  const id = hashSessionToken(token);
  const found = await prisma.session.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, email: true, displayName: true, role: true },
      },
    },
  });
  if (!found) return { session: null, user: null };

  if (Date.now() >= found.expiresAt.getTime()) {
    await prisma.session.deleteMany({ where: { id } });
    return { session: null, user: null };
  }

  let expiresAt = found.expiresAt;
  if (Date.now() >= expiresAt.getTime() - SESSION_LIFETIME_MS / 2) {
    expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
    await prisma.session.update({ where: { id }, data: { expiresAt } });
  }

  return {
    session: { id, userId: found.userId, expiresAt },
    user: found.user,
  };
}

export function setSessionCookie(token: string, expiresAt: Date): string {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return SESSION_COOKIE_NAME + "=" + encodeURIComponent(token) +
    "; Path=/; HttpOnly; SameSite=Lax; Expires=" + expiresAt.toUTCString() +
    "; Max-Age=" + maxAge + secure;
}

export function clearSessionCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return SESSION_COOKIE_NAME +
    "=; Path=/; HttpOnly; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0" +
    secure;
}
