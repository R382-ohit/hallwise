import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only Hall Manager can create dues
    if (
      user.email !==
      "rohitkumar178.24@kgpian.iitkgp.ac.in"
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const studentId = formData.get("studentId");
    const title = formData.get("title");
    const description = formData.get("description");
    const amount = Number(formData.get("amount"));
    const dueDate = formData.get("dueDate");

    if (
      !studentId ||
      !title ||
      !amount ||
      !dueDate
    ) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    await query(
      `
      INSERT INTO payment_dues
      (
        student_id,
        title,
        description,
        amount,
        due_date,
        created_by
      )
      VALUES
      ($1,$2,$3,$4,$5,$6)
      `,
      [
        studentId,
        title,
        description,
        amount,
        dueDate,
        user.id,
      ]
    );

    return NextResponse.redirect(
      new URL("/dashboard/payments", request.url)
    );
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { error: "Server Error" },
      { status: 500 }
    );
  }
}