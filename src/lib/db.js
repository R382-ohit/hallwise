import { Pool } from "pg";

const useSsl = process.env.DATABASE_SSL !== "false";

const pool =
  globalThis.__hallwisePool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000,
    keepAlive: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__hallwisePool = pool;
}

export function query(text, params) {
  return pool.query(text, params);
}