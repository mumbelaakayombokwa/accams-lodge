# Acamm's Lodge

Astro serves the lodge website, account pages, review API, and admin review tools from one Node service. PostgreSQL access uses Prisma. The existing `server/` directory is retained and is not part of this Astro service.

## Local development

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to a PostgreSQL database URL.
3. Run `npm ci`.
4. Sync the Prisma schema to the database with `npm run db:push`.
5. Run `npm run dev` and open `http://localhost:4321`.

## Render

The root `render.yaml` configures the Astro project as a Render Web Service:

- Root directory: `.`
- Build command: `npm ci --include=dev && npm run build && npm run db:push`
- Start command: `npm start`
- Health check: `/api/health`

Set `DATABASE_URL` to the Neon connection URL in the service environment. Prisma `db push` syncs the schema without creating migration files. It is run on each deploy and is not configured to accept data-loss changes automatically.

## Administrator setup

Sign up for the account that should manage reviews, then promote it explicitly in the Postgres console:

```sql
UPDATE "User" SET "role" = 'admin' WHERE "email" = 'admin@example.com';
```

Account signup cannot assign a role. The admin page and API check the role stored in PostgreSQL.

## Routes

- `/` and `/[branch]`: prerendered public pages
- `/login`, `/signup`: account forms
- `/reviews/new`: signed-in review form
- `/admin`: review management for administrators
- `/api/auth/*`, `/api/reviews`, `/api/admin/reviews/*`: server endpoints
