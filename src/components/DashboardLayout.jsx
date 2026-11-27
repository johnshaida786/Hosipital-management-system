import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LINKS = {
  patient: [
    ["/patient", "Overview", true],
    ["/patient/doctors", "Find a doctor"],
    ["/patient/book", "Book appointment"],
    ["/patient/appointments", "My appointments"],
    ["/patient/profile", "Profile"],
  ],
  doctor: [
    ["/doctor", "Overview", true],
    ["/doctor/appointments", "My appointments"],
    ["/doctor/patients", "My patients"],
    ["/doctor/availability", "Availability"],
    ["/doctor/profile", "Profile"],
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <span className="brand">CareSlot</span>
          <div className="sidebar-user">
            <strong>{user.role === "doctor" ? `Dr. ${user.name}` : user.name}</strong>
            <span className="text-muted small">{user.role === "doctor" ? "Doctor" : "Patient"}</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {LINKS[user.role].map(([to, label, end]) => (
            <NavLink key={to} to={to} end={Boolean(end)}>{label}</NavLink>
          ))}
        </nav>
        <button className="btn btn-outline-primary btn-sm sidebar-logout" onClick={handleLogout}>Log out</button>
      </aside>
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}
