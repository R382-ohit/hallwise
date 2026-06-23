import Link from "next/link";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Grievances",
};

export default async function GrievancesPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const result = await query(`
    SELECT
      g.id,
      g.subject,
      g.category,
      g.status,
      g.created_at,
      u.name AS student_name
    FROM grievances g
    JOIN users u
      ON u.id = g.student_id
    ORDER BY g.created_at DESC;
  `);

  const grievances = result.rows;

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
              margin: 0,
              fontSize: "38px",
            }}
          >
            📢 Grievance Portal
          </h1>

          <p
            style={{
              color: "#666",
            }}
          >
            Raise and track hostel complaints.
          </p>
        </div>

        <Link
          href="/dashboard/grievances/new"
          style={{
            background: "#173f34",
            color: "white",
            padding: "12px 22px",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          + Raise Grievance
        </Link>
      </div>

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
            <th style={th}>Subject</th>
            <th style={th}>Category</th>
            <th style={th}>Status</th>
            <th style={th}>Date</th>
            <th style={th}>Action</th>
          </tr>
        </thead>

        <tbody>
          {grievances.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                style={{
                  padding: "40px",
                  textAlign: "center",
                }}
              >
                No grievances found.
              </td>
            </tr>
          ) : (
            grievances.map((g) => (
              <tr key={g.id}>
                <td style={td}>{g.student_name}</td>

                <td style={td}>{g.subject}</td>

                <td style={td}>{g.category}</td>

                <td style={td}>
                  <span
                    style={{
                      padding: "6px 12px",
                      borderRadius: "20px",
                      color: "white",
                      background:
                        g.status === "OPEN"
                          ? "#d32f2f"
                          : g.status === "IN_REVIEW"
                          ? "#f57c00"
                          : g.status === "RESOLVED"
                          ? "#2e7d32"
                          : "#555",
                    }}
                  >
                    {g.status}
                  </span>
                </td>

                <td style={td}>
                  {new Date(g.created_at).toLocaleDateString()}
                </td>

                <td style={td}>
                  <Link
                    href={`/dashboard/grievances/${g.id}`}
                    style={{
                      background: "#173f34",
                      color: "white",
                      padding: "8px 14px",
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

const th = {
  padding: "16px",
  textAlign: "left",
};

const td = {
  padding: "16px",
  borderBottom: "1px solid #eee",
};