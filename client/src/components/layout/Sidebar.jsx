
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

// ============================================
// SALON OWNER MENU
// INDIVIDUAL BUSINESS SIDEBAR
// ============================================

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/dashboard",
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
    ],
  },
  {
    title: "SUPPORT",
    items: [
      {
        label: "Support",
        icon: Headset,
        path: "/support",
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

// ============================================
// OVERALL BUSINESS MENU
// OWNER ONLY
// ============================================

const overallMenuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Overall Dashboard",
        icon: LayoutDashboard,
        path: "/overall-dashboard",
      },
    ],
  },
  {
    title: "BUSINESS INSIGHTS",
    items: [
      {
        label: "Business Performance",
        icon: BarChart3,
        path: "/overall-dashboard/performance",
      },
      {
        label: "Revenue & Expenses",
        icon: Wallet,
        path: "/overall-dashboard/finance",
      },
      {
        label: "Profit & Loss",
        icon: Receipt,
        path: "/overall-dashboard/profit-loss",
      },
      {
        label: "Customers & Employees",
        icon: Users,
        path: "/overall-dashboard/people",
      },
      {
        label: "Appointments",
        icon: CalendarDays,
        path: "/overall-dashboard/appointments",
      },
      {
        label: "Inventory & Purchases",
        icon: Package,
        path: "/overall-dashboard/inventory",
      },
    ],
  },
];

// ============================================
// EMPLOYEE MENU
// EMPLOYEE-ONLY NAVIGATION
// ============================================

const employeeMenuGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/employee",
      },
    ],
  },
  {
    title: "DAILY OPERATIONS",
    items: [
      {
        label: "Appointments",
        icon: CalendarDays,
        path: "/employee/appointments",
      },
      {
        label: "Customers",
        icon: Users,
        path: "/employee/customers",
      },
      {
        label: "Services",
        icon: Scissors,
        path: "/employee/services",
      },
      {
        label: "POS & Billing",
        icon: Receipt,
        path: "/employee/billing",
      },
    ],
  },
  {
    title: "MY ACCOUNT",
    items: [
      {
        label: "My Profile",
        icon: UserRound,
        path: "/employee/profile",
      },
    ],
  },
];

