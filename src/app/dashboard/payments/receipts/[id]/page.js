import Link from "next/link";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Payment Receipt",
};

export default async function ReceiptPage({ params }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  const { id } = await params;

  const result = await query(
    `
    SELECT
        pr.receipt_number,
        pr.transaction_id,
        pr.payment_method,
        pr.amount,
        pr.paid_at,

        pd.title,
        pd.description,

        u.name,
        u.institute_id,
        u.email

    FROM payment_receipts pr

    JOIN payment_dues pd
      ON pd.id = pr.due_id

    JOIN users u
      ON u.id = pd.student_id

    WHERE pr.id = $1;
    `,
    [id],
  );

  if (result.rows.length === 0) {
    redirect("/dashboard/payments");
  }

  const receipt = result.rows[0];

  return (
    <main
      style={{
        maxWidth: "850px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <Link href="/dashboard/payments">← Back to Payments</Link>

      <div
        style={{
          marginTop: "25px",
          background: "white",
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "40px",
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: "30px",
          }}
        >
          <h1
            style={{
              color: "#173f34",
              marginBottom: "8px",
            }}
          >
            HALLWISE
          </h1>

          <h2>PAYMENT RECEIPT</h2>
        </div>

        <hr />

        <table
          style={{
            width: "100%",
            marginTop: "25px",
            borderCollapse: "collapse",
          }}
        >
          <tbody>
            <tr>
              <td style={left}>Receipt Number</td>
              <td style={right}>{receipt.receipt_number}</td>
            </tr>

            <tr>
              <td style={left}>Student</td>
              <td style={right}>{receipt.name}</td>
            </tr>

            <tr>
              <td style={left}>Institute ID</td>
              <td style={right}>{receipt.institute_id}</td>
            </tr>

            <tr>
              <td style={left}>Email</td>
              <td style={right}>{receipt.email}</td>
            </tr>

            <tr>
              <td style={left}>Charge</td>
              <td style={right}>{receipt.title}</td>
            </tr>

            <tr>
              <td style={left}>Description</td>
              <td style={right}>{receipt.description}</td>
            </tr>

            <tr>
              <td style={left}>Amount Paid</td>
              <td
                style={{
                  ...right,
                  color: "#2e7d32",
                  fontWeight: "bold",
                }}
              >
                ₹{receipt.amount}
              </td>
            </tr>

            <tr>
              <td style={left}>Payment Method</td>
              <td style={right}>{receipt.payment_method}</td>
            </tr>

            <tr>
              <td style={left}>Transaction ID</td>
              <td style={right}>{receipt.transaction_id}</td>
            </tr>

            <tr>
              <td style={left}>Payment Date</td>
              <td style={right}>
                {new Date(receipt.paid_at).toLocaleString()}
              </td>
            </tr>

            <tr>
              <td style={left}>Status</td>
              <td style={right}>
                <span
                  style={{
                    background: "#2e7d32",
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "20px",
                  }}
                >
                  PAID
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <hr
          style={{
            margin: "35px 0",
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "15px",
          }}
        >
          <Link
            href="/dashboard/payments"
            style={{
              background: "#173f34",
              color: "white",
              padding: "14px 24px",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: "600",
            }}
          >
            ← Back to Payments
          </Link>
        </div>
      </div>
    </main>
  );
}

const left = {
  padding: "12px",
  fontWeight: "bold",
  width: "35%",
  borderBottom: "1px solid #eee",
};

const right = {
  padding: "12px",
  borderBottom: "1px solid #eee",
};
