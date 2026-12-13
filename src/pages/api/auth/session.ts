import type { APIRoute } from "astro";
import { getCurrentSession } from "../../../lib/sessions.js";
import { jsonResponse } from "../../../lib/security.js";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  try {
    const { user } = await getCurrentSession(request);
    return jsonResponse({ user });
  } catch (error) {
    console.error("Could not read the current session:", error);
    return jsonResponse({ message: "Unable to check your session right now." }, 500);
  }
};
