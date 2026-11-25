
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";

export default function Topbar({ onMenuClick }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-button mobile-menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="topbar-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search anything..."
          />

          <span>Ctrl K</span>
        </div>
      </div>

      <div className="topbar-right">
        <button className="icon-button notification-button">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="profile-divider" />

        <button className="profile-button">
          <div className="profile-avatar">AS</div>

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
