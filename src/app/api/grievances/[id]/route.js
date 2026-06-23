import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function PATCH(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only Hall Manager can update grievances
    if (
      user.email !== "rohitkumar178.24@kgpian.iitkgp.ac.in"
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const body = await request.json();

    const { status, note } = body;

    await query(
      `
      UPDATE grievances
      SET
        status=$1,
        updated_at=NOW()
      WHERE id=$2;
      `,
      [status, id]
    );

    if (note && note.trim() !== "") {
      await query(
        `
        INSERT INTO grievance_updates
        (
            grievance_id,
            author_id,
            note,
            is_action_taken_report
        )
        VALUES
        (
            $1,
            $2,
            $3,
            false
        );
        `,
        [
          id,
          user.id,
          note,
        ]
      );
    }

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