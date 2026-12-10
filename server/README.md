# Acamm's Lodge API

This Express API runs on Render and stores account sessions and guest reviews in PostgreSQL through Prisma. The Astro site calls it through its same-origin `/api/*` proxy.

## Local setup

1. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`.
2. Copy `.dev.vars.example` to `.dev.vars` and set the same long random `API_PROXY_SECRET` in `.dev.vars` and `server/.env`.
3. Install dependencies in `server` with `npm ci`.
4. Generate the Prisma client with `npm run db:generate`.
5. Create/apply local migrations with `npm run db:migrate`.
6. Start the API with `npm run dev`; the health endpoint is `http://localhost:3000/api/health`.

The Astro Cloudflare adapter reads local bindings from `.dev.vars`. Point `RENDER_API_URL` at `http://localhost:3000` while developing locally.

## Render deployment

The repository-level `render.yaml` configures this service with `server` as its root directory. Sync that Blueprint with the existing `accams-lodge` Render service, or set its service root and build command to match the file. Set `DATABASE_URL`, `API_PROXY_SECRET`, and `FRONTEND_ORIGINS` in the Render environment. `FRONTEND_ORIGINS` must contain the exact production site origin (scheme and host only).

On every GitHub-triggered deployment, the Render Blueprint runs `npm run db:deploy` as the final build step before starting the server. The migration is committed under `prisma/migrations`; a failed migration fails the build and prevents that version from starting.

In Cloudflare, add the same `API_PROXY_SECRET` as a Worker secret with `npx wrangler secret put API_PROXY_SECRET`. The Render URL is configured as the non-secret `RENDER_API_URL` variable in `wrangler.jsonc`. The proxy forwards the browser's host-only session cookie to this service and returns the cookie response to the browser.

The API only accepts application requests carrying the proxy secret. The `/api/health` endpoint remains available for Render health checks.
