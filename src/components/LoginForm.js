"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Unable to sign in.");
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
    <form className="stack-form" onSubmit={handleSubmit}>
      {error && <p className="form-alert" role="alert">{error}</p>}
      <label>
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
          autoComplete="current-password"
          minLength={8}
          name="password"
          type="password"
          placeholder="Enter your password"
          required
        />
      </label>
      <div className="form-row">
        <span className="helper-text">Use the credentials issued for your role.</span>
        <button className="link-button" type="button" disabled>
          Forgot password
        </button>
      </div>
      <button className="primary-button" disabled={pending} type="submit">
        {pending ? "Signing in…" : "Sign in securely"}
      </button>
    </form>
  );
}
