const rateBuckets = new Map<string, { count: number; resetsAt: number }>();

export function jsonResponse(
  body: unknown,
  status = 200,
  headers: HeadersInit = {},
): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", "application/json; charset=utf-8");
  responseHeaders.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(body), { status, headers: responseHeaders });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function readJson(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 1_048_576) {
    throw new Error("Request body is too large.");
  }

  const body = await request.arrayBuffer();
  if (body.byteLength > 1_048_576) {
    throw new Error("Request body is too large.");
  }

  try {
    return JSON.parse(new TextDecoder().decode(body)) as unknown;
  } catch {
    throw new Error("Invalid JSON payload.");
  }
}

export function hasTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const parsedOrigin = new URL(origin);
    const configuredOrigins = (process.env.SITE_ORIGINS ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (configuredOrigins.length > 0) {
      return configuredOrigins.some((value) => {
        try {
          return new URL(value).origin === parsedOrigin.origin;
        } catch {
          return false;
        }
      });
    }

    const forwardedHost = request.headers.get("x-forwarded-host");
    const requestHost =
      forwardedHost?.split(",")[0]?.trim() ||
      request.headers.get("host") ||
      new URL(request.url).host;

    return parsedOrigin.host.toLowerCase() === requestHost.toLowerCase();
  } catch {
    return false;
  }
}

export function rateLimit(
  request: Request,
  bucketName: string,
  limit: number,
  windowMs: number,
): Response | null {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientKey = forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const key = bucketName + ":" + clientKey;
  const now = Date.now();
  const current = rateBuckets.get(key);

  if (!current || now >= current.resetsAt) {
    rateBuckets.set(key, { count: 1, resetsAt: now + windowMs });
  } else if (current.count >= limit) {
    return jsonResponse(
      { message: "Too many requests. Please try again later." },
      429,
      { "Retry-After": String(Math.ceil((current.resetsAt - now) / 1000)) },
    );
  } else {
    current.count += 1;
  }

  if (rateBuckets.size > 10_000) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (now >= bucket.resetsAt) rateBuckets.delete(bucketKey);
    }
  }

  return null;
}

export function isUniqueConstraintError(error: unknown): boolean {
  return isRecord(error) && error.code === "P2002";
}
