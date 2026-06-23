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

    if (
      user.email !==
      "rohitkumar178.24@kgpian.iitkgp.ac.in"
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();

    const dueIds = body.dueIds;

    if (
      !Array.isArray(dueIds) ||
      dueIds.length === 0
    ) {
      return NextResponse.json(
        { error: "No dues selected." },
        { status: 400 }
      );
    }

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

    return NextResponse.json({
      success: true,
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        error: "Server Error",
      },
      {
        status: 500,
      }
    );
  }
}