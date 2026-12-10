import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { getCurrentSession } from "../lib/sessions.js";
import { requireTrustedOrigin } from "../middleware/proxy.js";

const router = Router();
const reviewRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many review requests. Please try again later." },
});

router.get("/", async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      rating: true,
      content: true,
      createdAt: true,
      user: { select: { displayName: true } },
    },
  });

  const session = await getCurrentSession(request);
  const ownReview = session.user
    ? await prisma.review.findUnique({ where: { userId: session.user.id }, select: { id: true } })
    : null;

  response.json({ reviews, hasReviewed: ownReview !== null });
});

router.post("/", reviewRateLimit, requireTrustedOrigin, async (request, response) => {
  const session = await getCurrentSession(request);
  if (!session.user) {
    response.status(401).json({ message: "Sign in before leaving a review." });
    return;
  }

  const body: unknown = request.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    response.status(400).json({ message: "Provide a rating and review." });
    return;
  }
  const values = body as Record<string, unknown>;
  const rating = values.rating;
  const content = typeof values.content === "string" ? values.content.trim() : "";
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5 || content.length < 10 || content.length > 1200) {
    response.status(400).json({ message: "Choose 1–5 stars and write 10–1200 characters." });
    return;
  }

  try {
    const review = await prisma.review.create({
      data: { userId: session.user.id, rating, content },
      select: { id: true, rating: true, content: true, createdAt: true, user: { select: { displayName: true } } },
    });
    response.status(201).json({ review });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      response.status(409).json({ message: "You have already left a review." });
      return;
    }
    throw error;
  }
});

export default router;
