
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Scissors,
  UserRound,
  Package,
  Receipt,
  Wallet,
  Building2,
  Settings,
  ChevronDown,
  Crown,
  X,
  Megaphone,
  MessageSquareText,
  Truck,
  BarChart3,
} from "lucide-react";

import "./Sidebar.css";

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/",
      },
    ],
  },
  {
    title: "DAILY OPERATIONS",
    items: [
      {
        label: "Appointments",
        icon: CalendarDays,
        path: "/appointments",
      },
      {
        label: "Customers",
        icon: Users,
        path: "/customers",
      },
      {
        label: "Services",
        icon: Scissors,
        path: "/services",
      },
      {
        label: "POS & Billing",
        icon: Receipt,
        path: "/billing",
      },
    ],
  },
  {
    title: "BUSINESS MANAGEMENT",
    items: [
      {
        label: "Employees",
        icon: UserRound,
        path: "/employees",
      },
      {
        label: "Employee Schedule",
        icon: CalendarDays,
        path: "/employees/schedule",
      },
      {
        label: "Attendance & Leave",
        icon: CalendarDays,
        path: "/employees/attendance",
      },
      {
        label: "Salary & Commission",
        icon: Wallet,
        path: "/employees/payroll",
      },
      {
        label: "Inventory",
        icon: Package,
        path: "/inventory",
      },
      {
        label: "Suppliers & Purchases",
        icon: Truck,
        path: "/purchases",
      },
      {
        label: "Expenses",
        icon: Receipt,
        path: "/expenses",
      },
      {
        label: "Finance",
        icon: Wallet,
        path: "/finance",
      },
    ],
  },
  {
    title: "CUSTOMER GROWTH",
    items: [
      {
        label: "Memberships & Packages",
        icon: Crown,
        path: "/memberships",
      },
      {
        label: "Marketing & Offers",
        icon: Megaphone,
        path: "/marketing",
      },
      {
        label: "Feedback & Reviews",
        icon: MessageSquareText,
        path: "/feedback",
      },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      {
        label: "Reports & Analytics",
        icon: BarChart3,
        path: "/reports",
      },
      {
        label: "Branch Management",
        icon: Building2,
        path: "/branches",
      },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      {
        label: "Settings",
        icon: Settings,
        path: "/settings",
      },
    ],
  },
];

export default function Sidebar({
  currentPath,
  onNavigate,
  open = false,
  onClose = () => {},
}) {
  const handleNavigation = (path) => {
    onNavigate(path);
    onClose();
  };

  const isItemActive = (item) => {
    if (currentPath === item.path) {
      return true;
    }

    // Keep employee-related pages from highlighting the wrong item.
    if (item.path === "/employees") {
      return (
        currentPath.startsWith("/employees/") &&
        currentPath !== "/employees/schedule" &&
        currentPath !== "/employees/attendance" &&
        currentPath !== "/employees/payroll"
      );
    }

    return false;
  };

  return (
    <>
      {/* MOBILE OVERLAY */}
      {open && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`sidebar ${open ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
      >
        {/* BRAND */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Scissors size={23} strokeWidth={2} />
          </div>

          <div className="brand-name">
            <h2>Salon</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>

          <button
            type="button"
            className="mobile-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* BRANCH SELECTOR */}
        <button
          type="button"
          className="branch-selector"
        >
          <div className="branch-avatar">G</div>

          <div className="branch-info">
            <strong>Glow Beauty Studio</strong>
            <span>Main Branch</span>
          </div>

          <ChevronDown size={16} />
        </button>

        {/* NAVIGATION */}
        <nav className="sidebar-navigation">
          {menuGroups.map((group) => (
            <div className="menu-group" key={group.title}>
              <p className="menu-heading">
                {group.title}
              </p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);

                return (
                  <button
                    type="button"
                    key={item.path}
                    className={`menu-item ${
                      active ? "active" : ""
                    }`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => handleNavigation(item.path)}
                  >
                    <Icon size={19} strokeWidth={1.8} />

                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* BOTTOM SECTION */}
        <div className="sidebar-bottom">
          <div className="plan-card">
            <Crown size={19} />

            <div>
              <strong>Professional Plan</strong>
              <span>Salon subscription</span>
            </div>
          </div>

          <div className="sidebar-version">
            Salon Management System v1.0.0
          </div>
        </div>
      </aside>
    </>
  );
}
