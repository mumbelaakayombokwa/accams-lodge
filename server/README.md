# Acamm's Lodge API

This is the Express API that will serve data to the static Astro site.

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL` when a PostgreSQL database is ready.
2. Install packages with `npm install`.
3. Generate Prisma Client with `npm run db:generate`.
4. Start the API in watch mode with `npm run dev`.
5. Check `http://localhost:3000/health`.

The initial API contains only health-check routes. No site models, data, seed routines, or application routes have been added yet.

## Render setup

- Set the service root directory to `server`.
- Build command: `npm install && npm run build`.
- Start command: `npm start`.
- Add `DATABASE_URL` and `FRONTEND_ORIGINS` as Render environment variables when the database and production site URL are ready.

Keep the database URL private. Do not add `.env` to Git or expose `DATABASE_URL` to browser code.
