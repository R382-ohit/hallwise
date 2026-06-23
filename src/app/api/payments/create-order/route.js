import { NextResponse } from "next/server";
import razorpay from "@/lib/razorpay";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { dueId } = await request.json();

    if (!dueId) {
      return NextResponse.json(
        { error: "Due ID is required." },
        { status: 400 },
      );
    }

    const result = await query(
      `
      SELECT
          pd.id,
          pd.amount,
          pd.title,
          pd.status,
          u.name,
          u.email
      FROM payment_dues pd

      JOIN users u
        ON u.id = pd.student_id

      WHERE pd.id = $1;
      `,
      [dueId],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Payment due not found." },
        { status: 404 },
      );
    }

    const due = result.rows[0];

    if (due.status === "PAID") {
      return NextResponse.json(
        { error: "This due has already been paid." },
        { status: 400 },
      );
    }

    const order = await razorpay.orders.create({
      amount: Math.round(Number(due.amount) * 100),
      currency: "INR",
      receipt: due.id,
      payment_capture: true,
      notes: {
        dueId: due.id,
        studentName: due.name,
      },
    });

    return NextResponse.json({
      success: true,
      order,
      student: {
        name: due.name,
        email: due.email,
      },
    });
  } catch (error) {
    console.error("RAZORPAY CREATE ORDER ERROR");
    console.error(error);
    console.error(error?.error);
    console.error(error?.description);
    console.error(error?.stack);

    return NextResponse.json(
      {
        error: "Unable to create Razorpay order.",
      },
      {
        status: 500,
      },
    );
  }
}
