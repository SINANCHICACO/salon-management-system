
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Store,
  Users,
  CreditCard,
  Layers,
  Wallet,
  Puzzle,
  Headset,
  Activity,
  Settings as SettingsIcon,
  Crown,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import "./SuperAdmin.css";
import SuperAdminSidebar from "./components/SuperAdminSidebar";

// Super Admin pages
import Overview from "./pages/Overview";
import Salons from "./pages/Salons";
import Admins from "./pages/Admins";
import Plans from "./pages/Plans";
import Subscriptions from "./pages/Subscriptions";
import Payments from "./pages/Payments";
import Modules from "./pages/Modules";
import Support from "./pages/Support";
import ActivityLogs from "./pages/ActivityLogs";
import Settings from "./pages/Settings";
import BusinessRequests from "./pages/BusinessRequests";

const KEY = "salonSuperAdminData";

/* ----------------------------------
   INITIAL DATA
---------------------------------- */

const initialData = {
  salons: [
    {
      id: "SAL-001",
      name: "Glow Beauty Studio",
      owner: "Ananya Sharma",
      email: "glow@example.com",
      phone: "9876543210",
      city: "Bengaluru",
      status: "Active",
      branches: 2,
      plan: "Professional",
    },
    {
      id: "SAL-002",
      name: "Style Avenue",
      owner: "Rahul Menon",
      email: "style@example.com",
      phone: "9876501234",
      city: "Kochi",
      status: "Trial",
      branches: 1,
      plan: "Starter",
    },
  ],

  admins: [
    {
      id: "ADM-001",
      name: "Ananya Sharma",
      email: "ananya@example.com",
      salon: "SAL-001",
      role: "Salon Owner",
      status: "Active",
    },
  ],

  businessRequests: [
  {
    id: "REQ-001",
    ownerId: "ADM-001",
    ownerName: "Ananya Sharma",
    ownerEmail: "ananya@example.com",
    businessName: "Glow Spa",
    businessType: "Spa",
    phone: "9876543210",
    city: "Mysuru",
    address: "Vijayanagar, Mysuru, Karnataka",
    description: "A new spa business under the existing owner account.",
    status: "Pending",
    rejectionReason: "",
    submittedAt: "2026-11-28",
  },
  {
    id: "REQ-002",
    ownerId: "ADM-001",
    ownerName: "Ananya Sharma",
    ownerEmail: "ananya@example.com",
    businessName: "Glow Hair Lounge",
    businessType: "Hair Salon",
    phone: "9876543210",
    city: "Mangaluru",
    address: "MG Road, Mangaluru, Karnataka",
    description: "A separate hair salon business.",
    status: "Pending",
    rejectionReason: "",
    submittedAt: "2026-11-28",
  },
],

  plans: [
    {
      id: "PLAN-001",
      name: "Starter",
      price: 999,
      duration: 30,
      branches: 1,
      employees: 5,
      status: "Active",
    },
    {
      id: "PLAN-002",
      name: "Professional",
      price: 2499,
      duration: 30,
      branches: 3,
      employees: 20,
      status: "Active",
    },
    {
      id: "PLAN-003",
      name: "Enterprise",
      price: 4999,
      duration: 30,
      branches: 20,
      employees: 200,
      status: "Active",
    },
  ],

  subscriptions: [],
  payments: [],
  tickets: [],
  logs: [],
  modules: {},

  settings: {
    platformName: "Salon Management System",
    supportEmail: "support@salonmanagement.com",
    trialDays: 14,
    maintenanceMode: false,
    allowRegistrations: true,
    emailNotifications: true,
    paymentNotifications: true,
    supportNotifications: true,
  },
};

/* ----------------------------------
   SIDEBAR MENU
---------------------------------- */







/* ----------------------------------
   MODULE NAMES
---------------------------------- */

