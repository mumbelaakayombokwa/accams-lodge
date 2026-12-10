import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import { prisma } from "./prisma.js";

export const SESSION_COOKIE_NAME = "session";
export const SESSION_LIFETIME_MS = 1000 * 60 * 60 * 24 * 30;

export type SessionUser = {
  id: string;
  email: string;
  displayName: string;
  mobileNumber: string | null;
  avatarUrl: string | null;
  bio: string | null;
};

export type SessionValidationResult =
  | { session: { id: string; userId: string; expiresAt: Date }; user: SessionUser }
  | { session: null; user: null };

export function generateSessionToken(): string {
  return randomBytes(20).toString("base64url");
}

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

type SessionDatabase = Pick<typeof prisma, "session">;

export async function createSession(token: string, userId: string, database: SessionDatabase = prisma) {
  return database.session.create({
    data: {
      id: hashSessionToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
    },
  });
}

function readSessionCookie(request: Request): string | null {
  const cookies = request.headers.cookie?.split(";") ?? [];
  const cookie = cookies.find((part) => part.trim().startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!cookie) return null;

  const value = cookie.trim().slice(SESSION_COOKIE_NAME.length + 1);
  try {
    return decodeURIComponent(value) || null;
  } catch {
    return null;
  }
}

export async function validateSessionToken(token: string): Promise<SessionValidationResult> {
  const id = hashSessionToken(token);
  const result = await prisma.session.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          displayName: true,
          mobileNumber: true,
          avatarUrl: true,
          bio: true,
        },
      },
    },
  });

  if (!result) return { session: null, user: null };

  const { user, ...session } = result;
  if (Date.now() >= session.expiresAt.getTime()) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return { session: null, user: null };
  }

  if (Date.now() >= session.expiresAt.getTime() - SESSION_LIFETIME_MS / 2) {
    session.expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
    await prisma.session.update({
      where: { id: session.id },
      data: { expiresAt: session.expiresAt },
    });
  }

  return { session, user };
}

export async function getCurrentSession(request: Request): Promise<SessionValidationResult> {
  const token = readSessionCookie(request);
  if (!token) return { session: null, user: null };
  return validateSessionToken(token);
}

export async function invalidateSession(sessionId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { id: sessionId } });
}

export async function invalidateAllSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}

export function setSessionTokenCookie(response: Response, token: string, expiresAt: Date): void {
  response.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export function deleteSessionTokenCookie(response: Response): void {
  response.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}
