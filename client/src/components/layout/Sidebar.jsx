
import { useEffect, useRef, useState } from "react";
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
  ChevronLeft,
  ChevronRight,
  Crown,
  X,
  Megaphone,
  MessageSquareText,
  Truck,
  BarChart3,
  Headset,
  LogOut,
  Check,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useActiveBusiness } from "../../context/ActiveBusinessContext";
import "./Sidebar.css";

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/" },
    ],
  },
  {
    title: "DAILY OPERATIONS",
    items: [
      { label: "Appointments", icon: CalendarDays, path: "/appointments" },
      { label: "Customers", icon: Users, path: "/customers" },
      { label: "Services", icon: Scissors, path: "/services" },
      { label: "POS & Billing", icon: Receipt, path: "/billing" },
    ],
  },
  {
    title: "BUSINESS MANAGEMENT",
    items: [
      { label: "Employees", icon: UserRound, path: "/employees" },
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
      { label: "Inventory", icon: Package, path: "/inventory" },
      {
        label: "Suppliers & Purchases",
        icon: Truck,
        path: "/purchases",
      },
      { label: "Expenses", icon: Receipt, path: "/expenses" },
      { label: "Finance", icon: Wallet, path: "/finance" },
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
    title: "SUPPORT",
    items: [
      { label: "Support", icon: Headset, path: "/support" },
    ],
  },
  {
    title: "CONFIGURATION",
    items: [
      { label: "Settings", icon: Settings, path: "/settings" },
    ],
  },
];

export default function Sidebar({
  currentPath,
  onNavigate,
  open = false,
  onClose = () => {},
  collapsed = false,
  onToggleCollapse = () => {},
}) {
  const { user, logout } = useAuth();

  const {
    approvedBusinesses = [],
    activeBusiness,
    setActiveBusiness,
    loading: businessLoading,
  } = useActiveBusiness();

  const navigate = useNavigate();

  const [businessDropdownOpen, setBusinessDropdownOpen] = useState(false);
  const businessDropdownRef = useRef(null);

  const isSalonOwner = user?.role === "salon_owner";

  // Close business dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        businessDropdownRef.current &&
        !businessDropdownRef.current.contains(event.target)
      ) {
        setBusinessDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setBusinessDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleBusinessChange = (businessId) => {
    if (businessId === activeBusiness?._id) {
      setBusinessDropdownOpen(false);
      return;
    }

    setActiveBusiness(businessId);
    setBusinessDropdownOpen(false);
  };

  const handleNavigation = (path) => {
    onNavigate(path);
    onClose();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      onClose();
      navigate("/login", { replace: true });
    }
  };

  const isItemActive = (item) => {
    if (currentPath === item.path) return true;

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
      {open && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`sidebar ${open ? "sidebar-open" : ""} ${
          collapsed ? "sidebar-collapsed" : ""
        }`}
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
            className="sidebar-collapse-button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={19} />
            ) : (
              <ChevronLeft size={19} />
            )}
          </button>

          <button
            type="button"
            className="mobile-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* CUSTOM BUSINESS SELECTOR */}
        {isSalonOwner && (
          <div
            className={`branch-selector ${
              businessDropdownOpen ? "dropdown-open" : ""
            }`}
            ref={businessDropdownRef}
          >
            <button
              type="button"
              className="branch-select-trigger"
              onClick={() =>
                setBusinessDropdownOpen((previous) => !previous)
              }
              disabled={businessLoading || approvedBusinesses.length === 0}
              aria-expanded={businessDropdownOpen}
              aria-haspopup="listbox"
              title={
                collapsed
                  ? activeBusiness?.name || "Select Business"
                  : undefined
              }
            >
              <div className="branch-avatar">
                {activeBusiness?.name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <div className="branch-info">
                <strong>
                  {businessLoading
                    ? "Loading businesses..."
                    : activeBusiness?.name || "Select Business"}
                </strong>

                <span>
                  {businessLoading
                    ? "Please wait"
                    : activeBusiness
                      ? "Active Business"
                      : "No business selected"}
                </span>
              </div>

              <ChevronDown
                className="branch-chevron"
                size={17}
              />
            </button>

            {businessDropdownOpen && (
              <div
                className="branch-dropdown"
                role="listbox"
                aria-label="Select business"
              >
                <div className="branch-dropdown-heading">
                  <span>SWITCH BUSINESS</span>
                  <span>{approvedBusinesses.length}</span>
                </div>

                {approvedBusinesses.map((business) => {
                  const selected =
                    business._id === activeBusiness?._id;

                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      key={business._id}
                      className={`branch-dropdown-item ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        handleBusinessChange(business._id)
                      }
                    >
                      <span className="branch-option-avatar">
                        {business.name?.charAt(0)?.toUpperCase() || "S"}
                      </span>

                      <span className="branch-option-name">
                        {business.name}
                      </span>

                      {selected && (
                        <Check
                          size={17}
                          className="branch-option-check"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* NAVIGATION */}
        <nav className="sidebar-navigation">
          {menuGroups.map((group) => (
            <div className="menu-group" key={group.title}>
              <p className="menu-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);

                return (
                  <button
                    type="button"
                    key={item.path}
                    className={`menu-item ${active ? "active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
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
          {/* MOBILE LOGOUT */}
          <button
            type="button"
            className="mobile-sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          {/* SUBSCRIPTION */}
          <div
            className="plan-card"
            title={
              collapsed
                ? "Professional Plan - Salon subscription"
                : undefined
            }
          >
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
