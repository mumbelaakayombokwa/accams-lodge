import type { APIRoute } from "astro";
import { jsonResponse } from "../../lib/security.js";

export const prerender = false;

export const GET: APIRoute = async () =>
  jsonResponse({ status: "ok", service: "acamms-lodge", timestamp: new Date().toISOString() });
