import { redirect } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function StudentProfile({ params }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const { id } = await params;

  const studentResult = await query(
    `
    SELECT
      id,
      name,
      email,
      institute_id,
      contact_number,
      permanent_address
    FROM users
    WHERE id = $1
      AND role='STUDENT';
    `,
    [id]
  );

  if (studentResult.rows.length === 0) {
    redirect("/dashboard/students");
  }

  const student = studentResult.rows[0];

  const currentRoom = await query(
    `
    SELECT
      h.name AS hall_name,
      r.room_number
    FROM room_allocations ra
    JOIN rooms r
      ON r.id = ra.room_id
    JOIN halls h
      ON h.id = r.hall_id
    WHERE
      ra.student_id = $1
      AND ra.status='ACTIVE'
    LIMIT 1;
    `,
    [id]
  );

  const history = await query(
    `
    SELECT
      h.name AS hall_name,
      r.room_number,
      ra.starts_on,
      ra.ends_on,
      ra.status
    FROM room_allocations ra
    JOIN rooms r
      ON r.id = ra.room_id
    JOIN halls h
      ON h.id = r.hall_id
    WHERE ra.student_id=$1
    ORDER BY ra.starts_on DESC;
    `,
    [id]
  );

  return (
    <main
      style={{
        padding: "40px",
        maxWidth: "1000px",
        margin: "auto",
      }}
    >
      <Link href="/dashboard/students">
        ← Back to Students
      </Link>

      <h1 style={{ marginTop: "20px" }}>
        👨‍🎓 {student.name}
      </h1>

      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "12px",
          border: "1px solid #ddd",
          marginTop: "25px",
        }}
      >
        <h2>Student Information</h2>

        <p><strong>Institute ID:</strong> {student.institute_id}</p>

        <p><strong>Email:</strong> {student.email}</p>

        <p><strong>Phone:</strong> {student.contact_number || "-"}</p>

        <p><strong>Address:</strong> {student.permanent_address || "-"}</p>

        <hr style={{ margin: "20px 0" }} />

        <h2>Current Room</h2>

        {currentRoom.rows.length === 0 ? (
          <p>Not allotted.</p>
        ) : (
          <p>
            {currentRoom.rows[0].hall_name} Hall · Room{" "}
            {currentRoom.rows[0].room_number}
          </p>
        )}
      </div>

      <div
        style={{
          marginTop: "30px",
          background: "white",
          borderRadius: "12px",
          border: "1px solid #ddd",
          overflow: "hidden",
        }}
      >
        <h2 style={{ padding: "20px" }}>
          Allocation History
        </h2>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead
            style={{
              background: "#173f34",
              color: "white",
            }}
          >
            <tr>
              <th style={th}>Hall</th>
              <th style={th}>Room</th>
              <th style={th}>Start</th>
              <th style={th}>End</th>
              <th style={th}>Status</th>
            </tr>
          </thead>

          <tbody>
            {history.rows.map((item, index) => (
              <tr key={index}>
                <td style={td}>{item.hall_name}</td>
                <td style={td}>{item.room_number}</td>
                <td style={td}>{String(item.starts_on).slice(0, 10)}</td>
                <td style={td}>
                  {item.ends_on
                    ? String(item.ends_on).slice(0, 10)
                    : "-"}
                </td>
                <td style={td}>{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

const th = {
  padding: "14px",
  textAlign: "left",
};

const td = {
  padding: "14px",
  borderBottom: "1px solid #eee",
};