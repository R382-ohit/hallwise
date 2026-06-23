import { createClient } from "./db-client.mjs";

const baseUrl = process.env.APP_URL ?? "http://localhost:3000";
const suffix = Date.now();
const email = `codex-db-test-${suffix}@hallwise.ac.in`;
const client = createClient();
let connected = false;

try {
  await client.connect();
  connected = true;
  const registration = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Database Test Student",
      instituteId: `TEST-${suffix}`,
      email,
      password: "Valid!Password2#",
      contactNumber: "9999999999",
      permanentAddress: "Temporary automated test address",
    }),
  });

  if (registration.status !== 201) {
    throw new Error(`Registration returned ${registration.status}: ${await registration.text()}`);
  }

  const cookie = registration.headers.get("set-cookie")?.split(";", 1)[0];
  if (!cookie) throw new Error("Registration did not create a session cookie.");

  const dashboard = await fetch(`${baseUrl}/dashboard`, {
    headers: { cookie },
    redirect: "manual",
  });
  const html = await dashboard.text();

  if (dashboard.status !== 200 || !html.includes("Database Test Student")) {
    throw new Error(`Authenticated dashboard check failed with ${dashboard.status}.`);
  }

  console.log("Registration, session cookie, and authenticated dashboard all passed.");
} finally {
  if (connected) {
    await client.query("DELETE FROM users WHERE LOWER(email) = $1", [email]);
    await client.end();
  }
}