const moduleNames = [
  "Dashboard",
  "Appointments",
  "Customers",
  "Services",
  "POS & Billing",
  "Employees",
  "Attendance & Leave",
  "Salary & Commission",
  "Inventory",
  "Suppliers & Purchases",
  "Expenses",
  "Finance",
  "Memberships & Packages",
  "Marketing & Offers",
  "Feedback & Reviews",
  "Reports & Analytics",
  "Branch Management",
];

/* ----------------------------------
   HELPERS
---------------------------------- */

const makeId = (prefix) =>
  `${prefix}-${Date.now().toString().slice(-7)}`;

const today = () => new Date().toISOString().slice(0, 10);

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));

    if (!saved || typeof saved !== "object") {
      return initialData;
    }

    return {
      ...initialData,
      ...saved,

      // Keep the expected collections available.
      salons: Array.isArray(saved.salons)
        ? saved.salons
        : initialData.salons,

      businessRequests: Array.isArray(saved.businessRequests)
  ? saved.businessRequests
  : initialData.businessRequests,

      admins: Array.isArray(saved.admins)
        ? saved.admins
        : initialData.admins,

      plans: Array.isArray(saved.plans)
        ? saved.plans
        : initialData.plans,

      subscriptions: Array.isArray(saved.subscriptions)
        ? saved.subscriptions
        : [],

      payments: Array.isArray(saved.payments)
        ? saved.payments
        : [],

      tickets: Array.isArray(saved.tickets)
        ? saved.tickets
        : [],

      logs: Array.isArray(saved.logs)
        ? saved.logs
        : [],

      modules:
        saved.modules && typeof saved.modules === "object"
          ? saved.modules
          : {},

      settings: {
        ...initialData.settings,
        ...(saved.settings || {}),
      },
    };
  } catch (error) {
    console.error("Unable to load Super Admin data:", error);
    return initialData;
  }
}

/* ==================================
   SUPER ADMIN COMPONENT
================================== */

