import type { APIRoute } from "astro";
import { prisma } from "../../lib/prisma.js";
import { getCurrentSession } from "../../lib/sessions.js";
import { hasTrustedOrigin, isRecord, jsonResponse, rateLimit, readJson } from "../../lib/security.js";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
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

    const { user } = await getCurrentSession(request);
    const ownReview = user
      ? await prisma.review.findUnique({ where: { userId: user.id }, select: { id: true } })
      : null;

    return jsonResponse({ reviews, hasReviewed: ownReview !== null });
  } catch (error) {
    console.error("Could not load guest reviews:", error);
    return jsonResponse({ message: "Guest reviews are temporarily unavailable." }, 500);
  }
};

export const POST: APIRoute = async ({ request }) => {
  const limited = rateLimit(request, "review", 5, 60 * 60 * 1000);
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
    return jsonResponse({ message: "Provide a rating and review." }, 400);
  }

  const rating = body.rating;
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5 || content.length < 10 || content.length > 1200) {
    return jsonResponse({ message: "Choose 1-5 stars and write 10-1200 characters." }, 400);
  }

  try {
    const { user } = await getCurrentSession(request);
    if (!user) return jsonResponse({ message: "Sign in before leaving a review." }, 401);

    const review = await prisma.review.create({
      data: { userId: user.id, rating, content },
      select: {
        id: true,
        rating: true,
        content: true,
        createdAt: true,
        user: { select: { displayName: true } },
      },
    });
    return jsonResponse({ review }, 201);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return jsonResponse({ message: "You have already left a review." }, 409);
    }
    console.error("Could not save guest review:", error);
    return jsonResponse({ message: "Unable to submit your review right now." }, 500);
  }
};
