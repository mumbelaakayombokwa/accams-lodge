import type { APIRoute } from "astro";
import { hashPassword, verifyPassword } from "../../../lib/passwords.js";
import { prisma } from "../../../lib/prisma.js";
import { hasTrustedOrigin, isRecord, jsonResponse, rateLimit, readJson } from "../../../lib/security.js";
import { createSession, generateSessionToken, setSessionCookie } from "../../../lib/sessions.js";

export const prerender = false;

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

const dummyPasswordHash = hashPassword("account-not-found-placeholder");

export const POST: APIRoute = async ({ request }) => {
  const limited = rateLimit(request, "login", 10, 15 * 60 * 1000);
  if (limited) return limited;
  if (!hasTrustedOrigin(request)) {
    return jsonResponse({ message: "Request origin is not allowed." }, 403);
  }

  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON payload.";
    return jsonResponse({ message }, message.includes("too large") ? 413 : 400);
  }
  const email = isRecord(body) ? normalizeEmail(body.email) : null;
  const password = isRecord(body) && typeof body.password === "string" ? body.password : "";
  if (!email || password.length === 0 || password.length > 128) {
    return jsonResponse({ message: "Enter your email and password." }, 400);
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    const passwordHash = user?.passwordHash ?? await dummyPasswordHash;
    if (!user || !(await verifyPassword(password, passwordHash))) {
      return jsonResponse({ message: "Email or password is incorrect." }, 401);
    }

    const token = generateSessionToken();
    const session = await createSession(token, user.id);
    return jsonResponse(
      { user: { id: user.id, email: user.email, displayName: user.displayName } },
      200,
      { "Set-Cookie": setSessionCookie(token, session.expiresAt) },
    );
  } catch (error) {
    console.error("Could not sign in:", error);
    return jsonResponse({ message: "Unable to sign in right now." }, 500);
  }
};
