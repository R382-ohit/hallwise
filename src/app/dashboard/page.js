import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import Link from "next/link";

const roleContent = {
  STUDENT: {
    label: "Student",
    headline: "Your hall life, at a glance.",
    cards: [
      [
        "Room allotment",
        "Not allotted",
        "Hall and room details will appear here.",
      ],
      ["Current balance", "₹0", "No outstanding charges recorded."],
      ["Open grievances", "0", "You have no grievances awaiting action."],
    ],
    actions: ["View room details", "Review charges", "Raise a grievance"],
  },
  WARDEN: {
    label: "Warden",
    headline: "A clear view of hall operations.",
    cards: [
      ["Occupied rooms", "—", "Occupancy reporting is ready for room data."],
      ["Pending grievances", "0", "No Action Taken Reports are due."],
      ["Monthly expenses", "₹0", "No expenses recorded this month."],
    ],
    actions: ["Manage allotments", "Review grievances", "Record an expense"],
  },
  MESS_MANAGER: {
    label: "Mess manager",
    headline: "Mess accounts without loose ends.",
    cards: [
      [
        "Monthly billing",
        "Not started",
        "Create charges when the billing module opens.",
      ],
      ["Student add-ons", "0", "No add-on charges recorded."],
      ["Open incidents", "0", "No behaviour reports awaiting review."],
    ],
    actions: [
      "Prepare monthly charges",
      "Record an add-on",
      "Raise an incident",
    ],
  },
  STAFF: {
    label: "Staff",
    headline: "Your work record in one place.",
    cards: [
      ["Leave balance", "—", "Leave management is the next staff milestone."],
      ["Upcoming duties", "0", "No duties are currently scheduled."],
      ["Notices", "0", "There are no new staff notices."],
    ],
    actions: ["View duties", "Request leave", "Update profile"],
  },
};

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const content = roleContent[user.role] ?? roleContent.STUDENT;

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div>
          <div className="brand light-brand">
            <span className="brand-mark">H</span>
            <span>Hallwise</span>
          </div>
          <nav className="dashboard-nav" aria-label="Dashboard">
            <Link href="/dashboard" className="active">
              Overview
            </Link>
            
            {user.role === "WARDEN" && (
              <>
                <Link href="/dashboard/rooms">🏢 Rooms</Link>
                <Link href="/dashboard/allotments">🛏️ Allotments</Link>
                <Link href="/dashboard/payments">💰 Payments</Link>
                <Link href="/dashboard/grievances">📢 Grievances</Link>
              </>
            )}

            {user.role === "STUDENT" && (
              <>
                <Link href="/dashboard/rooms">🏢 Rooms</Link>
                <Link href="/dashboard/students">👨‍🎓 Students</Link>
                <Link href="/dashboard/payments">💰 My Payments</Link>
                <Link href="/dashboard/grievances">📢 My Grievances</Link>
              </>
            )}
          </nav>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="logout-button" type="submit">
            Sign out
          </button>
        </form>
      </aside>

      <section className="dashboard-content" id="overview">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">{content.label} workspace</p>
            <h1>{content.headline}</h1>
            <p>Good to see you, {user.name.split(" ")[0]}.</p>
          </div>
          <div className="user-chip">
            <span>{user.name.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.institute_id ?? user.email}</small>
            </div>
          </div>
        </header>

        <div className="status-grid">
          {content.cards.map(([label, value, detail]) => (
            <article className="status-card" key={label}>
              <p>{label}</p>
              <strong>{value}</strong>
              <span>{detail}</span>
            </article>
          ))}
        </div>

        <section className="next-step-card">
          <div>
            <p className="eyebrow">Student panel is here !</p>
            <h2>Your secure workspace is active.</h2>
            <p>
              The next build milestone will connect real room, charge, and
              grievance records to this dashboard.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}
