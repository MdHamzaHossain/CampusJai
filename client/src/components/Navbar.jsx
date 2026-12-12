// The floating glass bar at the top of every page.
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LuCalendarDays, LuCalendarHeart, LuGraduationCap, LuPlus, LuSun, LuMoon, LuLogOut, LuShield,
} from "react-icons/lu";
import NotificationBell from "./NotificationBell.jsx";
import { useAuth } from "../lib/auth.jsx";
import { universityColor } from "../lib/colors.js";

function initials(name) {
  return name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export default function Navbar({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="navbar glass">
      <Link to="/" className="logo">
        <img src="/favicon.svg" alt="" />
        <span className="logo-text">Campus<em>Jai</em></span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>
          <LuCalendarDays /> <span>All events</span>
        </NavLink>
        {user && (
          <NavLink to="/my-events">
            <LuCalendarHeart /> <span>My events</span>
          </NavLink>
        )}
        {user && user.role !== "admin" && (
          <NavLink to="/university">
            <LuGraduationCap /> <span>My university</span>
          </NavLink>
        )}
        {user && user.role === "admin" && (
          <NavLink to="/admin">
            <LuShield /> <span>Admin</span>
          </NavLink>
        )}
      </nav>

      <div className="nav-right">
        {user && user.role !== "admin" && (
          <Link to="/events/new" className="btn btn-primary btn-small">
            <LuPlus /> <span className="hide-small">New event</span>
          </Link>
        )}
        <button className="icon-btn" onClick={onToggleTheme} aria-label="Switch theme">
          {theme === "dark" ? <LuSun /> : <LuMoon />}
        </button>
        {user ? (
          <>
            <NotificationBell />
            <div className="user-pill">
              <span className="avatar" style={{ background: universityColor(user.universityId) }}>
                {initials(user.name)}
              </span>
              <span className="who">
                {user.name}
                <small>{user.university ? `${user.university.shortName} · ${user.department}` : user.role === "admin" ? "Admin" : user.department}</small>
              </span>
              <button className="icon-btn" onClick={handleLogout} aria-label="Log out" style={{ width: 30, height: 30 }}>
                <LuLogOut />
              </button>
            </div>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary btn-small">Log in</Link>
        )}
      </div>
    </header>
  );
}
