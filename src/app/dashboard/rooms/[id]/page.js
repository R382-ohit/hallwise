import { redirect } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function RoomDetailsPage({ params }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  // IMPORTANT FOR NEXT.JS 16
  const { id } = await params;

  const roomResult = await query(
    `
    SELECT
      r.id,
      r.room_number,
      r.capacity,
      r.status,
      h.name AS hall_name,
      COUNT(ra.id) FILTER (WHERE ra.status='ACTIVE')::int AS occupied
    FROM rooms r
    JOIN halls h
      ON h.id = r.hall_id
    LEFT JOIN room_allocations ra
      ON ra.room_id = r.id
    WHERE r.id = $1
    GROUP BY r.id,h.name;
    `,
    [id],
  );

  if (roomResult.rows.length === 0) {
    redirect("/dashboard/rooms");
  }

  const room = roomResult.rows[0];

  const students = await query(
    `
    SELECT
    ra.id AS allocation_id,
    u.id,
    u.name,
    u.institute_id
    FROM room_allocations ra
    JOIN users u
      ON u.id = ra.student_id
    WHERE
      ra.room_id = $1
      AND ra.status='ACTIVE'
    ORDER BY u.name;
    `,
    [id],
  );

  const buttonStyle = {
    background: "#173f34",
    color: "white",
    border: "none",
    padding: "12px 22px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
  };

  const vacant = Number(room.capacity) - Number(room.occupied);

  return (
    <main style={{ padding: "40px" }}>
      <Link href="/dashboard/rooms">← Back</Link>

      <h1>Room {room.room_number}</h1>

      <p>
        <strong>Hall:</strong> {room.hall_name}
      </p>

      <p>
        <strong>Capacity:</strong> {room.capacity}
      </p>

      <p>
        <strong>Occupied:</strong> {room.occupied}
      </p>

      <p>
        <strong>Vacant:</strong> {vacant}
      </p>

      <hr />

      <h2>Occupants</h2>

      {students.rows.length === 0 ? (
        <p>No students allotted.</p>
      ) : (
        <ul>
          {students.rows.map((student) => (
            <li
              key={student.id}
              style={{
                marginBottom: "12px",
              }}
            >
              {student.name} ({student.institute_id})
              <form
                action="/api/rooms/vacate"
                method="POST"
                style={{
                  display: "inline",
                  marginLeft: "15px",
                }}
              >
                <input
                  type="hidden"
                  name="allocationId"
                  value={student.allocation_id}
                />

                <input type="hidden" name="roomId" value={id} />

                <button
                  style={{
                    marginLeft: "12px",
                    background: "#d32f2f",
                    color: "white",
                    border: "none",
                    padding: "5px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Vacate
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <br />

      <div
        style={{
          marginTop: "40px",
          display: "flex",
          gap: "15px",
        }}
      >
        <Link
          href={`/dashboard/rooms/${id}/allocate`}
          style={{
            background: "#173f34",
            color: "white",
            padding: "12px 22px",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          Allocate Student
        </Link>

        <Link href={`/dashboard/rooms/${id}/transfer`} style={buttonStyle}>
          Transfer Student
        </Link>

        <button
          style={{
            ...buttonStyle,
            background: "#d32f2f",
          }}
        >
          Vacate Room
        </button>
      </div>
    </main>
  );
}
