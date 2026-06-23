import dotenv from "dotenv";
import pg from "pg";

const { Client } = pg;
dotenv.config({ path: ".env.local", quiet: true });

export function createClient() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local.");
  }

  return new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
  });
}
