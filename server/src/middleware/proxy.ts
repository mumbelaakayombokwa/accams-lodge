import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

export const requireTrustedProxy: RequestHandler = (request, response, next) => {
  const expectedValue = process.env.API_PROXY_SECRET;
  if (!expectedValue) {
    response.status(503).json({ message: "API proxy is not configured" });
    return;
  }

  const expected = Buffer.from(expectedValue);
  const supplied = Buffer.from(request.get("x-lodge-proxy-key") ?? "");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    response.status(403).json({ message: "Forbidden" });
    return;
  }

  next();
};

const trustedOrigins = new Set(
  (process.env.FRONTEND_ORIGINS ?? "http://localhost:4321")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

export const requireTrustedOrigin: RequestHandler = (request, response, next) => {
  const origin = request.get("origin");
  if (!origin || !trustedOrigins.has(origin)) {
    response.status(403).json({ message: "Request origin is not allowed" });
    return;
  }

  next();
};
