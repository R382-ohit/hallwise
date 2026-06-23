import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession } from "@/lib/session";
import { normalizeEmail, validateRegistration } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json();
    const validationError = validateRegistration(body);

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const email = normalizeEmail(body.email);
    const passwordHash = await bcrypt.hash(body.password, 12);
    const result = await query(
      `INSERT INTO users
        (role, status, institute_id, name, email, password_hash, contact_number, permanent_address)
       VALUES ('STUDENT', 'ACTIVE', $1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        body.instituteId.trim().toUpperCase(),
        body.name.trim(),
        email,
        passwordHash,
        body.contactNumber.trim(),
        body.permanentAddress.trim(),
      ],
    );

    await createSession(result.rows[0].id);
    return NextResponse.json(
      { ok: true, redirectTo: "/dashboard" },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration failed", error);
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "That email or institute ID is already registered." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "We could not create your account. Please try again." },
      { status: 500 },
    );
  }
}
