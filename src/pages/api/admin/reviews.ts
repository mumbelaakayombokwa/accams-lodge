import type { APIRoute } from "astro";
import { prisma } from "../../../lib/prisma.js";
import { requireAdmin } from "../../../lib/admin.js";
import { jsonResponse } from "../../../lib/security.js";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const authorization = await requireAdmin(request);
  if ("response" in authorization) return authorization.response;

  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
      select: {
        id: true,
        rating: true,
        content: true,
        createdAt: true,
        user: { select: { displayName: true, email: true } },
      },
    });
    return jsonResponse({ reviews });
  } catch (error) {
    console.error("Could not load admin reviews:", error);
    return jsonResponse({ message: "Unable to load reviews right now." }, 500);
  }
};
