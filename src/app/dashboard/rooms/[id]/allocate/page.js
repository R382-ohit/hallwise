import { redirect } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function AllocatePage({ params }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  const { id } = await params;

  const roomResult = await query(
    `
    SELECT
      room_number,
      capacity,
      (
        SELECT COUNT(*)
        FROM room_allocations
        WHERE room_id = rooms.id
        AND status='ACTIVE'
      )::int AS occupied
    FROM rooms
    WHERE id=$1;
    `,
    [id]
  );

  if (roomResult.rows.length === 0) {
    redirect("/dashboard/rooms");
  }

  const room = roomResult.rows[0];

  const students = await query(
    `
    SELECT
      u.id,
      u.name,
      u.institute_id
    FROM users u
    WHERE
      u.role='STUDENT'
      AND NOT EXISTS (
        SELECT 1
        FROM room_allocations ra
        WHERE
          ra.student_id=u.id
          AND ra.status='ACTIVE'
      )
    ORDER BY u.name;
    `
  );

  return (
    <main
      style={{
        padding: "40px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <Link href={`/dashboard/rooms/${id}`}>
        ← Back
      </Link>

      <h1>Allocate Student</h1>

      <p>
        Room <strong>{room.room_number}</strong>
      </p>

      <p>
        Capacity: {room.capacity} | Occupied: {room.occupied}
      </p>

      <hr />

      {students.rows.length === 0 ? (
        <p>No students waiting for allocation.</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "20px",
          }}
        >
          <thead>
            <tr
              style={{
                background: "#173f34",
                color: "white",
              }}
            >
              <th style={th}>Institute ID</th>
              <th style={th}>Student</th>
              <th style={th}>Allocate</th>
            </tr>
          </thead>

          <tbody>
            {students.rows.map((student) => (
              <tr key={student.id}>
                <td style={td}>{student.institute_id}</td>

                <td style={td}>{student.name}</td>

                <td style={td}>
                  <form action="/api/rooms/allocate" method="POST">
                    <input
                      type="hidden"
                      name="studentId"
                      value={student.id}
                    />

                    <input
                      type="hidden"
                      name="roomId"
                      value={id}
                    />

                    <button
                      style={{
                        background: "#173f34",
                        color: "white",
                        border: "none",
                        padding: "8px 18px",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Allocate
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

const th = {
  padding: "12px",
  textAlign: "left",
};

const td = {
  padding: "12px",
  borderBottom: "1px solid #ddd",
};