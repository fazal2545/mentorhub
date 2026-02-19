import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/sidebar.css";

export default function Sidebar() {
  const { logout } = useAuth();
  const { pathname } = useLocation();

  const navItems = useMemo(
    () => [
      { to: "/dashboard", label: "Dashboard", icon: "📊" },
      { to: "/mentorship", label: "Mentorship", icon: "🎓" },
      { to: "/internships", label: "Internships", icon: "💼" },
      { to: "/chat", label: "Messages", icon: "💬" },
      { to: "/profile", label: "Profile", icon: "👤" },
    ],
    []
  );

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("mh_sidebar_collapsed") === "1";
    } catch {
      return false;
    }
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("mh_sidebar_collapsed", collapsed ? "1" : "0");
    } catch { }
  }, [collapsed]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // ESC closes mobile drawer
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      {/* Mobile open button */}
      <button
        type="button"
        aria-label="Open sidebar"
        onClick={() => setMobileOpen(true)}
        className="mh-mobile-btn"
      >
        ☰
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="mh-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={[
          "mh-sidebar",
          collapsed ? "is-collapsed" : "",
          mobileOpen ? "is-mobile-open" : "",
        ].join(" ")}
        aria-label="Primary"
      >
        <div className="mh-sidebar__top">
          <div className="mh-brand" title="MentorHub">
            <div className="mh-logo" aria-hidden="true">
              MH
            </div>

            {!collapsed && (
              <div className="mh-brand__text">
                <div className="mh-brand__name">MentorHub</div>
                <div className="mh-brand__sub">Career + Mentoring</div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="mh-collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? "➤" : "◀"}
          </button>
        </div>

        <nav className="mh-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              collapsed={collapsed}
            />
          ))}
        </nav>

        <div className="mh-sidebar__footer">
          <button type="button" className="mh-logout" onClick={logout}>
            <span className="mh-icon" aria-hidden="true">
              🚪
            </span>
            {!collapsed && <span>Logout</span>}
          </button>

          {!collapsed && (
            <div className="mh-footer-note">
              <span className="mh-dot" /> Online
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function SidebarLink({ to, icon, label, collapsed }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `mh-item ${isActive ? "is-active" : ""}`}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
    >
      <span className="mh-icon" aria-hidden="true">
        {icon}
      </span>

      {!collapsed && <span className="mh-label">{label}</span>}

      <span className="mh-pill" aria-hidden="true" />
    </NavLink>
  );
}
