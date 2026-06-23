import { redirect } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function TransferPage({ params }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const { id } = await params;

  // Current room
  const roomResult = await query(
    `
    SELECT
      id,
      room_number,
      hall_id
    FROM rooms
    WHERE id=$1;
    `,
    [id]
  );

  if (roomResult.rows.length === 0) {
    redirect("/dashboard/rooms");
  }

  const room = roomResult.rows[0];

  // Students currently inside room
  const students = await query(
    `
    SELECT
      ra.id AS allocation_id,
      u.id,
      u.name,
      u.institute_id
    FROM room_allocations ra
    JOIN users u
      ON u.id=ra.student_id
    WHERE
      ra.room_id=$1
      AND ra.status='ACTIVE'
    ORDER BY u.name;
    `,
    [id]
  );

  // Destination rooms
  const rooms = await query(
    `
    SELECT
      r.id,
      r.room_number,
      r.capacity,
      (
        SELECT COUNT(*)
        FROM room_allocations ra
        WHERE
          ra.room_id=r.id
          AND ra.status='ACTIVE'
      )::int AS occupied
    FROM rooms r
    WHERE r.id <> $1
    ORDER BY room_number;
    `,
    [id]
  );

  return (
    <main
      style={{
        maxWidth: "1100px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <Link href={`/dashboard/rooms/${id}`}>
        ← Back
      </Link>

      <h1>Transfer Student</h1>

      <h3>Current Room : {room.room_number}</h3>

      {students.rows.length === 0 ? (
        <p>No students in this room.</p>
      ) : (
        students.rows.map((student) => (
          <form
            key={student.id}
            action="/api/rooms/transfer"
            method="POST"
            style={{
              border: "1px solid #ddd",
              padding: "20px",
              borderRadius: "12px",
              marginBottom: "20px",
              background: "white",
            }}
          >
            <h3>{student.name}</h3>

            <p>{student.institute_id}</p>

            <input
              type="hidden"
              name="allocationId"
              value={student.allocation_id}
            />

            <input
              type="hidden"
              name="studentId"
              value={student.id}
            />

            <select
              name="destinationRoom"
              required
              style={{
                padding: "10px",
                width: "300px",
              }}
            >
              <option value="">Choose destination room</option>

              {rooms.rows.map((room) => {
                const vacant =
                  Number(room.capacity) - Number(room.occupied);

                return (
                  <option
                    key={room.id}
                    value={room.id}
                    disabled={vacant <= 0}
                  >
                    Room {room.room_number} ({vacant} vacant)
                  </option>
                );
              })}
            </select>

            <br />
            <br />

            <button
              style={{
                background: "#173f34",
                color: "white",
                border: "none",
                padding: "10px 18px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Transfer
            </button>
          </form>
        ))
      )}
    </main>
  );
}