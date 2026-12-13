import type { APIRoute } from "astro";
import { prisma } from "../../../lib/prisma.js";
import { clearSessionCookie, getCurrentSession } from "../../../lib/sessions.js";
import { hasTrustedOrigin, jsonResponse } from "../../../lib/security.js";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!hasTrustedOrigin(request)) {
    return jsonResponse({ message: "Request origin is not allowed." }, 403);
  }

  try {
    const { session } = await getCurrentSession(request);
    if (session) await prisma.session.deleteMany({ where: { id: session.id } });
    return jsonResponse({ success: true }, 200, { "Set-Cookie": clearSessionCookie() });
  } catch (error) {
    console.error("Could not sign out:", error);
    return jsonResponse({ message: "Unable to sign out right now." }, 500);
  }
};
