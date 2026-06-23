import { redirect } from "next/navigation";
import Link from "next/link";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Add Payment Due",
};

export default async function NewPaymentPage({ searchParams }) {
  const user = await getCurrentUser();

  if (!user) redirect("/");

  if (
    user.email !==
    "rohitkumar178.24@kgpian.iitkgp.ac.in"
  ) {
    redirect("/dashboard/payments");
  }

  const selectedStudent =
    (await searchParams)?.student || "";

  const students = await query(`
    SELECT
      id,
      name,
      institute_id
    FROM users
    WHERE role='STUDENT'
    ORDER BY name;
  `);

  return (
    <main
      style={{
        maxWidth: "700px",
        margin: "50px auto",
        padding: "20px",
      }}
    >
      <Link
        href="/dashboard/payments"
        style={{
          textDecoration: "none",
          color: "#173f34",
          fontWeight: "600",
        }}
      >
        ← Back to Payments
      </Link>

      <h1
        style={{
          marginTop: "20px",
          color: "#173f34",
        }}
      >
        💰 Create New Due
      </h1>

      <form
        action="/api/payments"
        method="POST"
        style={{
          marginTop: "30px",
          background: "white",
          padding: "30px",
          borderRadius: "12px",
          border: "1px solid #ddd",
          display: "grid",
          gap: "20px",
        }}
      >
        <label>
          Student

          <select
            name="studentId"
            required
            defaultValue={selectedStudent}
            style={input}
          >
            <option value="">
              Select Student
            </option>

            {students.rows.map((student) => (
              <option
                key={student.id}
                value={student.id}
              >
                {student.name} ({student.institute_id})
              </option>
            ))}
          </select>
        </label>

        <label>
          Charge Title

          <input
            name="title"
            required
            placeholder="Room Rent"
            style={input}
          />
        </label>

        <label>
          Description

          <textarea
            name="description"
            rows={4}
            placeholder="July Room Rent"
            style={input}
          />
        </label>

        <label>
          Amount

          <input
            type="number"
            name="amount"
            min="1"
            required
            style={input}
          />
        </label>

        <label>
          Due Date

          <input
            type="date"
            name="dueDate"
            required
            style={input}
          />
        </label>

        <button
          style={{
            background: "#173f34",
            color: "white",
            border: "none",
            padding: "14px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Create Due
        </button>
      </form>
    </main>
  );
}

const input = {
  width: "100%",
  marginTop: "8px",
  padding: "12px",
  border: "1px solid #ccc",
  borderRadius: "8px",
};