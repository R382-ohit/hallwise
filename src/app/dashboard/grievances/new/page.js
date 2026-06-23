"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewGrievancePage() {
  const router = useRouter();

  const [category, setCategory] = useState("ELECTRICAL");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();

    setLoading(true);

    const res = await fetch("/api/grievances", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        category,
        subject,
        description,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      alert("Unable to submit grievance.");
      return;
    }

    alert("Grievance submitted successfully.");

    router.push("/dashboard/grievances");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f6f1",
        padding: "40px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "700px",
          background: "white",
          padding: "40px",
          borderRadius: "16px",
          border: "1px solid #e5e5e5",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <h1
          style={{
            margin: 0,
            color: "#173f34",
            fontSize: "34px",
          }}
        >
          📢 Raise New Grievance
        </h1>

        <p
          style={{
            color: "#666",
            marginTop: "10px",
            marginBottom: "30px",
            lineHeight: "1.6",
          }}
        >
          Describe your issue clearly. The administration will review your
          grievance and keep you updated on its progress.
        </p>

        <form
          onSubmit={submit}
          style={{
            display: "grid",
            gap: "20px",
          }}
        >
          <label>
            <strong>Category</strong>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={input}
            >
              <option value="ELECTRICAL">⚡ Electrical</option>
              <option value="PLUMBING">🚰 Plumbing</option>
              <option value="INTERNET">🌐 Internet</option>
              <option value="CLEANLINESS">🧹 Cleanliness</option>
              <option value="MESS">🍽️ Mess</option>
              <option value="OTHER">📦 Other</option>
            </select>
          </label>

          <label>
            <strong>Subject</strong>

            <input
              type="text"
              placeholder="Enter grievance subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={input}
              required
            />
          </label>

          <label>
            <strong>Description</strong>

            <textarea
              rows={6}
              placeholder="Describe your issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={input}
              required
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            style={{
              background: "#173f34",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "14px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "0.2s",
            }}
          >
            {loading ? "Submitting..." : "Submit Grievance"}
          </button>
        </form>
      </div>
    </main>
  );
}

const input = {
  width: "100%",
  marginTop: "8px",
  padding: "12px",
  border: "1px solid #ccc",
  borderRadius: "8px",
  fontSize: "15px",
  boxSizing: "border-box",
};