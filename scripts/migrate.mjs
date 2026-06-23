import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "./db-client.mjs";

const migrationPath = resolve("database/001_initial_schema.sql");
const migration = await readFile(migrationPath, "utf8");
const client = createClient();

try {
  await client.connect();
  await client.query(migration);
  console.log("Database migration completed successfully.");
} finally {
  await client.end();
}
