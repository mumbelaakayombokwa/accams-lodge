import type { APIRoute } from "astro";
import { hashPassword } from "../../../lib/passwords.js";
import { prisma } from "../../../lib/prisma.js";
import { hasTrustedOrigin, isRecord, isUniqueConstraintError, jsonResponse, rateLimit, readJson } from "../../../lib/security.js";
import { createSession, generateSessionToken, setSessionCookie } from "../../../lib/sessions.js";

export const prerender = false;

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export const POST: APIRoute = async ({ request }) => {
  const limited = rateLimit(request, "signup", 10, 15 * 60 * 1000);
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
  if (!isRecord(body)) {
    return jsonResponse({ message: "Provide a name, email address, and password." }, 400);
  }

  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (displayName.length < 2 || displayName.length > 80 || !email || password.length < 10 || password.length > 128) {
    return jsonResponse({ message: "Enter a name, valid email, and password between 10 and 128 characters." }, 400);
  }

  try {
    const user = await prisma.user.create({
      data: { displayName, email, passwordHash: await hashPassword(password) },
      select: { id: true, email: true, displayName: true },
    });
    const token = generateSessionToken();
    const session = await createSession(token, user.id);
    return jsonResponse(
      { user },
      201,
      { "Set-Cookie": setSessionCookie(token, session.expiresAt) },
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return jsonResponse({ message: "An account with that email already exists." }, 409);
    }
    console.error("Could not create account:", error);
    return jsonResponse({ message: "Unable to create your account right now." }, 500);
  }
};
