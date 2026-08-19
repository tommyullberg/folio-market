import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

const globalForDb = globalThis as typeof globalThis & {
  folioPgPool?: Pool;
};

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.",
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!globalForDb.folioPgPool) {
    globalForDb.folioPgPool = new Pool({
      connectionString: getDatabaseUrl(),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return globalForDb.folioPgPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}

export type FolioDatabase = ReturnType<typeof getDb>;
