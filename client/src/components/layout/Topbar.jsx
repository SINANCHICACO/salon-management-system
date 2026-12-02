
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";

import "./Topbar.css";

export default function Topbar({ onMenuClick }) {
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
        <button
          type="button"
          className="profile-button"
          aria-label="User profile"
        >
          <div className="profile-avatar">
            AS
          </div>

          <div className="profile-details">
            <strong>Admin User</strong>
            <span>Salon Owner</span>
          </div>

          <ChevronDown size={16} />
        </button>

      </div>
    </header>
  );
}
