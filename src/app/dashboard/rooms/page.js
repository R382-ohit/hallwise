import { redirect } from "next/navigation";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import RoomTable from "@/components/rooms/RoomTable";

export const metadata = {
  title: "Room Management",
};

export default async function RoomsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  // DEVELOPMENT MODE
  // Allow every logged-in user to access this page.
  // We'll restore Warden-only access before final submission.

  const result = await query(`
    SELECT
      r.id,
      r.room_number,
      r.capacity,
      r.status,
      h.name AS hall_name,
      COUNT(ra.id) FILTER (WHERE ra.status = 'ACTIVE')::int AS occupied
    FROM rooms r
    JOIN halls h
      ON h.id = r.hall_id
    LEFT JOIN room_allocations ra
      ON ra.room_id = r.id
    GROUP BY r.id, h.name
    ORDER BY h.name, r.room_number;
  `);

  const rooms = result.rows.map((room) => ({
    ...room,
    capacity: Number(room.capacity),
    occupied: Number(room.occupied),
  }));

  const totalRooms = rooms.length;

  const fullRooms = rooms.filter(
    (room) => room.occupied >= room.capacity
  ).length;

  const availableRooms = totalRooms - fullRooms;

  return (
    <main
      style={{
        padding: "40px",
        background: "#f5f6f1",
        minHeight: "100vh",
      }}
    >
      <h1
        style={{
          fontSize: "36px",
          marginBottom: "8px",
          color: "#173f34",
        }}
      >
        🏢 Room Management
      </h1>

      <p
        style={{
          color: "#666",
          marginBottom: "30px",
        }}
      >
        View room occupancy and manage student allocations.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          marginBottom: "30px",
        }}
      >
        <StatCard title="Total Rooms" value={totalRooms} />

        <StatCard title="Available Rooms" value={availableRooms} />

        <StatCard title="Full Rooms" value={fullRooms} />
      </div>

      <RoomTable rooms={rooms} />
    </main>
  );
}

function StatCard({ title, value }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "14px",
        border: "1px solid #ddd",
        padding: "20px",
      }}
    >
      <p
        style={{
          margin: 0,
          color: "#777",
          fontSize: "15px",
        }}
      >
        {title}
      </p>

      <h2
        style={{
          marginTop: "10px",
          marginBottom: 0,
          fontSize: "36px",
          color: "#173f34",
        }}
      >
        {value}
      </h2>
    </div>
  );
}