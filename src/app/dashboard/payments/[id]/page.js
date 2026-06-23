import Script from "next/script";
import Link from "next/link";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import PayNowButton from "@/components/PayNowButton";

export default async function StudentPaymentPage({ params }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const isManager = user.email === "rohitkumar178.24@kgpian.iitkgp.ac.in";

  const { id } = await params;

  const studentResult = await query(
    `
    SELECT
      id,
      name,
      institute_id,
      email
    FROM users
    WHERE id=$1;
    `,
    [id],
  );

  if (studentResult.rows.length === 0) {
    redirect("/dashboard/payments");
  }

  const student = studentResult.rows[0];

  const dues = await query(
    `
  SELECT
      pd.id,
      pd.title,
      pd.description,
      pd.amount,
      pd.due_date,
      pd.status,

      pr.id AS receipt_id

  FROM payment_dues pd

  LEFT JOIN payment_receipts pr
    ON pr.due_id = pd.id

  WHERE pd.student_id = $1

  ORDER BY
      pd.status,
      pd.due_date;
  `,
    [id],
  );

  const pending = dues.rows.filter((d) => d.status === "PENDING");

  const paid = dues.rows.filter((d) => d.status === "PAID");

  const totalPending = pending.reduce((sum, d) => sum + Number(d.amount), 0);

  return (
    <main
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <Link href="/dashboard/payments">← Back to Payments</Link>
      <h1
        style={{
          marginTop: "20px",
        }}
      >
        💰 Student Payment Profile
      </h1>

      <div
        style={{
          background: "white",
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "30px",
          marginTop: "25px",
        }}
      >
        <h2>{student.name}</h2>

        <p>
          <strong>Institute ID:</strong> {student.institute_id}
        </p>

        <p>
          <strong>Email:</strong> {student.email}
        </p>

        <hr />

        <h2>Pending Dues</h2>

        <form action="/api/payments/mark-paid" method="POST">
          <input type="hidden" name="studentId" value={student.id} />

          {pending.length === 0 ? (
            <p>No pending dues.</p>
          ) : (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr>
                  <th style={th}></th>
                  <th style={th}>Title</th>
                  <th style={th}>Description</th>
                  <th style={th}>Amount</th>
                  <th style={th}>Due Date</th>
                  <th style={th}>Status</th>
                  <th style={th}>Pay</th>
                </tr>
              </thead>

              <tbody>
                {pending.map((due) => (
                  <tr key={due.id}>
                    <td style={td}>
                      <input type="checkbox" name="dueIds" value={due.id} />
                    </td>

                    <td style={td}>{due.title}</td>

                    <td style={td}>{due.description}</td>

                    <td style={td}>₹{due.amount}</td>

                    <td style={td}>
                      {new Date(due.due_date).toLocaleDateString()}
                    </td>

                    <td style={td}>
                      <span
                        style={{
                          background: "#d32f2f",
                          color: "white",
                          padding: "6px 12px",
                          borderRadius: "20px",
                        }}
                      >
                        {due.status}
                      </span>
                    </td>

                    <td style={td}>
                      <PayNowButton dueId={due.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h2
            style={{
              marginTop: "30px",
            }}
          >
            Total Pending : ₹{totalPending}
          </h2>

          {isManager && pending.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: "15px",
                marginTop: "25px",
              }}
            >
              <Link
                href={`/dashboard/payments/new?student=${student.id}`}
                style={button}
              >
                Add Due
              </Link>

              <button type="submit" style={button}>
                Mark Selected Paid
              </button>
            </div>
          )}
        </form>

        <hr
          style={{
            margin: "40px 0",
          }}
        />

        <h2>Paid History</h2>

        {paid.length === 0 ? (
          <p>No completed payments.</p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th style={th}>Title</th>
                <th style={th}>Description</th>
                <th style={th}>Amount</th>
                <th style={th}>Status</th>
                <th style={th}>Receipt</th>
              </tr>
            </thead>

            <tbody>
              {paid.map((due) => (
                <tr key={due.id}>
                  <td style={td}>{due.title}</td>

                  <td style={td}>{due.description}</td>

                  <td style={td}>₹{due.amount}</td>

                  <td style={td}>
                    <span
                      style={{
                        background: "#2e7d32",
                        color: "white",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "13px",
                      }}
                    >
                      PAID
                    </span>
                  </td>

                  <td style={td}>
                    {due.receipt_id ? (
                      <Link
                        href={`/dashboard/payments/receipts/${due.receipt_id}`}
                        style={{
                          background: "#173f34",
                          color: "white",
                          padding: "8px 14px",
                          borderRadius: "8px",
                          textDecoration: "none",
                          fontSize: "14px",
                        }}
                      >
                        View Receipt
                      </Link>
                    ) : (
                      <span style={{ color: "#888" }}>-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}

const button = {
  background: "#173f34",
  color: "white",
  border: "none",
  padding: "12px 20px",
  borderRadius: "8px",
  cursor: "pointer",
  textDecoration: "none",
  fontSize: "15px",
};

const th = {
  padding: "14px",
  textAlign: "left",
  borderBottom: "2px solid #ddd",
};

const td = {
  padding: "14px",
  borderBottom: "1px solid #eee",
};
