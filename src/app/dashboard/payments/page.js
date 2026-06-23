import Link from "next/link";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Payment Management",
};

export default async function PaymentsPage({ searchParams }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const isManager = user.email === "rohitkumar178.24@kgpian.iitkgp.ac.in";

  const search = (await searchParams)?.search?.trim() || "";

  // -------------------------
  // Dashboard Statistics
  // -------------------------

  const stats = await query(`
      SELECT
        COUNT(*)::int AS total_dues,

        COUNT(*)
        FILTER (WHERE status='PENDING')::int
        AS pending_dues,

        COUNT(*)
        FILTER (WHERE status='PAID')::int
        AS paid_dues,

        COALESCE(
            SUM(amount)
            FILTER (WHERE status='PAID'),
            0
        )::numeric
        AS total_collection

      FROM payment_dues;
  `);

  const summary = stats.rows[0];

  // -------------------------
  // Student Summary
  // -------------------------

  const result = await query(
    `
    SELECT

        u.id,

        u.name,

        u.institute_id,

        COUNT(pd.id)
        FILTER
        (
            WHERE pd.status='PENDING'
        )::int
        AS pending_dues,

        COALESCE
        (
            SUM(pd.amount)
            FILTER
            (
                WHERE pd.status='PENDING'
            ),
            0
        )::numeric
        AS total_due

    FROM users u

    LEFT JOIN payment_dues pd
    ON pd.student_id=u.id

    WHERE

        u.role='STUDENT'

    AND

    (
        $1=''

        OR

        LOWER(u.name)
        LIKE LOWER('%' || $1 || '%')

        OR

        LOWER(u.institute_id)
        LIKE LOWER('%' || $1 || '%')
    )

    GROUP BY

        u.id,
        u.name,
        u.institute_id

    ORDER BY

        u.name;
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "38px",
              marginBottom: "10px",
            }}
          >
            💰 Payment Management
          </h1>

          <p
            style={{
              color: "#666",
            }}
          >
            View and manage all student payments.
          </p>
        </div>

        {isManager && (
          <Link
            href="/dashboard/payments/new"
            style={{
              background: "#173f34",
              color: "white",
              padding: "12px 22px",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: "600",
            }}
          >
            + Add Due
          </Link>
        )}
      </div>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "35px",
        }}
      >
        <StatCard title="Total Dues" value={summary.total_dues} />

        <StatCard title="Pending" value={summary.pending_dues} />

        <StatCard title="Paid" value={summary.paid_dues} />

        <StatCard title="Collection" value={`₹${summary.total_collection}`} />
      </div>

      <form
        method="GET"
        style={{
          display: "flex",
          gap: "15px",
          marginBottom: "30px",
        }}
      >
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by student or institute ID..."
          style={{
            flex: 1,
            padding: "12px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          style={{
            background: "#173f34",
            color: "white",
            border: "none",
            padding: "12px 20px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Search
        </button>

        <Link
          href="/dashboard/payments"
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

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "white",
          border: "1px solid #ddd",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <thead
          style={{
            background: "#173f34",
            color: "white",
          }}
        >
          <tr>
            <th style={th}>Student</th>
            <th style={th}>Institute ID</th>
            <th style={th}>Pending Dues</th>
            <th style={th}>Total Due</th>
            <th style={th}>Action</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td
                colSpan={5}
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
                <td style={td}>{student.name}</td>

                <td style={td}>{student.institute_id}</td>

                <td style={td}>
                  <span
                    style={{
                      background:
                        Number(student.pending_dues) > 0
                          ? "#d32f2f"
                          : "#2e7d32",
                      color: "white",
                      padding: "6px 12px",
                      borderRadius: "20px",
                      fontWeight: "600",
                    }}
                  >
                    {student.pending_dues}
                  </span>
                </td>

                <td
                  style={{
                    ...td,
                    fontWeight: "bold",
                    color:
                      Number(student.total_due) > 0 ? "#d32f2f" : "#2e7d32",
                  }}
                >
                  ₹{student.total_due}
                </td>

                <td style={td}>
                  <Link
                    href={`/dashboard/payments/${student.id}`}
                    style={{
                      background: "#173f34",
                      color: "white",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      textDecoration: "none",
                    }}
                  >
                    View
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
        borderRadius: "12px",
        border: "1px solid #ddd",
        padding: "20px",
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
