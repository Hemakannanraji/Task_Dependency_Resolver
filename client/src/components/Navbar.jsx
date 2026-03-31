import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth.js";
import { fetchRequestsCount } from "../services/adminService.js";
import { fetchUnreadCount } from "../services/notificationService.js";

const Navbar = ({ theme, setTheme }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user?.role !== "Admin") return;
    const loadCount = async () => {
      try {
        const { data } = await fetchRequestsCount();
        setPendingCount(data.count || 0);
      } catch (error) {
        setPendingCount(0);
      }
    };
    loadCount();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let timer;
    const loadUnread = async () => {
      try {
        const { data } = await fetchUnreadCount();
        setUnreadCount(data.count || 0);
      } catch (error) {
        setUnreadCount(0);
      }
    };
    loadUnread();
    timer = setInterval(loadUnread, 30000);
    const onUpdate = () => loadUnread();
    window.addEventListener("notifications:updated", onUpdate);
    return () => {
      clearInterval(timer);
      window.removeEventListener("notifications:updated", onUpdate);
    };
  }, [user]);

  const hideThemeToggle =
    location.pathname === "/" || location.pathname === "/login";

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          <span className="section-title">Smart Task</span> Resolver
        </Link>
        <div className="nav-links">
          {!hideThemeToggle && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="theme-toggle"
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {theme === "dark" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="M4.93 4.93l1.41 1.41" />
                  <path d="M17.66 17.66l1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="M4.93 19.07l1.41-1.41" />
                  <path d="M17.66 6.34l1.41-1.41" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="icon"
                  aria-hidden="true"
                >
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                </svg>
              )}
            </button>
          )}
          {user && (
            <>
              <span className="nav-badge">
                {user.role === "Admin" ? "Admin" : user.name}
              </span>
              {user.role === "Admin" && (
                <Link
                  to="/admin"
                  className={`nav-link ${
                    location.pathname === "/admin" ? "active" : ""
                  }`}
                >
                  <span className="row gap-sm">
                    Admin Panel
                  </span>
                </Link>
              )}
              <Link
                to="/dashboard"
                className={`nav-link ${
                  location.pathname === "/dashboard" ? "active" : ""
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/calendar"
                className={`nav-link ${
                  location.pathname === "/calendar" ? "active" : ""
                }`}
              >
                Calendar
              </Link>
              <Link
                to="/dependencies"
                className={`nav-link ${
                  location.pathname === "/dependencies" ? "active" : ""
                }`}
              >
                Dependencies
              </Link>
              <Link
                to="/notifications"
                className={`nav-link ${
                  location.pathname === "/notifications" ? "active" : ""
                }`}
              >
                Notifications
                {unreadCount > 0 && (
                  <span className="count-badge">{unreadCount}</span>
                )}
              </Link>
              {user.role === "Admin" && (
                <Link
                  to="/reports"
                  className={`nav-link ${
                    location.pathname === "/reports" ? "active" : ""
                  }`}
                >
                  Reports
                </Link>
              )}
              {user.role === "Admin" && (
                <Link
                  to="/tasks/new"
                  className="btn btn-warning"
                >
                  New Task
                </Link>
              )}
              <button
                onClick={logout}
                className="btn btn-outline"
              >
                Logout
              </button>
            </>
          )}
          {!user && (
            <Link
              to="/login"
              className="btn btn-outline"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;



