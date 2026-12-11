# Folio Market — Operations & Deployment Runbook

This runbook documents local development, production container builds, cloud deployment (Vercel + Neon PostgreSQL), database schema management, and routine troubleshooting for Folio Market.

## 1. Environment Variables

| Variable | Required | Default / Example | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | `postgresql://postgres:postgres@localhost:5433/folio_market` | PostgreSQL connection string (append `?sslmode=require` for Neon/cloud) |
| `POSTGRES_USER` | Local Docker | `postgres` | Local Docker Compose Postgres user |
| `POSTGRES_PASSWORD` | Local Docker | `postgres` | Local Docker Compose Postgres password |
| `POSTGRES_DB` | Local Docker | `folio_market` | Local Docker Compose database name |
| `POSTGRES_PORT` | Local Docker | `5433` | Host port mapped to container port `5432` |
| `APP_PORT` | Prod Docker | `3000` | Host port mapped to container port `3000` |

Never commit `.env` or real production credentials to Git.

## 2. Local Development

Start PostgreSQL 17 and the Next.js Turbopack dev server:

```bash
docker compose up -d
npm run db:push
npm run db:seed
npm run dev
```

Verify health:

```bash
curl http://localhost:3000/api/health
```

Expected response (`200 OK`):

```json
{
  "status": "ok",
  "database": "connected",
  "productCount": 2840,
  "timestamp": "..."
}
```

## 3. Production Docker Stack

Build and run the multi-stage standalone Next.js container alongside PostgreSQL 17:

```bash
docker compose --profile prod up --build -d
```

Check container health and logs:

```bash
docker compose --profile prod ps
docker compose --profile prod logs -f web
```

Stop and clean up containers (retains database volume):

```bash
docker compose --profile prod down
```

## 4. Cloud Deployment (Vercel + Neon)

1. Connect the GitHub repository to Vercel (Next.js preset, root directory `./`).
2. Attach a Neon Serverless Postgres database via Vercel Storage Marketplace (recommended region: `Frankfurt, Germany (West)` / `eu-central-1`). Vercel automatically injects `DATABASE_URL`.
3. Push the Drizzle schema and seed the cloud database once from a local terminal using Neon's `DATABASE_URL_UNPOOLED` connection string:

```powershell
$env:DATABASE_URL="<neon-unpooled-connection-string>"
npm run db:push
npm run db:seed
```

4. Trigger a clean production Redeploy in Vercel (without build cache) if `DATABASE_URL` was added after the initial build.
5. Confirm `https://folio-market.vercel.app/api/health` returns `status: "ok"` and `productCount: 2840`.

## 5. Database Maintenance & Demo Hygiene

- **Idempotent Seeding**: `npm run db:seed` (`scripts/seed-catalog.ts`) uses `onConflictDoNothing` / upsert logic and deterministic product attributes (pricing, ratings, stock counts, gender-matched reviews with dynamic spread dates). Re-running it safely restores missing data.
- **Order Privacy & Retention**: `POST /api/orders` automatically masks personal contact fields via `src/lib/order-privacy.ts`, keeps at most 5 recent demo orders (`MAX_RETAINED_DEMO_ORDERS = 5`), restores stock from pruned orders, and replenishes any product whose stock reaches `0`.
- **Inspecting Data**: Run `npm run db:studio` to launch Drizzle Studio locally against `DATABASE_URL`.

## 6. Troubleshooting

### `ECONNREFUSED 127.0.0.1:5433` in local dev
Docker Desktop or the `folio-market-db` container is not running. Start Docker Desktop and run `docker compose up -d`.

### `DATABASE_URL is not set`
Ensure `.env` exists locally (copied from `.env.example`) or that `DATABASE_URL` is configured under Vercel Settings -> Environment Variables and followed by a Redeploy.

### Next.js build fails with stale `.next` cache
Delete `.next` (`Remove-Item -Recurse -Force .next` on Windows or `rm -rf .next` on Linux/macOS) and re-run `npm run build`.

### CI Quality Gate fails
Run the exact CI suite locally to reproduce:

```bash
npm run quality
```
