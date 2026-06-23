import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(request) {
  try {
    const formData = await request.formData();

    const allocationId = formData.get("allocationId");
    const studentId = formData.get("studentId");
    const destinationRoom = formData.get("destinationRoom");

    if (!allocationId || !studentId || !destinationRoom) {
      return NextResponse.json(
        {
          error: "Missing data",
        },
        {
          status: 400,
        }
      );
    }

    // Destination room

    const roomResult = await query(
      `
      SELECT
        capacity,
        (
          SELECT COUNT(*)
          FROM room_allocations
          WHERE
            room_id=$1
            AND status='ACTIVE'
        )::int AS occupied
      FROM rooms
      WHERE id=$1;
      `,
      [destinationRoom]
    );

    const room = roomResult.rows[0];

    if (!room) {
      return NextResponse.json(
        {
          error: "Room not found",
        },
        {
          status: 404,
        }
      );
    }

    if (Number(room.occupied) >= Number(room.capacity)) {
      return NextResponse.json(
        {
          error: "Destination room is full.",
        },
        {
          status: 400,
        }
      );
    }

    // End previous allocation

    await query(
      `
      UPDATE room_allocations
      SET
        status='ENDED',
        ends_on=CURRENT_DATE
      WHERE id=$1;
      `,
      [allocationId]
    );

    // Create new allocation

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
      [
        studentId,
        destinationRoom,
      ]
    );

    return NextResponse.redirect(
      new URL(
        `/dashboard/rooms/${destinationRoom}`,
        request.url
      )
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