import { createClient } from "./db-client.mjs";

const client = createClient();

try {
  await client.connect();

  await client.query("BEGIN");

  const hall = await client.query(`
    INSERT INTO halls(name, code)
    VALUES ('Patel Hall', 'PATEL')
    ON CONFLICT (code)
    DO UPDATE SET name = EXCLUDED.name
    RETURNING id;
  `);

  const hallId = hall.rows[0].id;

  const rooms = [
    ["101", 2],
    ["102", 2],
    ["103", 3],
    ["104", 1],
    ["105", 2],
    ["106", 3],
    ["107", 2],
    ["108", 1],
  ];

  for (const [roomNumber, capacity] of rooms) {
    await client.query(
      `
      INSERT INTO rooms(hall_id, room_number, capacity)
      VALUES ($1, $2, $3)
      ON CONFLICT (hall_id, room_number)
      DO NOTHING;
      `,
      [hallId, roomNumber, capacity]
    );
  }

  await client.query("COMMIT");

  console.log("✅ Seed completed successfully.");
} catch (err) {
  await client.query("ROLLBACK");
  console.error(err);
} finally {
  await client.end();
}