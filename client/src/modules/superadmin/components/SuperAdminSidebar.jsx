
import {
  LayoutDashboard,
  Store,
  Users,
  Layers,
  CreditCard,
  Wallet,
  Puzzle,
  Headset,
  Activity,
  Settings,
  Crown,
  X,
  Building2,
} from "lucide-react";

import "./SuperAdminSidebar.css";

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Overview",
        icon: LayoutDashboard,
      },
    ],
  },
  {
  title: "SALON MANAGEMENT",
  items: [
    {
      label: "Salons",
      icon: Store,
    },
    {
      label: "Admins",
      icon: Users,
    },
    {
      label: "Business Requests",
      icon: Building2,
    },
  ],
},
  {
    title: "SUBSCRIPTIONS & REVENUE",
    items: [
      {
        label: "Plans",
        icon: Layers,
      },
      {
        label: "Subscriptions",
        icon: CreditCard,
      },
      {
        label: "Payments",
        icon: Wallet,
      },
    ],
  },
  {
    title: "PLATFORM MANAGEMENT",
    items: [
      {
        label: "Modules",
        icon: Puzzle,
      },
    ],
  },
  {
    title: "SUPPORT & MONITORING",
    items: [
      {
        label: "Support",
        icon: Headset,
      },
      {
        label: "Activity Logs",
        icon: Activity,
      },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      {
        label: "Settings",
        icon: Settings,
      },
    ],
  },
];

export default function SuperAdminSidebar({
  active,
  setActive,
  mobileOpen = false,
  setMobileOpen,
}) {
  const handleNavigation = (label) => {
    setActive(label);
    setMobileOpen(false);
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <button
          type="button"
          className="sa-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`sa-sidebar ${
          mobileOpen ? "open" : ""
        }`}
        aria-label="Super Admin navigation"
      >
        {/* BRAND */}
        <div className="sa-brand">
          <div className="sa-brand-icon">
            <Crown size={24} strokeWidth={1.9} />
          </div>

          <div className="sa-brand-name">
            <h2>Salon</h2>
            <span>SUPER ADMIN</span>
          </div>

          <button
            type="button"
            className="sa-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* ADMIN PROFILE */}
        <div className="sa-user">
          <div className="sa-user-avatar">SA</div>

          <div className="sa-user-info">
            <strong>Super Administrator</strong>
            <span>Platform Control</span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="sa-navigation">
          {menuGroups.map((group) => (
            <div
              className="sa-menu-group"
              key={group.title}
            >
              <p className="sa-menu-heading">
                {group.title}
              </p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.label;

                return (
                  <button
                    type="button"
                    key={item.label}
                    className={`sa-menu-item ${
                      isActive ? "active" : ""
                    }`}
                    aria-current={
                      isActive ? "page" : undefined
                    }
                    onClick={() =>
                      handleNavigation(item.label)
                    }
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                    />

                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* BOTTOM SECTION */}
        <div className="sa-sidebar-bottom">
          <div className="sa-sidebar-footer">
            <strong>Salon Management System</strong>
            <span>Super Admin v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
