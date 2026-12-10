import type { APIRoute } from "astro";

export const prerender = false;

interface ProxyEnvironment {
  RENDER_API_URL?: string;
  API_PROXY_SECRET?: string;
}

interface CloudflareLocals {
  runtime?: { env?: ProxyEnvironment };
}

const proxyRequest: APIRoute = async ({ request, locals }) => {
  const runtime = (locals as CloudflareLocals).runtime?.env;
  const apiOrigin = runtime?.RENDER_API_URL ?? "https://accams-lodge.onrender.com";
  const proxySecret = runtime?.API_PROXY_SECRET;
  if (!proxySecret) {
    return Response.json({ message: "The API proxy is not configured." }, { status: 503 });
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(`${incomingUrl.pathname}${incomingUrl.search}`, apiOrigin);
  const headers = new Headers();
  for (const name of ["accept", "content-type", "cookie", "origin"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("x-lodge-proxy-key", proxySecret);

  const clientIp = request.headers.get("cf-connecting-ip");
  if (clientIp) headers.set("x-forwarded-for", clientIp);

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 1_048_576) {
      return Response.json({ message: "Request body is too large." }, { status: 413 });
    }
    const body = await request.arrayBuffer();
    if (body.byteLength > 1_048_576) {
      return Response.json({ message: "Request body is too large." }, { status: 413 });
    }
    init.body = body;
  }

  try {
    return await fetch(new Request(targetUrl, init));
  } catch {
    return Response.json({ message: "The lodge API is temporarily unavailable." }, { status: 502 });
  }
};

export const GET = proxyRequest;
export const POST = proxyRequest;
