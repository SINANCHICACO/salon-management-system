
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Scissors,
  ShoppingCart,
  UserRound,
  Clock,
  Package,
  Receipt,
  Wallet,
  ChartNoAxesCombined,
  Building2,
  Settings,
  ChevronDown,
  Crown,
  X,
  ClipboardList,
  Megaphone,
  MessageSquare,
} from "lucide-react";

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
      { label: "POS & Billing", icon: ShoppingCart, path: "/billing" },
    ],
  },
  {
    title: "BUSINESS MANAGEMENT",
    items: [
      { label: "Employees", icon: UserRound, path: "/employees" },
      { label: "Attendance & Leave", icon: Clock, path: "/attendance" },
      { label: "Salary & Commission", icon: Wallet, path: "/payroll" },
      { label: "Inventory", icon: Package, path: "/inventory" },
      { label: "Purchases", icon: Receipt, path: "/purchases" },
      { label: "Expenses", icon: ClipboardList, path: "/expenses" },
      { label: "Finance", icon: Wallet, path: "/finance" },
    ],
  },
  {
    title: "CUSTOMER GROWTH",
    items: [
      { label: "Memberships", icon: Crown, path: "/memberships" },
      { label: "Marketing", icon: Megaphone, path: "/marketing" },
      { label: "Feedback", icon: MessageSquare, path: "/feedback" },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      { label: "Reports", icon: ChartNoAxesCombined, path: "/reports" },
      { label: "Branches", icon: Building2, path: "/branches" },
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
  open,
  onClose,
}) {
  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Scissors size={23} />
          </div>

          <div className="brand-name">
            <h2>Salon</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>

          <button className="mobile-close" onClick={onClose}>
            <X size={21} />
          </button>
        </div>

        <button className="branch-selector">
          <div className="branch-avatar">G</div>

          <div className="branch-info">
            <strong>Glow Beauty Studio</strong>
            <span>Main Branch</span>
          </div>

          <ChevronDown size={16} />
        </button>

        <nav className="sidebar-navigation">
          {menuGroups.map((group) => (
            <div className="menu-group" key={group.title}>
              <p className="menu-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const active = currentPath === item.path;

                return (
                  <button
                    key={item.path}
                    className={`menu-item ${active ? "active" : ""}`}
                    onClick={() => {
                      onNavigate(item.path);
                      onClose();
                    }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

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
