import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { readableRole } from "../utils/format";

export default function Profile() {
  const { user } = useAuth();
  const dashboard = user?.role === "ADMIN" ? "/admin" : user?.role === "VENDOR" ? "/vendor" : "/bookings";
  const touristLinks = [
    ["/bookings", "Upcoming bookings"],
    ["/itinerary", "Itinerary"],
    ["/flights", "Flights"],
    ["/hotels", "Hotels"],
    ["/favorites", "Favourites"],
    ["/payments", "Payments"],
  ];

  return (
    <section className="page-shell narrow">
      <p className="eyebrow">Profile</p>
      <h1>{user?.name}</h1>
      <div className="profile-panel">
        <span>Email</span><strong>{user?.email}</strong>
        <span>Role</span><strong>{readableRole(user?.role)}</strong>
        <span>Verified</span><strong>{user?.is_verified ? "Yes" : "Pending"}</strong>
      </div>
      <Link className="btn btn-primary" to={dashboard}>Open dashboard</Link>
      {user?.role === "TOURIST" && (
        <div className="admin-links">
          {touristLinks.map(([to, label]) => (
            <Link key={to} to={to}>{label}</Link>
          ))}
        </div>
      )}
    </section>
  );
}
