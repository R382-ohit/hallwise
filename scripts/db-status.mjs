import { createClient } from "./db-client.mjs";

const client = createClient();

try {
  await client.connect();
  const database = await client.query(
    "SELECT current_database() AS database, current_user AS database_user",
  );
  const tables = await client.query(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public'
     ORDER BY table_name`,
  );
  const columns = await client.query(
    `SELECT table_name, column_name, data_type, is_nullable
     FROM information_schema.columns
     WHERE table_schema = 'public'
     ORDER BY table_name, ordinal_position`,
  );
  const enumValues = await client.query(
    `SELECT t.typname AS enum_name, e.enumlabel AS value
     FROM pg_type t
     JOIN pg_enum e ON e.enumtypid = t.oid
     ORDER BY t.typname, e.enumsortorder`,
  );
  const userCount = tables.rows.some((row) => row.table_name === "users")
    ? await client.query("SELECT COUNT(*)::int AS count FROM users")
    : { rows: [{ count: 0 }] };

  console.log(
    JSON.stringify(
      {
        connected: true,
        ...database.rows[0],
        tables: tables.rows.map((row) => row.table_name),
        columns: columns.rows,
        enum_values: enumValues.rows,
        user_count: userCount.rows[0].count,
      },
      null,
      2,
    ),
  );
} finally {
  await client.end();
}
