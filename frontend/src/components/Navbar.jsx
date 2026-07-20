import { NavLink, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor" : "/profile";

  const onLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-mark">TL</span>
        <span>TasteLocal</span>
      </Link>
      <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen((value) => !value)}>
        <span />
        <span />
        <span />
      </button>
      <nav id="primary-navigation" className={`nav-links ${open ? "is-open" : ""}`} aria-label="Primary navigation">
        <NavLink to="/" onClick={closeMenu}>Home</NavLink>
        <NavLink to="/about" onClick={closeMenu}>About</NavLink>
        <NavLink to="/explore" onClick={closeMenu}>Explore</NavLink>
        {isAuthenticated && role === "TOURIST" && <NavLink to="/flights" onClick={closeMenu}>Flights</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/hotels" onClick={closeMenu}>Hotels</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/attractions" onClick={closeMenu}>Attractions</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/itinerary" onClick={closeMenu}>Itinerary</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/checkout" onClick={closeMenu}>Checkout</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/favorites" onClick={closeMenu}>Favorites</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/payments" onClick={closeMenu}>Payments</NavLink>}
        {isAuthenticated && role === "TOURIST" && <NavLink to="/book-table" onClick={closeMenu}>Book Table</NavLink>}
        {isAuthenticated && <NavLink to={dashboardPath} onClick={closeMenu}>Dashboard</NavLink>}
        {isAuthenticated && role === "VENDOR" && (
          <NavLink to="/vendor/profile" onClick={closeMenu}>
            Vendor Profile
          </NavLink>
        )}

      </nav>
      <div className={`nav-actions ${open ? "is-open" : ""}`}>
        {isAuthenticated ? (
          <>
            <Link className="profile-chip" to="/profile" onClick={closeMenu}>{user?.name}</Link>
            <button className="btn btn-ghost" type="button" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link className="btn btn-ghost" to="/login" onClick={closeMenu}>Login</Link>
            <Link className="btn btn-primary" to="/register" onClick={closeMenu}>Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
