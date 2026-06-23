import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/session";

const features = [
  ["Room allotment", "Track hall, room, occupancy, and allotment history."],
  ["Charges & payments", "Keep mess, rent, fine, and payment records together."],
  ["Grievance tracking", "Raise issues and follow every Action Taken Report."],
];

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="auth-shell">
      <section className="intro-panel">
        <Link className="brand" href="/" aria-label="Hallwise home">
          <span className="brand-mark">H</span>
          <span>Hallwise</span>
        </Link>

        <div className="intro-copy">
          <p className="eyebrow">One hall. One reliable record.</p>
          <h1>Hall life, without the paperwork maze.</h1>
          <p className="lede">
            A secure workspace for students and hall teams to coordinate rooms,
            charges, grievances, and day-to-day operations.
          </p>
        </div>

        <div className="feature-list">
          {features.map(([title, description], index) => (
            <article className="feature-item" key={title}>
              <span>0{index + 1}</span>
              <div>
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="form-panel">
        <div className="form-card">
          <div className="form-heading">
            <p className="eyebrow">Welcome back</p>
            <h2>Sign in to your hall</h2>
            <p>Your permissions are loaded automatically from your account.</p>
          </div>
          <LoginForm />
          <p className="form-switch">
            New student? <Link href="/register">Create your account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
