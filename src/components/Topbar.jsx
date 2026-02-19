import { useAuth } from "../context/AuthContext";
import "../styles/Topbar.css";

export default function Topbar() {
  const { user } = useAuth();
  const userName = user?.firstName || user?.name || "User";
  const userRole = user?.role || "Student";
  const avatar = user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`;

  return (
    <header className="topbar" role="banner">
      {/* Left */}
      <div className="topbar-left">
        <div className="search-box">
          <span className="search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            type="text"
            placeholder="Search mentors, internships, chats..."
            aria-label="Search"
          />
        </div>
      </div>

      {/* Right */}
      <div className="topbar-right">
        <button className="icon-btn" type="button" aria-label="Notifications">
          <span aria-hidden="true">🔔</span>
          <span className="notification-dot" aria-hidden="true" />
        </button>

        <div className="user-info">
          <img
            className="user-avatar"
            src={avatar}
            alt="User avatar"
          />
          <div className="user-text">
            <span className="user-name">{userName}</span>
            <span className="user-role">{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
