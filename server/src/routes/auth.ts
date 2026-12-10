import { Router, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { hashPassword, verifyPassword } from "../lib/passwords.js";
import {
  createSession,
  deleteSessionTokenCookie,
  generateSessionToken,
  getCurrentSession,
  invalidateSession,
  setSessionTokenCookie,
} from "../lib/sessions.js";
import { requireTrustedOrigin } from "../middleware/proxy.js";

const router = Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Please try again later." },
});
const dummyPasswordHash = hashPassword("account-not-found-placeholder");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUniqueConstraintError(error: unknown): boolean {
  return isRecord(error) && error.code === "P2002";
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

const setNoStore: RequestHandler = (_request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
};

router.use(setNoStore);

router.post("/signup", authRateLimit, requireTrustedOrigin, async (request, response) => {
  const body: unknown = request.body;
  if (!isRecord(body)) {
    response.status(400).json({ message: "Provide a name, email address, and password." });
    return;
  }

  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (displayName.length < 2 || displayName.length > 80 || !email || password.length < 10 || password.length > 128) {
    response.status(400).json({ message: "Enter a name, valid email, and password between 10 and 128 characters." });
    return;
  }

  try {
    const passwordHash = await hashPassword(password);
    const token = generateSessionToken();
    const { user, session } = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: { displayName, email, passwordHash },
        select: { id: true, email: true, displayName: true, mobileNumber: true, avatarUrl: true, bio: true },
      });
      const session = await createSession(token, user.id, transaction);
      return { user, session };
    });
    setSessionTokenCookie(response, token, session.expiresAt);
    response.status(201).json({ user });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      response.status(409).json({ message: "An account with that email already exists." });
      return;
    }
    throw error;
  }
});

router.post("/login", authRateLimit, requireTrustedOrigin, async (request, response) => {
  const body: unknown = request.body;
  const email = isRecord(body) ? normalizeEmail(body.email) : null;
  const password = isRecord(body) && typeof body.password === "string" ? body.password : "";
  if (!email || password.length === 0 || password.length > 128) {
    response.status(400).json({ message: "Enter your email and password." });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordHash = user?.passwordHash ?? await dummyPasswordHash;
  if (!(await verifyPassword(password, passwordHash)) || !user) {
    response.status(401).json({ message: "Email or password is incorrect." });
    return;
  }

  const token = generateSessionToken();
  const session = await createSession(token, user.id);
  setSessionTokenCookie(response, token, session.expiresAt);
  response.json({
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      mobileNumber: user.mobileNumber,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
    },
  });
});

router.get("/session", async (request, response) => {
  const result = await getCurrentSession(request);
  response.json({ user: result.user });
});

router.post("/logout", requireTrustedOrigin, async (request, response) => {
  const result = await getCurrentSession(request);
  if (result.session) await invalidateSession(result.session.id);
  deleteSessionTokenCookie(response);
  response.json({ success: true });
});

export default router;
