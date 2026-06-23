import Link from "next/link";

export default function RoomTable({ rooms }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid #ddd",
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead
          style={{
            background: "#173f34",
            color: "white",
          }}
        >
          <tr>
            <th style={th}>Hall</th>
            <th style={th}>Room</th>
            <th style={th}>Capacity</th>
            <th style={th}>Occupied</th>
            <th style={th}>Vacant</th>
            <th style={th}>Status</th>
            <th style={th}>Action</th>
          </tr>
        </thead>

        <tbody>
          {rooms.map((room) => {
            const vacant = room.capacity - room.occupied;

            return (
              <tr key={room.id}>
                <td style={td}>{room.hall_name}</td>

                <td style={td}>
                  <strong>{room.room_number}</strong>
                </td>

                <td style={td}>{room.capacity}</td>

                <td style={td}>{room.occupied}</td>

                <td style={td}>
                  <span
                    style={{
                      color: vacant ? "green" : "red",
                      fontWeight: "bold",
                    }}
                  >
                    {vacant}
                  </span>
                </td>

                <td style={td}>{room.status}</td>

                <td style={td}>
                  <Link
                    href={`/dashboard/rooms/${room.id}`}
                    style={{
                      background: "#173f34",
                      color: "white",
                      padding: "8px 14px",
                      borderRadius: "8px",
                      textDecoration: "none",
                    }}
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const th = {
  padding: "14px",
  textAlign: "left",
};

const td = {
  padding: "14px",
  borderBottom: "1px solid #eee",
};