// ============================================
// SIDEBAR COMPONENT
// ============================================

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
    businessLogos = {},
    setActiveBusiness,
    loading: businessLoading,
    isOverall,
    selectedBusinessId,
  } = useActiveBusiness();

  const navigate = useNavigate();

  const [businessDropdownOpen, setBusinessDropdownOpen] =
    useState(false);

  const businessDropdownRef = useRef(null);

  const isSalonOwner = user?.role === "salon_owner";
  const isEmployee = user?.role === "employee";

  const activeBusinessLogo = activeBusiness?._id
    ? businessLogos[activeBusiness._id]
    : "";

  const employeeBusinessLogo = isEmployee
    ? activeBusiness?.logo ||
      (activeBusiness?._id ? businessLogos[activeBusiness._id] : "") ||
      ""
    : "";

  // ============================================
  // SELECT MENU BASED ON ROLE AND MODE
  // ============================================

  const visibleMenuGroups = isEmployee
    ? employeeMenuGroups
    : isOverall
      ? overallMenuGroups
      : menuGroups;

  // ============================================
  // BUSINESS DROPDOWN EVENTS
  // ============================================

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

  // ============================================
  // SWITCH BUSINESS
  // ============================================

  const handleBusinessChange = (businessId) => {
    if (businessId === selectedBusinessId) {
      setBusinessDropdownOpen(false);
      return;
    }

    setActiveBusiness(businessId);
    setBusinessDropdownOpen(false);

    if (businessId === "overall") {
      navigate("/overall-dashboard");
    } else {
      navigate("/dashboard");
    }

    onClose();
  };

  // ============================================
  // NAVIGATION
  // ============================================

  const handleNavigation = (path) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      navigate(path);
    }

    onClose();
  };

  // ============================================
  // LOGOUT
  // ============================================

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

  // ============================================
  // ACTIVE MENU ITEM
  // ============================================

  const isItemActive = (item) => {
    if (currentPath === item.path) {
      return true;
    }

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

  // ============================================
  // SIDEBAR UI
  // ============================================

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
        } ${isEmployee ? "employee-sidebar" : ""}`}
        aria-label="Main navigation"
      >
        {/* ================================== */}
        {/* BRAND */}
        {/* ================================== */}

        <div className="sidebar-brand">
          
<div className="brand-icon">
  <img
    src="/salonmanagementsystem.png"
    alt="Salon Management System"
    className="brand-logo-image"
    onError={(event) => {
      event.currentTarget.style.display = "none";
    }}
  />
</div>


          <div className="brand-name">
            <h2>Salon</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>

          <button
            type="button"
            className="sidebar-collapse-button"
            onClick={onToggleCollapse}
            aria-label={
              collapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={
              collapsed ? "Expand sidebar" : "Collapse sidebar"
            }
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

        {isEmployee && (
  <div className="employee-business-brand">
    <div className="employee-business-logo">
      {employeeBusinessLogo ? (
        <img
          src={employeeBusinessLogo}
          alt={`${activeBusiness?.name || "Business"} logo`}
        />
      ) : (
        <span>
          {activeBusiness?.name?.charAt(0)?.toUpperCase() || "S"}
        </span>
      )}
    </div>

    <div className="employee-business-info">
      <strong>
        {activeBusiness?.name || "Loading business..."}
      </strong>

      <span>YOUR WORKPLACE</span>
    </div>
  </div>
)}

        {/* ================================== */}
        {/* OWNER BUSINESS SELECTOR */}
        {/* ================================== */}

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
              disabled={
                businessLoading || approvedBusinesses.length === 0
              }
              aria-expanded={businessDropdownOpen}
              aria-haspopup="listbox"
              title={
                collapsed
                  ? isOverall
                    ? "Overall"
                    : activeBusiness?.name || "Select Business"
                  : undefined
              }
            >
              {/* ACTIVE BUSINESS AVATAR */}

              <div className="branch-avatar">
                {isOverall ? (
                  <BarChart3 size={22} />
                ) : activeBusinessLogo ? (
                  <img
                    src={activeBusinessLogo}
                    alt={`${activeBusiness?.name || "Business"} logo`}
                    className="branch-avatar-image"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  activeBusiness?.name?.charAt(0)?.toUpperCase() || "S"
                )}
              </div>

              {/* ACTIVE BUSINESS INFORMATION */}

              <div className="branch-info">
                <strong>
                  {businessLoading
                    ? "Loading businesses..."
                    : isOverall
                      ? "Overall"
                      : activeBusiness?.name || "Select Business"}
                </strong>

                <span className="branch-business-status">
                  {businessLoading
                    ? "Please wait"
                    : isOverall
                      ? "All Businesses"
                      : activeBusiness
                        ? activeBusiness.isMainBusiness
                          ? "Main Business"
                          : "Active Business"
                        : "No business selected"}
                </span>
              </div>

              <ChevronDown
                className="branch-chevron"
                size={17}
              />
            </button>

            {/* ================================== */}
            {/* BUSINESS DROPDOWN */}
            {/* ================================== */}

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

                {/* OVERALL OPTION */}

                <button
                  type="button"
                  role="option"
                  aria-selected={isOverall}
                  className={`branch-dropdown-item ${
                    isOverall ? "selected" : ""
                  }`}
                  onClick={() =>
                    handleBusinessChange("overall")
                  }
                >
                  <span className="branch-option-avatar">
                    <BarChart3 size={19} />
                  </span>

                  <span className="branch-option-name">
                    Overall

                    <small className="main-business-tag">
                      All Businesses
                    </small>
                  </span>

                  {isOverall && (
                    <Check
                      size={17}
                      className="branch-option-check"
                    />
                  )}
                </button>

                {/* INDIVIDUAL BUSINESSES */}

                {approvedBusinesses.map((business) => {
                  const selected =
                    business._id === selectedBusinessId;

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
                        {businessLogos[business._id] ? (
                          <img
                            src={businessLogos[business._id]}
                            alt={`${business.name || "Business"} logo`}
                            className="branch-option-avatar-image"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          business.name?.charAt(0)?.toUpperCase() || "S"
                        )}
                      </span>

                      <span className="branch-option-name">
                        {business.name}

                        {business.isMainBusiness && (
                          <small className="main-business-tag">
                            Main Business
                          </small>
                        )}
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

        {/* ================================== */}
        {/* NAVIGATION */}
        {/* ================================== */}

        <nav className="sidebar-navigation">
          {visibleMenuGroups.map((group) => (
            <div className="menu-group" key={group.title}>
              <p className="menu-heading">{group.title}</p>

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

        {/* ================================== */}
        {/* BOTTOM SECTION */}
        {/* ================================== */}

        <div className="sidebar-bottom">
          <button
            type="button"
            className="mobile-sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          {/* SUBSCRIPTION - OWNER ONLY */}

          {isSalonOwner && (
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
          )}

          <div className="sidebar-version">
            Salon Management System v1.0.0
          </div>
        </div>
      </aside>
    </>
  );
}
