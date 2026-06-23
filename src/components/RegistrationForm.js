"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegistrationForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setPending(true);

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));

    if (password !== form.get("confirmPassword")) {
      setError("Passwords do not match.");
      setPending(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(Object.fromEntries(form)),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Unable to create your account.");
        return;
      }

      router.replace(data.redirectTo);
      router.refresh();
    } catch {
      setError("The server could not be reached. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="registration-form" onSubmit={handleSubmit}>
      <div className="form-heading compact">
        <p className="eyebrow">Create account</p>
        <h2>Your student details</h2>
      </div>

      {error && (
        <p className="form-alert" role="alert">
          {error}
        </p>
      )}

      <div className="field-grid">
        <label className="field-wide">
          <span>Full name</span>
          <input
            autoComplete="name"
            name="name"
            minLength={2}
            required
          />
        </label>

        <label>
          <span>Institute ID</span>
          <input
            name="instituteId"
            placeholder="22EE10001"
            required
          />
        </label>

        <label>
          <span>Contact number</span>
          <input
            autoComplete="tel"
            inputMode="numeric"
            name="contactNumber"
            placeholder="10 digits"
            required
          />
        </label>

        <label className="field-wide">
          <span>Official email</span>
          <input
            autoComplete="email"
            name="email"
            type="email"
            placeholder="name@institution.ac.in"
            required
          />
        </label>

        <label>
          <span>Password</span>
          <input
            autoComplete="new-password"
            minLength={8}
            name="password"
            type="password"
            required
          />
        </label>

        <label>
          <span>Confirm password</span>
          <input
            autoComplete="new-password"
            minLength={8}
            name="confirmPassword"
            type="password"
            required
          />
        </label>

        <div
          style={{
            gridColumn: "1 / -1",
            marginTop: "-8px",
            marginBottom: "10px",
            fontSize: "13px",
            color: "#666",
          }}
        >
          Use at least 8 characters, including letters, at least one number,
          and two special characters.
        </div>

        <label className="field-wide">
          <span>Permanent address</span>
          <textarea
            name="permanentAddress"
            rows={3}
            required
          />
        </label>
      </div>

      <button
        className="primary-button"
        disabled={pending}
        type="submit"
      >
        {pending ? "Creating profile…" : "Create student profile"}
      </button>

      <p className="terms-copy">
        By continuing, you confirm that these details are accurate and belong
        to you.
      </p>
    </form>
  );
}