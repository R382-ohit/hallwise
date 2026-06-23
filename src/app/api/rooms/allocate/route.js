import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request) {
  try {
    // Read form data instead of JSON
    const formData = await request.formData();

    const studentId = formData.get("studentId");
    const roomId = formData.get("roomId");

    if (!studentId || !roomId) {
      return NextResponse.json(
        { error: "Missing data." },
        { status: 400 }
      );
    }

    // Check room
    const roomResult = await query(
      `
      SELECT
        capacity,
        (
          SELECT COUNT(*)
          FROM room_allocations
          WHERE room_id = $1
          AND status='ACTIVE'
        )::int AS occupied
      FROM rooms
      WHERE id = $1;
      `,
      [roomId]
    );

    if (roomResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Room not found." },
        { status: 404 }
      );
    }

    const room = roomResult.rows[0];

    if (Number(room.occupied) >= Number(room.capacity)) {
      return NextResponse.json(
        { error: "Room is already full." },
        { status: 400 }
      );
    }

    // Check student
    const existing = await query(
      `
      SELECT id
      FROM room_allocations
      WHERE student_id=$1
      AND status='ACTIVE'
      LIMIT 1;
      `,
      [studentId]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Student already allotted." },
        { status: 400 }
      );
    }

    // IMPORTANT:
    // We temporarily use the student ID as allotted_by.
    // Later we'll replace this with the logged-in admin.
    await query(
      `
      INSERT INTO room_allocations
      (
        student_id,
        room_id,
        starts_on,
        allotted_by
      )
      VALUES
      (
        $1,
        $2,
        CURRENT_DATE,
        $1
      );
      `,
      [studentId, roomId]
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