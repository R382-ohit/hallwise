import Link from "next/link";
import { redirect } from "next/navigation";
import RegistrationForm from "@/components/RegistrationForm";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Student registration | Hallwise",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="registration-shell">
      <header className="simple-header">
        <Link className="brand" href="/">
          <span className="brand-mark">H</span>
          <span>Hallwise</span>
        </Link>
        <Link className="text-link" href="/">Already registered? Sign in</Link>
      </header>

      <section className="registration-grid">
        <div className="registration-copy">
          <p className="eyebrow">Student onboarding</p>
          <h1>Start your hall profile.</h1>
          <p>
            Register with your official institutional email. Room allotment and
            financial records will be added by authorized hall staff.
          </p>
          <div className="privacy-note">
            <strong>Privacy by design</strong>
            <span>
              We collect only the details needed to establish your profile. Identity
              documents and photographs will be added later through a protected upload flow.
            </span>
          </div>
        </div>
        <div className="registration-card">
          <RegistrationForm />
        </div>
      </section>
    </main>
  );
}
