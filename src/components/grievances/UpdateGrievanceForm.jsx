"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UpdateGrievanceForm({
  grievanceId,
  currentStatus,
}) {
  const router = useRouter();

  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  async function updateGrievance(e) {
    e.preventDefault();

    setLoading(true);

    const res = await fetch(
      `/api/grievances/${grievanceId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          note,
        }),
      }
    );

    setLoading(false);

    if (!res.ok) {
      alert("Unable to update grievance.");
      return;
    }

    alert("Grievance updated successfully.");

    router.refresh();

    setNote("");
  }

  return (
    <form
      onSubmit={updateGrievance}
      style={{
        marginTop: "35px",
        padding: "25px",
        background: "#ffffff",
        border: "1px solid #ddd",
        borderRadius: "12px",
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        Update Grievance
      </h2>

      <label>
        Status

        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value)
          }
          style={input}
        >
          <option value="OPEN">
            OPEN
          </option>

          <option value="IN_REVIEW">
            IN REVIEW
          </option>

          <option value="RESOLVED">
            RESOLVED
          </option>

          <option value="CLOSED">
            CLOSED
          </option>
        </select>
      </label>

      <label
        style={{
          display: "block",
          marginTop: "20px",
        }}
      >
        Update Note

        <textarea
          rows={5}
          value={note}
          onChange={(e) =>
            setNote(e.target.value)
          }
          placeholder="Write an update..."
          style={input}
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        style={{
          marginTop: "20px",
          background: "#173f34",
          color: "white",
          border: 0,
          borderRadius: "8px",
          padding: "12px 22px",
          cursor: "pointer",
        }}
      >
        {loading
          ? "Updating..."
          : "Save Update"}
      </button>
    </form>
  );
}

const input = {
  width: "100%",
  marginTop: "8px",
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  boxSizing: "border-box",
};