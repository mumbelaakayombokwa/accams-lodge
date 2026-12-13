import type { APIRoute } from "astro";
import { requireAdmin } from "../../../../lib/admin.js";
import { prisma } from "../../../../lib/prisma.js";
import { hasTrustedOrigin, jsonResponse } from "../../../../lib/security.js";

export const prerender = false;

export const DELETE: APIRoute = async ({ params, request }) => {
  const authorization = await requireAdmin(request);
  if ("response" in authorization) return authorization.response;
  if (!hasTrustedOrigin(request)) {
    return jsonResponse({ message: "Request origin is not allowed." }, 403);
  }

  const id = params.id;
  if (!id) return jsonResponse({ message: "Review not found." }, 404);

  try {
    await prisma.review.delete({ where: { id } });
    return jsonResponse({ success: true });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") {
      return jsonResponse({ message: "Review not found." }, 404);
    }
    console.error("Could not delete review:", error);
    return jsonResponse({ message: "Unable to delete this review right now." }, 500);
  }
};
