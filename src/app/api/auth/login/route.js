import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession } from "@/lib/session";
import { normalizeEmail, validateLogin } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json();
    const validationError = validateLogin(body);

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const email = normalizeEmail(body.email);
    const result = await query(
      `SELECT id, name, email, password_hash, role, status
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [email],
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(body.password, user.password_hash))) {
      return NextResponse.json(
        { error: "The email or password is incorrect." },
        { status: 401 },
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "This account is awaiting approval or has been disabled." },
        { status: 403 },
      );
    }

    await createSession(user.id);
    return NextResponse.json({ ok: true, redirectTo: "/dashboard" });
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json(
      { error: "We could not sign you in right now. Please try again." },
      { status: 500 },
    );
  }
}
