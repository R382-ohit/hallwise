import { NextResponse } from "next/server";
import crypto from "crypto";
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

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      dueId,
    } = await request.json();

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !dueId
    ) {
      return NextResponse.json(
        { error: "Missing payment details." },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        razorpay_order_id + "|" + razorpay_payment_id
      )
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Signature verification failed." },
        { status: 400 }
      );
    }

    const dueResult = await query(
      `
      SELECT
          id,
          amount,
          student_id
      FROM payment_dues
      WHERE id = $1;
      `,
      [dueId]
    );

    if (dueResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Due not found." },
        { status: 404 }
      );
    }

    const due = dueResult.rows[0];

    await query(
      `
      UPDATE payment_dues
      SET
          status='PAID',
          updated_at=NOW()
      WHERE id=$1;
      `,
      [dueId]
    );

    const receiptNumber =
      "REC-" +
      Date.now() +
      "-" +
      Math.floor(Math.random() * 10000);

    const receipt = await query(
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
          'RAZORPAY',
          $4,
          NOW()
      )
      RETURNING id;
      `,
      [
        dueId,
        receiptNumber,
        razorpay_payment_id,
        due.amount,
      ]
    );

    return NextResponse.json({
      success: true,
      receiptId: receipt.rows[0].id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Payment verification failed.",
      },
      {
        status: 500,
      }
    );
  }
}