import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error(
    'DATABASE_URL is not set. Copy .env.example to .env.local and set DATABASE_URL.',
  );
}

// Pool is safe across hot reloads thanks to globalThis caching in dev.
const globalForDb = globalThis as unknown as { pool?: Pool };
const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: url,
    // Neon and most managed providers need TLS; local Postgres usually doesn't.
    // Enable SSL automatically if the URL asks for it.
    ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
  });
if (process.env.NODE_ENV !== 'production') globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
export type DB = typeof db;
