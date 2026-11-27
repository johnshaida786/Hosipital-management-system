import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="site-header">
        <div className="container d-flex align-items-center justify-content-between py-3">
          <Link to="/" className="brand">CareSlot</Link>
          <button className="btn btn-link d-md-none nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            Menu
          </button>
          <nav className={`site-nav ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
            <NavLink to="/" end>Home</NavLink>
            {user ? (
              <>
                <NavLink to={`/${user.role}`}>My dashboard</NavLink>
                <button className="btn btn-outline-primary btn-sm" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <>
                <NavLink to="/register/patient">Patient sign up</NavLink>
                <NavLink to="/register/doctor">Doctor sign up</NavLink>
                <Link to="/login" className="btn btn-primary btn-sm">Log in</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container py-3 text-muted small">CareSlot - a hospital appointment management project.</div>
      </footer>
    </div>
  );
}
