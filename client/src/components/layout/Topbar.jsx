
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import "./Topbar.css";

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const userName = user?.name || "Salon Owner";

  const userRole =
    user?.role === "salon_owner" ? "Salon Owner" : "User";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      {/* LEFT SECTION */}
      <div className="topbar-left">
        <button
          type="button"
          className="icon-button mobile-menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        {/* SEARCH */}
        <div className="topbar-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search anything..."
            aria-label="Search"
          />

          <span className="search-shortcut">Ctrl K</span>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="topbar-right">

        {/* NOTIFICATIONS */}
        <button
          type="button"
          className="icon-button notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="profile-divider" />

        {/* PROFILE */}
        <div className="profile-button">
          <div className="profile-avatar">
            {initials || "SO"}
          </div>

          <div className="profile-details">
            <strong>{userName}</strong>
            <span>{userRole}</span>
          </div>

          <ChevronDown size={16} />
        </div>

        {/* LOGOUT */}
        <button
          type="button"
          className="icon-button"
          onClick={handleLogout}
          aria-label="Logout"
          title="Logout"
        >
          <LogOut size={19} />
        </button>

      </div>
    </header>
  );
}
