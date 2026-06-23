import { redirect } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import UpdateGrievanceForm from "@/components/grievances/UpdateGrievanceForm";

export const metadata = {
  title: "Grievance Details",
};

export default async function GrievanceDetailsPage({ params }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const { id } = await params;

  // Change this to your manager email
  const isManager =
    user.email === "rohitkumar178.24@kgpian.iitkgp.ac.in";

  const grievanceResult = await query(
    `
    SELECT
      g.*,
      u.name AS student_name,
      u.institute_id
    FROM grievances g
    JOIN users u
      ON u.id = g.student_id
    WHERE g.id=$1;
    `,
    [id]
  );

  if (grievanceResult.rows.length === 0) {
    redirect("/dashboard/grievances");
  }

  const grievance = grievanceResult.rows[0];

  const updates = await query(
    `
    SELECT
      gu.id,
      gu.note,
      gu.created_at,
      gu.is_action_taken_report,
      u.name AS author
    FROM grievance_updates gu
    JOIN users u
      ON u.id=gu.author_id
    WHERE grievance_id=$1
    ORDER BY created_at;
    `,
    [id]
  );

  const statusColor = {
    OPEN: "#d32f2f",
    IN_REVIEW: "#f57c00",
    RESOLVED: "#2e7d32",
    CLOSED: "#616161",
  };

  return (
    <main
      style={{
        maxWidth: "950px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <Link
        href="/dashboard/grievances"
        style={{
          color: "#173f34",
          textDecoration: "none",
          fontWeight: "600",
        }}
      >
        ← Back to Grievances
      </Link>

      <h1
        style={{
          marginTop: "20px",
          color: "#173f34",
        }}
      >
        📢 Grievance Details
      </h1>

      <div
        style={{
          marginTop: "25px",
          background: "white",
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "30px",
        }}
      >
        <h2>{grievance.subject}</h2>

        <p>
          <strong>Student :</strong> {grievance.student_name}
        </p>

        <p>
          <strong>Institute ID :</strong> {grievance.institute_id}
        </p>

        <p>
          <strong>Category :</strong> {grievance.category}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginTop: "12px",
          }}
        >
          <strong>Status :</strong>

          <span
            style={{
              display: "inline-block",
              background: statusColor[grievance.status],
              color: "white",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            {grievance.status.replace("_", " ")}
          </span>
        </div>

        <hr
          style={{
            margin: "30px 0",
          }}
        />

        <h3>Description</h3>

        <p
          style={{
            lineHeight: "1.8",
          }}
        >
          {grievance.description}
        </p>
      </div>

      <div
        style={{
          marginTop: "30px",
          background: "white",
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "30px",
        }}
      >
        <h2>Timeline</h2>

        {updates.rows.length === 0 ? (
          <p>No updates yet.</p>
        ) : (
          updates.rows.map((update) => (
            <div
              key={update.id}
              style={{
                borderLeft: "4px solid #173f34",
                paddingLeft: "18px",
                marginBottom: "25px",
              }}
            >
              <strong>{update.author}</strong>

              <p>{update.note}</p>

              {update.is_action_taken_report && (
                <div
                  style={{
                    marginBottom: "8px",
                  }}
                >
                  <span
                    style={{
                      background: "#173f34",
                      color: "white",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "12px",
                    }}
                  >
                    Action Taken Report
                  </span>
                </div>
              )}

              <small>
                {new Date(update.created_at).toLocaleString()}
              </small>
            </div>
          ))
        )}
      </div>

      {isManager && (
        <UpdateGrievanceForm
          grievanceId={grievance.id}
          currentStatus={grievance.status}
        />
      )}
    </main>
  );
}