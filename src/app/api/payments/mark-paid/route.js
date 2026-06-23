import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.redirect(
        new URL("/", request.url)
      );
    }

    if (
      user.email !==
      "rohitkumar178.24@kgpian.iitkgp.ac.in"
    ) {
      return NextResponse.redirect(
        new URL("/dashboard", request.url)
      );
    }

    const formData = await request.formData();

    const studentId = formData.get("studentId");

    const dueIds = formData.getAll("dueIds");

    if (dueIds.length === 0) {
      return NextResponse.redirect(
        new URL(
          `/dashboard/payments/${studentId}`,
          request.url
        )
      );
    }

    // Fetch selected dues
    const dues = await query(
      `
      SELECT
        id,
        amount
      FROM payment_dues
      WHERE id = ANY($1::uuid[]);
      `,
      [dueIds]
    );

    // Mark dues as paid
    await query(
      `
      UPDATE payment_dues
      SET
        status='PAID',
        updated_at=NOW()
      WHERE id = ANY($1::uuid[]);
      `,
      [dueIds]
    );

    // Generate one receipt for each due
    for (const due of dues.rows) {
      const receiptNumber =
        "REC-" +
        Date.now() +
        "-" +
        Math.floor(Math.random() * 1000);

      await query(
        `
        INSERT INTO payment_receipts
        (
          due_id,
          receipt_number,
          transaction_id,
          payment_method,
          amount,
          paid_at
        )
        VALUES
        (
          $1,
          $2,
          $3,
          $4,
          $5,
          NOW()
        );
        `,
        [
          due.id,
          receiptNumber,
          "MANUAL-" + Date.now(),
          "MANUAL",
          due.amount,
        ]
      );
    }

    return NextResponse.redirect(
      new URL(
        `/dashboard/payments/${studentId}`,
        request.url
      )
    );
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
}