import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request) {
  try {
    const formData = await request.formData();

    const allocationId = formData.get("allocationId");
    const roomId = formData.get("roomId");

    if (!allocationId || !roomId) {
      return NextResponse.json(
        { error: "Missing allocation information." },
        { status: 400 }
      );
    }

    await query(
      `
      UPDATE room_allocations
      SET
        status = 'ENDED',
        ends_on = CURRENT_DATE
      WHERE id = $1;
      `,
      [allocationId]
    );

    return NextResponse.redirect(
      new URL(`/dashboard/rooms/${roomId}`, request.url)
    );
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        error: err.message,
      },
      {
        status: 500,
      }
    );
  }
}