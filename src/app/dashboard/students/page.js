import Link from "next/link";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
export const metadata = {
  title: "Students",
};

export default async function StudentsPage({ searchParams }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const search = (await searchParams)?.search?.trim() || "";

  // ---------- Statistics ----------

  const stats = await query(`
SELECT
(
    SELECT COUNT(*)
    FROM users
    WHERE role='STUDENT'
)::int AS total_students,

(
    SELECT COUNT(*)
    FROM room_allocations
    WHERE status='ACTIVE'
)::int AS allotted_students;
`);

  const totalStudents = stats.rows[0].total_students;
  const allottedStudents = stats.rows[0].allotted_students;
  const waitingStudents = totalStudents - allottedStudents;

  // ---------- Student List ----------

  const result = await query(
    `
    SELECT
      u.id,
      u.name,
      u.email,
      u.institute_id,

      h.name AS hall_name,
      r.room_number,

      CASE
        WHEN ra.id IS NULL
        THEN 'Not Allotted'
        ELSE 'Allotted'
      END AS allocation_status

    FROM users u

    LEFT JOIN room_allocations ra
      ON ra.student_id=u.id
      AND ra.status='ACTIVE'

    LEFT JOIN rooms r
      ON r.id=ra.room_id

    LEFT JOIN halls h
      ON h.id=r.hall_id

    WHERE
      u.role='STUDENT'

      AND
      (
        $1=''
        OR LOWER(u.name)
          LIKE LOWER('%' || $1 || '%')
        OR LOWER(u.institute_id)
          LIKE LOWER('%' || $1 || '%')
      )

    ORDER BY u.name;
    `,
    [search],
  );

  const students = result.rows;

  return (
    <main
      style={{
        padding: "40px",
      }}
    >
      <h1
        style={{
          fontSize: "38px",
          marginBottom: "8px",
        }}
      >
        👨‍🎓 Student Management
      </h1>

      <p
        style={{
          color: "#666",
          marginBottom: "30px",
        }}
      >
        Search and manage all registered students.
      </p>

      {/* ---------- Statistics ---------- */}

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "35px",
        }}
      >
        <StatCard title="Total Students" value={totalStudents} />

        <StatCard title="Allotted" value={allottedStudents} />

        <StatCard title="Waiting" value={waitingStudents} />
      </div>

      {/* ---------- Search ---------- */}

      <form
        method="GET"
        style={{
          display: "flex",
          gap: "15px",
          marginBottom: "25px",
        }}
      >
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by name or institute ID..."
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />

        <button
          style={{
            background: "#173f34",
            color: "white",
            border: "none",
            padding: "12px 22px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Search
        </button>

        <Link
          href="/dashboard/students"
          style={{
            background: "#ddd",
            color: "#111",
            padding: "12px 18px",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          Clear
        </Link>
      </form>

      {/* ---------- Table ---------- */}

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "white",
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid #ddd",
        }}
      >
        <thead
          style={{
            background: "#173f34",
            color: "white",
          }}
        >
          <tr>
            <th style={th}>Institute ID</th>
            <th style={th}>Name</th>
            <th style={th}>Hall</th>
            <th style={th}>Room</th>
            <th style={th}>Status</th>
            <th style={th}>Action</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                style={{
                  padding: "40px",
                  textAlign: "center",
                }}
              >
                No students found.
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student.id}>
                <td style={td}>{student.institute_id}</td>

                <td style={td}>{student.name}</td>

                <td style={td}>{student.hall_name ?? "-"}</td>

                <td style={td}>{student.room_number ?? "-"}</td>

                <td style={td}>
                  <span
                    style={{
                      background:
                        student.allocation_status === "Allotted"
                          ? "#2e7d32"
                          : "#d32f2f",
                      color: "white",
                      padding: "6px 12px",
                      borderRadius: "20px",
                    }}
                  >
                    {student.allocation_status}
                  </span>
                </td>

                <td style={td}>
                  <Link
                    href={`/dashboard/students/${student.id}`}
                    style={{
                      background: "#173f34",
                      color: "white",
                      padding: "8px 14px",
                      borderRadius: "8px",
                      textDecoration: "none",
                    }}
                  >
                    View Profile
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </main>
  );
}

function StatCard({ title, value }) {
  return (
    <div
      style={{
        flex: 1,
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        border: "1px solid #ddd",
      }}
    >
      <div
        style={{
          color: "#777",
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: "34px",
          fontWeight: "bold",
          color: "#173f34",
          marginTop: "10px",
        }}
      >
        {value}
      </div>
    </div>
  );
}

const th = {
  padding: "16px",
  textAlign: "left",
};

const td = {
  padding: "16px",
  borderBottom: "1px solid #eee",
};