export default function SuperAdmin() {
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
  const [data, setData] = useState(loadData);

  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");

  const [modal, setModal] = useState("");
  const [form, setForm] = useState({});

  const [mobileOpen, setMobileOpen] = useState(false);

  /* ----------------------------------
     LOCAL STORAGE
  ---------------------------------- */

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Unable to save Super Admin data:", error);
    }
  }, [data]);

  /* ----------------------------------
     ACTIVITY LOG
  ---------------------------------- */

  const saveLog = (message) => {
    setData((old) => ({
      ...old,
      logs: [
        {
          id: makeId("LOG"),
          message,
          date: new Date().toLocaleString(),
        },
        ...(old.logs || []),
      ],
    }));
  };

  /* ----------------------------------
     UPDATE DATA

     Supports both:

     update("salons", updatedArray)

     update("tickets", ticketId, {
       status: "Resolved"
     })
  ---------------------------------- */

  const update = (key, rowsOrId, patch = null) => {
    setData((old) => {
      const currentRows = Array.isArray(old[key]) ? old[key] : [];

      // Update one record by ID.
      if (typeof rowsOrId === "string" && patch) {
        return {
          ...old,
          [key]: currentRows.map((row) =>
            row.id === rowsOrId
              ? { ...row, ...patch }
              : row
          ),
        };
      }

      // Replace the entire collection.
      if (Array.isArray(rowsOrId)) {
        return {
          ...old,
          [key]: rowsOrId,
        };
      }

      return old;
    });
  };

  /* ----------------------------------
     SALON NAME
  ---------------------------------- */

  const salonName = (id) =>
    data.salons.find((salon) => salon.id === id)?.name || "Unknown";

  /* ----------------------------------
     OVERVIEW STATISTICS
  ---------------------------------- */

  const stats = useMemo(
    () => ({
      salons: data.salons.length,

      activeSalons: data.salons.filter(
        (salon) => salon.status === "Active"
      ).length,

      admins: data.admins.length,

      subscriptions: data.subscriptions.filter(
        (subscription) => subscription.status === "Active"
      ).length,

      revenue: data.payments
        .filter((payment) => payment.status === "Paid")
        .reduce(
          (sum, payment) => sum + Number(payment.amount || 0),
          0
        ),
    }),
    [data]
  );

  /* ----------------------------------
     GLOBAL SEARCH HELPER
  ---------------------------------- */

  const filtered = (rows = [], keys = []) => {
    const query = search.toLowerCase().trim();

    if (!query) return rows;

    return rows.filter((row) =>
      keys.some((key) =>
        String(row[key] || "")
          .toLowerCase()
          .includes(query)
      )
    );
  };

  /* ----------------------------------
     MODAL CONTROLS
  ---------------------------------- */

  const openModal = (type, values = {}) => {
    setForm(values);
    setModal(type);
  };

  const closeModal = () => {
    setModal("");
    setForm({});
  };

  const setValue = (key, value) => {
    setForm((old) => ({
      ...old,
      [key]: value,
    }));
  };

  /* ==================================
     SAVE SALON
  ================================== */

  const saveSalon = () => {
    if (!form.name?.trim() || !form.owner?.trim() || !form.email?.trim()) {
      return alert("Enter salon name, owner and email.");
    }

    const row = {
      ...form,
      id: form.id || makeId("SAL"),
      name: form.name.trim(),
      owner: form.owner.trim(),
      email: form.email.trim(),
      branches: Number(form.branches || 1),
      status: form.status || "Active",
    };

    const rows = form.id
      ? data.salons.map((salon) =>
          salon.id === form.id ? row : salon
        )
      : [row, ...data.salons];

    update("salons", rows);

    saveLog(
      `${form.id ? "Updated" : "Created"} salon ${row.name}`
    );

    closeModal();
  };

  /* ==================================
     SAVE ADMIN
  ================================== */

  const saveAdmin = () => {
    if (!form.name?.trim() || !form.email?.trim() || !form.salon) {
      return alert("Enter admin name, email and salon.");
    }

    const duplicateEmail = data.admins.some(
      (admin) =>
        String(admin.email).toLowerCase() ===
          form.email.trim().toLowerCase() &&
        admin.id !== form.id
    );

    if (duplicateEmail) {
      return alert("This admin email already exists.");
    }

    const row = {
      ...form,
      id: form.id || makeId("ADM"),
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role || "Salon Owner",
      status: form.status || "Active",
    };

    update(
      "admins",
      form.id
        ? data.admins.map((admin) =>
            admin.id === form.id ? row : admin
          )
        : [row, ...data.admins]
    );

    saveLog(
      `${form.id ? "Updated" : "Created"} admin ${row.name}`
    );

    closeModal();
  };

  /* ==================================
     SAVE PLAN
  ================================== */

  const savePlan = () => {
    if (
      !form.name?.trim() ||
      form.price === undefined ||
      form.price === "" ||
      !form.duration
    ) {
      return alert("Enter plan name, price and duration.");
    }

    const row = {
      ...form,
      id: form.id || makeId("PLAN"),
      name: form.name.trim(),
      price: Number(form.price),
      duration: Number(form.duration),
      branches: Number(form.branches || 1),
      employees: Number(form.employees || 1),
      status: form.status || "Active",
    };

    update(
      "plans",
      form.id
        ? data.plans.map((plan) =>
            plan.id === form.id ? row : plan
          )
        : [row, ...data.plans]
    );

    saveLog(
      `${form.id ? "Updated" : "Created"} subscription plan ${row.name}`
    );

    closeModal();
  };

  /* ==================================
     SAVE SUBSCRIPTION
  ================================== */

  const saveSubscription = () => {
    if (!form.salon || !form.plan || !form.start || !form.end) {
      return alert("Complete all subscription details.");
    }

    const plan = data.plans.find(
      (item) => item.id === form.plan
    );

    const row = {
      ...form,
      id: form.id || makeId("SUB"),
      amount: Number(form.amount ?? plan?.price ?? 0),
      status: form.status || "Active",
      payment: form.payment || "Pending",
    };

    update(
      "subscriptions",
      form.id
        ? data.subscriptions.map((subscription) =>
            subscription.id === form.id ? row : subscription
          )
        : [row, ...data.subscriptions]
    );

    update(
      "salons",
      data.salons.map((salon) =>
        salon.id === row.salon
          ? {
              ...salon,
              plan: plan?.name || salon.plan,
            }
          : salon
      )
    );

    saveLog(
      `Subscription assigned or updated for ${salonName(row.salon)}`
    );

    closeModal();
  };

  /* ==================================
     SAVE PAYMENT
  ================================== */

  const savePayment = () => {
    if (
      !form.salon ||
      form.amount === undefined ||
      form.amount === "" ||
      Number(form.amount) <= 0
    ) {
      return alert("Select a salon and enter a valid amount.");
    }

    const row = {
      ...form,
      id: makeId("PAY"),
      date: form.date || today(),
      amount: Number(form.amount),
      status: form.status || "Paid",
    };

    update("payments", [row, ...data.payments]);

    if (form.subscription) {
      update(
        "subscriptions",
        data.subscriptions.map((subscription) =>
          subscription.id === form.subscription
            ? {
                ...subscription,
                payment:
                  row.status === "Paid" ? "Paid" : "Pending",
              }
            : subscription
        )
      );
    }

    saveLog(
      `Payment recorded for ${salonName(row.salon)}`
    );

    closeModal();
  };

  /* ==================================
     TOGGLE STATUS
  ================================== */

  const toggleStatus = (key, id, status) => {
    const rows = data[key];

    if (!Array.isArray(rows)) return;

    update(
      key,
      rows.map((row) =>
        row.id === id
          ? { ...row, status }
          : row
      )
    );

    saveLog(`Changed ${key} record ${id} to ${status}`);
  };

  /* ==================================
     SAVE MODULE PERMISSIONS
  ================================== */

  const saveModules = (salonId, selectedModules) => {
    const salon = data.salons.find(
      (item) => item.id === salonId
    );

    setData((old) => ({
      ...old,

      modules: {
        ...old.modules,
        [salonId]: selectedModules,
      },

      logs: [
        {
          id: makeId("LOG"),
          message: `Updated module permissions for ${
            salon?.name || salonId
          }`,
          date: new Date().toLocaleString(),
        },
        ...(old.logs || []),
      ],
    }));
  };

  /* ==================================
     SAVE PLATFORM SETTINGS
  ================================== */

  const saveSettings = (newSettings) => {
    setData((old) => ({
      ...old,

      settings: {
        ...old.settings,
        ...newSettings,
      },

      logs: [
        {
          id: makeId("LOG"),
          message: "Updated platform settings",
          date: new Date().toLocaleString(),
        },
        ...(old.logs || []),
      ],
    }));
  };

  /* ==================================
     FORM FIELD HELPER
  ================================== */

  const field = (
    label,
    key,
    type = "text",
    options = null
  ) => (
    <label className="sa-field" key={key}>
      <span>{label}</span>

      {options ? (
        <select
          value={form[key] || ""}
          onChange={(event) =>
            setValue(key, event.target.value)
          }
          required
        >
          <option value="">Select {label}</option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={form[key] ?? ""}
          onChange={(event) =>
            setValue(key, event.target.value)
          }
          required={
            ["name", "owner", "email", "salon", "subject"].includes(key)
          }
          min={type === "number" ? 0 : undefined}
        />
      )}
    </label>
  );

  /* ----------------------------------
     SELECT OPTIONS
  ---------------------------------- */

  const salonOptions = data.salons.map((salon) => ({
    value: salon.id,
    label: salon.name,
  }));

  const planOptions = data.plans
    .filter((plan) => plan.status === "Active")
    .map((plan) => ({
      value: plan.id,
      label: `${plan.name} - ₹${plan.price}`,
    }));

  const subscriptionOptions = data.subscriptions.map(
    (subscription) => ({
      value: subscription.id,
      label: subscription.id,
    })
  );

  /* ==================================
     MODAL FIELDS
  ================================== */

  const modalFields = {
    salon: (
      <>
        {field("Salon name", "name")}
        {field("Owner name", "owner")}
        {field("Email", "email", "email")}
        {field("Phone", "phone", "tel")}
        {field("City", "city")}
        {field("Branches", "branches", "number")}

        {field(
          "Status",
          "status",
          "select",
          ["Active", "Trial", "Suspended"].map((value) => ({
            value,
            label: value,
          }))
        )}
      </>
    ),

    admin: (
      <>
        {field("Admin name", "name")}
        {field("Email", "email", "email")}
        {field("Salon", "salon", "select", salonOptions)}

        {field(
          "Role",
          "role",
          "select",
          [
            "Salon Owner",
            "Manager",
            "Branch Manager",
          ].map((value) => ({
            value,
            label: value,
          }))
        )}

        {field(
          "Status",
          "status",
          "select",
          ["Active", "Inactive"].map((value) => ({
            value,
            label: value,
          }))
        )}
      </>
    ),

    plan: (
      <>
        {field("Plan name", "name")}
        {field("Price", "price", "number")}
        {field("Duration in days", "duration", "number")}
        {field("Branch limit", "branches", "number")}
        {field("Employee limit", "employees", "number")}

        {field(
          "Status",
          "status",
          "select",
          ["Active", "Inactive"].map((value) => ({
            value,
            label: value,
          }))
        )}
      </>
    ),

    subscription: (
      <>
        {field("Salon", "salon", "select", salonOptions)}
        {field("Plan", "plan", "select", planOptions)}
        {field("Start date", "start", "date")}
        {field("End date", "end", "date")}
        {field("Amount", "amount", "number")}

        {field(
          "Status",
          "status",
          "select",
          [
            "Trial",
            "Active",
            "Expired",
            "Suspended",
            "Cancelled",
          ].map((value) => ({
            value,
            label: value,
          }))
        )}

        {field(
          "Payment status",
          "payment",
          "select",
          ["Pending", "Paid", "Unpaid", "Trial"].map(
            (value) => ({
              value,
              label: value,
            })
          )
        )}
      </>
    ),

    payment: (
      <>
        {field("Salon", "salon", "select", salonOptions)}

        {field(
          "Subscription",
          "subscription",
          "select",
          subscriptionOptions
        )}

        {field("Date", "date", "date")}
        {field("Amount", "amount", "number")}

        {field(
          "Method",
          "method",
          "select",
          [
            "Cash",
            "UPI",
            "Card",
            "Bank Transfer",
            "Other",
          ].map((value) => ({
            value,
            label: value,
          }))
        )}

        {field("Reference", "reference")}

        {field(
          "Status",
          "status",
          "select",
          ["Paid", "Pending", "Failed"].map((value) => ({
            value,
            label: value,
          }))
        )}
      </>
    ),

    ticket: (
      <>
        {field("Salon", "salon", "select", salonOptions)}
        {field("Subject", "subject")}

        {field(
          "Priority",
          "priority",
          "select",
          ["Low", "Medium", "High", "Urgent"].map(
            (value) => ({
              value,
              label: value,
            })
          )
        )}

        {field("Description", "message")}
      </>
    ),
  };

  /* ==================================
     MODAL SUBMISSION
  ================================== */

  const submitModal = (event) => {
    event.preventDefault();

    if (modal === "salon") {
      saveSalon();
      return;
    }

    if (modal === "admin") {
      saveAdmin();
      return;
    }

    if (modal === "plan") {
      savePlan();
      return;
    }

    if (modal === "subscription") {
      saveSubscription();
      return;
    }

    if (modal === "payment") {
      savePayment();
      return;
    }

    if (modal === "ticket") {
      if (!form.salon || !form.subject?.trim()) {
        return alert("Enter salon and subject.");
      }

      const ticket = {
        ...form,
        id: makeId("TKT"),
        subject: form.subject.trim(),
        priority: form.priority || "Medium",
        status: "Open",
        createdAt: new Date().toISOString(),
        date: today(),
      };

      update("tickets", [ticket, ...data.tickets]);

      saveLog(`Created support ticket: ${ticket.subject}`);

      closeModal();
    }
  };

  /* ==================================
     PAGE ROUTING
  ================================== */

  const renderContent = () => {
    switch (active) {
      case "Overview":
        return (
          <Overview
            data={data}
          />
        );

      case "Salons":
        return (
          <Salons
            data={data}
            search={search}
            setSearch={setSearch}
            openModal={openModal}
            toggleStatus={toggleStatus}
          />
        );

      case "Admins":
        return (
          <Admins
            data={data}
            search={search}
            setSearch={setSearch}
            openModal={openModal}
            toggleStatus={toggleStatus}
          />
        );

      case "Business Requests":
  return (
    <BusinessRequests
      data={data}
      update={update}
      saveLog={saveLog}
    />
  );

      case "Plans":
        return (
          <Plans
            data={data}
            search={search}
            setSearch={setSearch}
            openModal={openModal}
            toggleStatus={toggleStatus}
          />
        );

      case "Subscriptions":
        return (
          <Subscriptions
            data={data}
            search={search}
            setSearch={setSearch}
            openModal={openModal}
          />
        );

      case "Payments":
        return (
          <Payments
            data={data}
            search={search}
            setSearch={setSearch}
            openModal={openModal}
          />
        );

      case "Modules":
        return (
          <Modules
            data={data}
            moduleNames={moduleNames}
            saveModules={saveModules}
          />
        );

      case "Support":
        return (
          <Support
            data={data}
            search={search}
            setSearch={setSearch}
            openModal={openModal}
            update={update}
            saveLog={saveLog}
          />
        );

      case "Activity Logs":
        return (
          <ActivityLogs
            data={data}
            search={search}
            setSearch={setSearch}
          />
        );

      case "Settings":
        return (
          <Settings
            data={data}
            saveSettings={saveSettings}
          />
        );

      default:
        return (
          <div className="sa-panel">
            <h2>Page not found</h2>
            <p>The selected Super Admin page does not exist.</p>
          </div>
        );
    }
  };

  /* ==================================
     MAIN RENDER
  ================================== */

  return (
    <div className="sa-layout">
      {/* SUPER ADMIN SIDEBAR */}
      <SuperAdminSidebar
        active={active}
        setActive={(page) => {
          setActive(page);
          setSearch("");
        }}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

            {/* MAIN CONTENT */}

      <main className="sa-main">
        <header className="sa-header">
          <button
            type="button"
            className="sa-menu-button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>

          <div>
            <small>PLATFORM CONTROL CENTRE</small>
            <h1>{active}</h1>
          </div>

          <div className="sa-header-actions">
  <span className="sa-online">
    <span className="sa-online-dot" />
    System active
  </span>

  <div className="sa-header-user">
    <div className="sa-header-user-info">
      <strong>{user?.name || "Super Admin"}</strong>
      <span>Super Administrator</span>
    </div>

    <button
      type="button"
      className="sa-logout-button"
      onClick={handleLogout}
      title="Logout"
      aria-label="Logout"
    >
      <LogOut size={17} />
      <span>Logout</span>
    </button>
  </div>
</div>
        </header>

        <div className="sa-content">
          {renderContent()}
        </div>
      </main>

      {/* CREATE / EDIT MODAL */}

      {modal && (
        <div
          className="sa-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <form
            className="sa-modal"
            onSubmit={submitModal}
          >
            <div className="sa-modal-header">
              <div>
                <small>SUPER ADMIN</small>
                <h2>
                  {form.id ? "Edit" : "Create"}{" "}
                  {modal === "ticket"
                    ? "Support Ticket"
                    : modal}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X />
              </button>
            </div>

            <div className="sa-form-grid">
              {modalFields[modal]}
            </div>

            <div className="sa-modal-actions">
              <button
                type="button"
                className="sa-secondary"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="sa-primary"
              >
                Save details
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
