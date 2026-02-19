import { NavLink } from "react-router-dom";
import "./SidebarItem.css";

/**
 * SidebarItem
 * Props:
 * - to: string (route)
 * - icon: string | ReactNode (emoji or icon component)
 * - label: string
 * - collapsed: boolean
 * - badge: number | string (optional)
 */
export default function SidebarItem({ to, icon, label, collapsed, badge }) {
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

      {!collapsed && (
        <span className="mh-label-wrap">
          <span className="mh-label">{label}</span>

          {badge !== undefined && badge !== null && badge !== "" && (
            <span className="mh-badge" aria-label={`${label} badge`}>
              {badge}
            </span>
          )}
        </span>
      )}

      {/* active dot */}
      <span className="mh-pill" aria-hidden="true" />
    </NavLink>
  );
}
