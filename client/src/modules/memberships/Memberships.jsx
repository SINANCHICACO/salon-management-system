
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Users,
  Crown,
  Package,
  IndianRupee,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Gift,
  Minus,
} from "lucide-react";
import "./Memberships.css";

const today = new Date().toLocaleDateString("en-CA");

const addDays = (date, days) => {
  const result = new Date(`${date}T00:00:00`);
  result.setDate(result.getDate() + days);
  return result.toLocaleDateString("en-CA");
};

const MEMBERSHIP_PLANS = [
  {
    id: 1,
    name: "Silver Membership",
    price: 2999,
    duration: 3,
    durationUnit: "Months",
    discount: 5,
    benefits: "5% discount on salon services",
    status: "Active",
  },
  {
    id: 2,
    name: "Gold Membership",
    price: 5999,
    duration: 6,
    durationUnit: "Months",
    discount: 10,
    benefits: "10% discount and priority booking",
    status: "Active",
  },
  {
    id: 3,
    name: "Platinum Membership",
    price: 9999,
    duration: 12,
    durationUnit: "Months",
    discount: 15,
    benefits: "15% discount and exclusive benefits",
    status: "Active",
  },
];

const PACKAGE_PLANS = [
  {
    id: 1,
    name: "Hair Spa Package",
    service: "Hair Spa",
    visits: 5,
    price: 4500,
    validity: 90,
    description: "Five hair spa sessions",
    status: "Active",
  },
  {
    id: 2,
    name: "Facial Package",
    service: "Facial Treatment",
    visits: 3,
    price: 6000,
    validity: 60,
    description: "Three facial sessions",
    status: "Active",
  },
  {
    id: 3,
    name: "Haircut Package",
    service: "Haircut",
    visits: 6,
    price: 3000,
    validity: 120,
    description: "Six haircut sessions",
    status: "Active",
  },
];

const INITIAL_CUSTOMERS = [
  {
    id: 1,
    name: "Ananya Sharma",
    phone: "9876543210",
  },
  {
    id: 2,
    name: "Meera Nair",
    phone: "9876543211",
  },
  {
    id: 3,
    name: "Riya Menon",
    phone: "9876543212",
  },
  {
    id: 4,
    name: "Aisha Khan",
    phone: "9876543213",
  },
];

const INITIAL_MEMBERSHIPS = [
  {
    id: 1,
    customerId: 1,
    customer: "Ananya Sharma",
    planId: 2,
    plan: "Gold Membership",
    price: 5999,
    startDate: addDays(today, -35),
    expiryDate: addDays(today, 145),
    status: "Active",
    paymentStatus: "Paid",
  },
  {
    id: 2,
    customerId: 2,
    customer: "Meera Nair",
    planId: 1,
    plan: "Silver Membership",
    price: 2999,
    startDate: addDays(today, -100),
    expiryDate: addDays(today, -10),
    status: "Expired",
    paymentStatus: "Paid",
  },
  {
    id: 3,
    customerId: 3,
    customer: "Riya Menon",
    planId: 3,
    plan: "Platinum Membership",
    price: 9999,
    startDate: addDays(today, -10),
    expiryDate: addDays(today, 355),
    status: "Active",
    paymentStatus: "Paid",
  },
];

const INITIAL_PACKAGES = [
  {
    id: 1,
    customerId: 1,
    customer: "Ananya Sharma",
    packageId: 1,
    name: "Hair Spa Package",
    service: "Hair Spa",
    totalVisits: 5,
    usedVisits: 2,
    price: 4500,
    purchaseDate: addDays(today, -25),
    expiryDate: addDays(today, 65),
    paymentStatus: "Paid",
    status: "Active",
  },
  {
    id: 2,
    customerId: 2,
    customer: "Meera Nair",
    packageId: 2,
    name: "Facial Package",
    service: "Facial Treatment",
    totalVisits: 3,
    usedVisits: 1,
    price: 6000,
    purchaseDate: addDays(today, -20),
    expiryDate: addDays(today, 40),
    paymentStatus: "Paid",
    status: "Active",
  },
  {
    id: 3,
    customerId: 4,
    customer: "Aisha Khan",
    packageId: 3,
    name: "Haircut Package",
    service: "Haircut",
    totalVisits: 6,
    usedVisits: 6,
    price: 3000,
    purchaseDate: addDays(today, -140),
    expiryDate: addDays(today, -20),
    paymentStatus: "Paid",
    status: "Completed",
  },
];

const EMPTY_MEMBERSHIP_PLAN = {
  name: "",
  price: "",
  duration: "3",
  durationUnit: "Months",
  discount: "0",
  benefits: "",
  status: "Active",
};

const EMPTY_PACKAGE_PLAN = {
  name: "",
  service: "",
  visits: "",
  price: "",
  validity: "90",
  description: "",
  status: "Active",
};

const EMPTY_ENROLLMENT = {
  customerId: "",
  planId: "",
  startDate: today,
  paymentStatus: "Paid",
};

const EMPTY_PACKAGE_PURCHASE = {
  customerId: "",
  packageId: "",
  purchaseDate: today,
  paymentStatus: "Paid",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

function isExpired(date) {
  return date < today;
}

function getMembershipStatus(membership) {
  if (membership.status === "Cancelled") return "Cancelled";
  return isExpired(membership.expiryDate) ? "Expired" : "Active";
}

function getPackageStatus(item) {
  if (item.status === "Cancelled") return "Cancelled";
  if (item.usedVisits >= item.totalVisits) return "Completed";
  if (isExpired(item.expiryDate)) return "Expired";
  return "Active";
}

export default function Memberships() {
  const [activeTab, setActiveTab] = useState("memberships");

  const [membershipPlans, setMembershipPlans] = useState(MEMBERSHIP_PLANS);
  const [packagePlans, setPackagePlans] = useState(PACKAGE_PLANS);
  const [memberships, setMemberships] = useState(INITIAL_MEMBERSHIPS);
  const [customerPackages, setCustomerPackages] = useState(INITIAL_PACKAGES);
  const [customers] = useState(INITIAL_CUSTOMERS);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalType, setModalType] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState("");

  const [usageItem, setUsageItem] = useState(null);
  const [usageCount, setUsageCount] = useState("1");

  const currentMemberships = useMemo(
    () =>
      memberships.map((item) => ({
        ...item,
        displayStatus: getMembershipStatus(item),
      })),
    [memberships]
  );

  const currentPackages = useMemo(
    () =>
      customerPackages.map((item) => ({
        ...item,
        displayStatus: getPackageStatus(item),
        remainingVisits: Math.max(0, item.totalVisits - item.usedVisits),
      })),
    [customerPackages]
  );

  const activeMembershipCount = currentMemberships.filter(
    (item) => item.displayStatus === "Active"
  ).length;

  const activePackageCount = currentPackages.filter(
    (item) => item.displayStatus === "Active"
  ).length;

  const membershipRevenue = memberships
    .filter((item) => item.paymentStatus === "Paid")
    .reduce((sum, item) => sum + item.price, 0);

  const packageRevenue = customerPackages
    .filter((item) => item.paymentStatus === "Paid")
    .reduce((sum, item) => sum + item.price, 0);

  const filteredMemberships = currentMemberships.filter((item) => {
    const matchesSearch = [
      item.customer,
      item.plan,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (statusFilter === "All" || item.displayStatus === statusFilter)
    );
  });

  const filteredPackages = currentPackages.filter((item) => {
    const matchesSearch = [
      item.customer,
      item.name,
      item.service,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (statusFilter === "All" || item.displayStatus === statusFilter)
    );
  });

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openModal = (type, item = null) => {
    setEditingItem(item);
    setFormError("");
    setModalType(type);

    if (type === "membershipPlan") {
      setForm(
        item
          ? {
              ...item,
              price: String(item.price),
              duration: String(item.duration),
              discount: String(item.discount),
            }
          : { ...EMPTY_MEMBERSHIP_PLAN }
      );
    } else if (type === "packagePlan") {
      setForm(
        item
          ? {
              ...item,
              price: String(item.price),
              visits: String(item.visits),
              validity: String(item.validity),
            }
          : { ...EMPTY_PACKAGE_PLAN }
      );
    } else if (type === "enrollment") {
      setForm({ ...EMPTY_ENROLLMENT });
    } else if (type === "packagePurchase") {
      setForm({ ...EMPTY_PACKAGE_PURCHASE });
    }
  };

  const closeModal = () => {
    setModalType("");
    setEditingItem(null);
    setForm({});
    setFormError("");
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (modalType === "membershipPlan") {
      const price = Number(form.price);
      const duration = Number(form.duration);
      const discount = Number(form.discount);

      if (!form.name.trim()) {
        setFormError("Enter a membership plan name.");
        return;
      }

      if (!Number.isFinite(price) || price <= 0) {
        setFormError("Enter a valid plan price.");
        return;
      }

      if (!Number.isInteger(duration) || duration <= 0) {
        setFormError("Enter a valid plan duration.");
        return;
      }

      if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
        setFormError("Discount must be between 0 and 100.");
        return;
      }

      const item = {
        ...form,
        name: form.name.trim(),
        price,
        duration,
        discount,
        benefits: form.benefits.trim(),
      };

      if (editingItem) {
        setMembershipPlans((previous) =>
          previous.map((plan) =>
            plan.id === editingItem.id ? { ...plan, ...item } : plan
          )
        );
      } else {
        setMembershipPlans((previous) => [
          ...previous,
          { ...item, id: Date.now() },
        ]);
      }
    }

    if (modalType === "packagePlan") {
      const price = Number(form.price);
      const visits = Number(form.visits);
      const validity = Number(form.validity);

      if (!form.name.trim() || !form.service.trim()) {
        setFormError("Enter the package name and service.");
        return;
      }

      if (!Number.isInteger(visits) || visits <= 0) {
        setFormError("Enter a valid number of visits.");
        return;
      }

      if (!Number.isFinite(price) || price <= 0) {
        setFormError("Enter a valid package price.");
        return;
      }

      if (!Number.isInteger(validity) || validity <= 0) {
        setFormError("Enter a valid package validity in days.");
        return;
      }

      const item = {
        ...form,
        name: form.name.trim(),
        service: form.service.trim(),
        description: form.description.trim(),
        visits,
        price,
        validity,
      };

      if (editingItem) {
        setPackagePlans((previous) =>
          previous.map((plan) =>
            plan.id === editingItem.id ? { ...plan, ...item } : plan
          )
        );
      } else {
        setPackagePlans((previous) => [
          ...previous,
          { ...item, id: Date.now() },
        ]);
      }
    }

    if (modalType === "enrollment") {
      const customer = customers.find(
        (item) => String(item.id) === String(form.customerId)
      );
      const plan = membershipPlans.find(
        (item) => String(item.id) === String(form.planId)
      );

      if (!customer || !plan) {
        setFormError("Select a customer and membership plan.");
        return;
      }

      if (!form.startDate) {
        setFormError("Select a membership start date.");
        return;
      }

      const start = new Date(`${form.startDate}T00:00:00`);
      const expiry = new Date(start);
      const amount = Number(plan.duration);

      if (plan.durationUnit === "Days") {
        expiry.setDate(expiry.getDate() + amount);
      } else if (plan.durationUnit === "Months") {
        expiry.setMonth(expiry.getMonth() + amount);
      } else {
        expiry.setFullYear(expiry.getFullYear() + amount);
      }

      setMemberships((previous) => [
        {
          id: Date.now(),
          customerId: customer.id,
          customer: customer.name,
          planId: plan.id,
          plan: plan.name,
          price: plan.price,
          startDate: form.startDate,
          expiryDate: expiry.toLocaleDateString("en-CA"),
          status: "Active",
          paymentStatus: form.paymentStatus,
        },
        ...previous,
      ]);
    }

    if (modalType === "packagePurchase") {
      const customer = customers.find(
        (item) => String(item.id) === String(form.customerId)
      );
      const plan = packagePlans.find(
        (item) => String(item.id) === String(form.packageId)
      );

      if (!customer || !plan) {
        setFormError("Select a customer and service package.");
        return;
      }

      if (!form.purchaseDate) {
        setFormError("Select a purchase date.");
        return;
      }

      setCustomerPackages((previous) => [
        {
          id: Date.now(),
          customerId: customer.id,
          customer: customer.name,
          packageId: plan.id,
          name: plan.name,
          service: plan.service,
          totalVisits: plan.visits,
          usedVisits: 0,
          price: plan.price,
          purchaseDate: form.purchaseDate,
          expiryDate: addDays(form.purchaseDate, plan.validity),
          paymentStatus: form.paymentStatus,
          status: "Active",
        },
        ...previous,
      ]);
    }

    closeModal();
  };

  const deletePlan = (type, id) => {
    const confirmed = window.confirm(
      "Delete this plan? Existing customer enrollments will not be deleted."
    );

    if (!confirmed) return;

    if (type === "membership") {
      setMembershipPlans((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status: "Inactive" } : item
        )
      );
    } else {
      setPackagePlans((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status: "Inactive" } : item
        )
      );
    }
  };

  const recordUsage = (event) => {
    event.preventDefault();

    const count = Number(usageCount);

    if (!Number.isInteger(count) || count <= 0) {
      setFormError("Enter a valid number of visits.");
      return;
    }

    if (!usageItem || count > usageItem.remainingVisits) {
      setFormError("Usage cannot exceed the remaining visits.");
      return;
    }

    setCustomerPackages((previous) =>
      previous.map((item) =>
        item.id === usageItem.id
          ? {
              ...item,
              usedVisits: item.usedVisits + count,
            }
          : item
      )
    );

    setUsageItem(null);
    setUsageCount("1");
    setFormError("");
  };

  const openUsage = (item) => {
    setUsageItem(item);
    setUsageCount("1");
    setFormError("");
  };

  const closeUsage = () => {
    setUsageItem(null);
    setFormError("");
  };

  const updateEnrollmentStatus = (id, status) => {
    setMemberships((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const updatePackageStatus = (id, status) => {
    setCustomerPackages((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const modalTitle = {
    membershipPlan: editingItem
      ? "Edit Membership Plan"
      : "Create Membership Plan",
    packagePlan: editingItem
      ? "Edit Service Package"
      : "Create Service Package",
    enrollment: "Enroll Customer",
    packagePurchase: "Sell Service Package",
  };

  return (
    <div className="memberships-page">
      <div className="memberships-header">
        <div>
          <span className="memberships-eyebrow">CUSTOMER RETENTION</span>
          <h1>Memberships & Packages</h1>
          <p>Manage customer plans, prepaid services and usage.</p>
        </div>

        <div className="memberships-header-actions">
          {activeTab === "memberships" ? (
            <>
              <button
                type="button"
                className="membership-secondary-btn"
                onClick={() => openModal("membershipPlan")}
              >
                <Plus size={16} />
                Create Plan
              </button>
              <button
                type="button"
                className="membership-primary-btn"
                onClick={() => openModal("enrollment")}
              >
                <Plus size={16} />
                Enroll Customer
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="membership-secondary-btn"
                onClick={() => openModal("packagePlan")}
              >
                <Plus size={16} />
                Create Package
              </button>
              <button
                type="button"
                className="membership-primary-btn"
                onClick={() => openModal("packagePurchase")}
              >
                <Plus size={16} />
                Sell Package
              </button>
            </>
          )}
        </div>
      </div>

      <div className="membership-stats-grid">
        <div className="membership-stat-card">
          <div className="membership-stat-icon maroon">
            <Crown size={19} />
          </div>
          <div>
            <span>Active Memberships</span>
            <strong>{activeMembershipCount}</strong>
          </div>
        </div>

        <div className="membership-stat-card">
          <div className="membership-stat-icon purple">
            <Package size={19} />
          </div>
          <div>
            <span>Active Packages</span>
            <strong>{activePackageCount}</strong>
          </div>
        </div>

        <div className="membership-stat-card">
          <div className="membership-stat-icon green">
            <IndianRupee size={19} />
          </div>
          <div>
            <span>Membership Revenue</span>
            <strong>{formatCurrency(membershipRevenue)}</strong>
          </div>
        </div>

        <div className="membership-stat-card">
          <div className="membership-stat-icon orange">
            <Gift size={19} />
          </div>
          <div>
            <span>Package Revenue</span>
            <strong>{formatCurrency(packageRevenue)}</strong>
          </div>
        </div>
      </div>

      <div className="membership-content-card">
        <div className="membership-tabs">
          <button
            type="button"
            className={activeTab === "memberships" ? "active" : ""}
            onClick={() => {
              setActiveTab("memberships");
              setSearch("");
              setStatusFilter("All");
            }}
          >
            <Crown size={16} />
            Memberships
          </button>

          <button
            type="button"
            className={activeTab === "packages" ? "active" : ""}
            onClick={() => {
              setActiveTab("packages");
              setSearch("");
              setStatusFilter("All");
            }}
          >
            <Package size={16} />
            Service Packages
          </button>
        </div>

        <div className="membership-toolbar">
          <div className="membership-search">
            <Search size={16} />
            <input
              type="text"
              placeholder={
                activeTab === "memberships"
                  ? "Search customer or membership..."
                  : "Search customer or package..."
              }
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            {activeTab === "packages" && (
              <option value="Completed">Completed</option>
            )}
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {activeTab === "memberships" ? (
          <>
            <div className="membership-plan-section">
              <div className="membership-subheading">
                <div>
                  <h2>Membership Plans</h2>
                  <p>Plans available for customer enrollment.</p>
                </div>
              </div>

              <div className="membership-plan-grid">
                {membershipPlans.map((plan) => (
                  <div className="membership-plan-card" key={plan.id}>
                    <div className="membership-plan-card-top">
                      <span className="membership-plan-symbol">
                        <Crown size={18} />
                      </span>
                      <span
                        className={`membership-plan-status ${
                          plan.status.toLowerCase()
                        }`}
                      >
                        {plan.status}
                      </span>
                    </div>

                    <h3>{plan.name}</h3>
                    <div className="membership-plan-price">
                      {formatCurrency(plan.price)}
                    </div>
                    <p>
                      {plan.duration} {plan.durationUnit}
                    </p>

                    <div className="membership-plan-benefit">
                      <Gift size={15} />
                      <span>{plan.benefits || "No benefits specified"}</span>
                    </div>

                    <div className="membership-plan-discount">
                      {plan.discount}% service discount
                    </div>

                    <div className="membership-plan-actions">
                      <button
                        type="button"
                        onClick={() => openModal("membershipPlan", plan)}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete"
                        onClick={() => deletePlan("membership", plan.id)}
                      >
                        <Trash2 size={14} />
                        Deactivate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="membership-subheading membership-record-heading">
              <div>
                <h2>Customer Memberships</h2>
                <p>Customer enrollment and membership validity.</p>
              </div>
            </div>

            <div className="membership-table-wrap">
              <table className="membership-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Plan</th>
                    <th>Start Date</th>
                    <th>Expiry Date</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMemberships.length ? (
                    filteredMemberships.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong className="membership-customer-name">
                            {item.customer}
                          </strong>
                        </td>
                        <td>{item.plan}</td>
                        <td>{formatDate(item.startDate)}</td>
                        <td>{formatDate(item.expiryDate)}</td>
                        <td className="membership-money">
                          {formatCurrency(item.price)}
                        </td>
                        <td>
                          <span
                            className={`membership-payment ${
                              item.paymentStatus.toLowerCase()
                            }`}
                          >
                            {item.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`membership-status ${item.displayStatus.toLowerCase()}`}
                          >
                            {item.displayStatus}
                          </span>
                        </td>
                        <td>
                          <div className="membership-row-actions">
                            {item.status !== "Cancelled" && (
                              <button
                                type="button"
                                title="Cancel membership"
                                onClick={() =>
                                  updateEnrollmentStatus(
                                    item.id,
                                    "Cancelled"
                                  )
                                }
                              >
                                <X size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8">
                        <div className="membership-empty">
                          No customer memberships found.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="membership-plan-section">
              <div className="membership-subheading">
                <div>
                  <h2>Service Package Plans</h2>
                  <p>Prepaid services customers can purchase.</p>
                </div>
              </div>

              <div className="membership-plan-grid">
                {packagePlans.map((plan) => (
                  <div className="membership-plan-card package-plan-card" key={plan.id}>
                    <div className="membership-plan-card-top">
                      <span className="membership-plan-symbol package">
                        <Package size={18} />
                      </span>
                      <span
                        className={`membership-plan-status ${
                          plan.status.toLowerCase()
                        }`}
                      >
                        {plan.status}
                      </span>
                    </div>

                    <h3>{plan.name}</h3>
                    <div className="membership-plan-price">
                      {formatCurrency(plan.price)}
                    </div>
                    <p>{plan.service}</p>

                    <div className="package-plan-details">
                      <div>
                        <strong>{plan.visits}</strong>
                        <span>Visits</span>
                      </div>
                      <div>
                        <strong>{plan.validity}</strong>
                        <span>Validity days</span>
                      </div>
                    </div>

                    <div className="membership-plan-benefit">
                      <Gift size={15} />
                      <span>{plan.description || "Prepaid service package"}</span>
                    </div>

                    <div className="membership-plan-actions">
                      <button
                        type="button"
                        onClick={() => openModal("packagePlan", plan)}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete"
                        onClick={() => deletePlan("package", plan.id)}
                      >
                        <Trash2 size={14} />
                        Deactivate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="membership-subheading membership-record-heading">
              <div>
                <h2>Customer Packages</h2>
                <p>Track purchased visits and remaining usage.</p>
              </div>
            </div>

            <div className="membership-table-wrap">
              <table className="membership-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Package</th>
                    <th>Visits</th>
                    <th>Remaining</th>
                    <th>Purchase Date</th>
                    <th>Expiry Date</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackages.length ? (
                    filteredPackages.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong className="membership-customer-name">
                            {item.customer}
                          </strong>
                        </td>
                        <td>
                          <div className="membership-package-name">
                            <strong>{item.name}</strong>
                            <span>{item.service}</span>
                          </div>
                        </td>
                        <td>
                          {item.usedVisits} / {item.totalVisits}
                        </td>
                        <td>
                          <strong className="package-remaining">
                            {item.remainingVisits}
                          </strong>
                        </td>
                        <td>{formatDate(item.purchaseDate)}</td>
                        <td>{formatDate(item.expiryDate)}</td>
                        <td>
                          <span
                            className={`membership-payment ${
                              item.paymentStatus.toLowerCase()
                            }`}
                          >
                            {item.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`membership-status ${item.displayStatus.toLowerCase()}`}
                          >
                            {item.displayStatus}
                          </span>
                        </td>
                        <td>
                          <div className="membership-row-actions">
                            {item.displayStatus === "Active" && (
                              <button
                                type="button"
                                title="Record package usage"
                                onClick={() => openUsage(item)}
                              >
                                <Minus size={15} />
                              </button>
                            )}
                            {item.status !== "Cancelled" && (
                              <button
                                type="button"
                                title="Cancel package"
                                onClick={() =>
                                  updatePackageStatus(item.id, "Cancelled")
                                }
                              >
                                <X size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9">
                        <div className="membership-empty">
                          No customer packages found.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="membership-table-footer">
          Customer records are sample data for this frontend demonstration.
        </div>
      </div>

      {modalType && (
        <div
          className="membership-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="membership-modal" role="dialog" aria-modal="true">
            <div className="membership-modal-header">
              <div>
                <span className="memberships-eyebrow">
                  MEMBERSHIP MANAGEMENT
                </span>
                <h2>{modalTitle[modalType]}</h2>
                <p>Complete the details below.</p>
              </div>
              <button
                type="button"
                className="membership-modal-close"
                onClick={closeModal}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              {modalType === "membershipPlan" && (
                <div className="membership-form-grid">
                  <label className="membership-field full">
                    <span>Plan Name *</span>
                    <input
                      value={form.name || ""}
                      onChange={(event) =>
                        updateForm("name", event.target.value)
                      }
                      placeholder="e.g. Gold Membership"
                    />
                  </label>

                  <label className="membership-field">
                    <span>Price (₹) *</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.price || ""}
                      onChange={(event) =>
                        updateForm("price", event.target.value)
                      }
                    />
                  </label>

                  <label className="membership-field">
                    <span>Duration *</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.duration || ""}
                      onChange={(event) =>
                        updateForm("duration", event.target.value)
                      }
                    />
                  </label>

                  <label className="membership-field">
                    <span>Duration Unit</span>
                    <select
                      value={form.durationUnit || "Months"}
                      onChange={(event) =>
                        updateForm("durationUnit", event.target.value)
                      }
                    >
                      <option>Days</option>
                      <option>Months</option>
                      <option>Years</option>
                    </select>
                  </label>

                  <label className="membership-field">
                    <span>Service Discount (%)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.discount || ""}
                      onChange={(event) =>
                        updateForm("discount", event.target.value)
                      }
                    />
                  </label>

                  <label className="membership-field full">
                    <span>Benefits</span>
                    <textarea
                      rows="3"
                      value={form.benefits || ""}
                      onChange={(event) =>
                        updateForm("benefits", event.target.value)
                      }
                      placeholder="Describe membership benefits"
                    />
                  </label>

                  <label className="membership-field full">
                    <span>Plan Status</span>
                    <select
                      value={form.status || "Active"}
                      onChange={(event) =>
                        updateForm("status", event.target.value)
                      }
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </label>
                </div>
              )}

              {modalType === "packagePlan" && (
                <div className="membership-form-grid">
                  <label className="membership-field full">
                    <span>Package Name *</span>
                    <input
                      value={form.name || ""}
                      onChange={(event) =>
                        updateForm("name", event.target.value)
                      }
                      placeholder="e.g. Hair Spa Package"
                    />
                  </label>

                  <label className="membership-field full">
                    <span>Service *</span>
                    <input
                      value={form.service || ""}
                      onChange={(event) =>
                        updateForm("service", event.target.value)
                      }
                      placeholder="e.g. Hair Spa"
                    />
                  </label>

                  <label className="membership-field">
                    <span>Number of Visits *</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.visits || ""}
                      onChange={(event) =>
                        updateForm("visits", event.target.value)
                      }
                    />
                  </label>

                  <label className="membership-field">
                    <span>Price (₹) *</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.price || ""}
                      onChange={(event) =>
                        updateForm("price", event.target.value)
                      }
                    />
                  </label>

                  <label className="membership-field">
                    <span>Validity (Days) *</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={form.validity || ""}
                      onChange={(event) =>
                        updateForm("validity", event.target.value)
                      }
                    />
                  </label>

                  <label className="membership-field">
                    <span>Plan Status</span>
                    <select
                      value={form.status || "Active"}
                      onChange={(event) =>
                        updateForm("status", event.target.value)
                      }
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </label>

                  <label className="membership-field full">
                    <span>Description</span>
                    <textarea
                      rows="3"
                      value={form.description || ""}
                      onChange={(event) =>
                        updateForm("description", event.target.value)
                      }
                      placeholder="Describe the package"
                    />
                  </label>
                </div>
              )}

              {(modalType === "enrollment" ||
                modalType === "packagePurchase") && (
                <div className="membership-form-grid">
                  <label className="membership-field full">
                    <span>Customer *</span>
                    <select
                      value={form.customerId || ""}
                      onChange={(event) =>
                        updateForm("customerId", event.target.value)
                      }
                    >
                      <option value="">Select customer</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} — {customer.phone}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="membership-field full">
                    <span>
                      {modalType === "enrollment"
                        ? "Membership Plan *"
                        : "Service Package *"}
                    </span>
                    <select
                      value={
                        modalType === "enrollment"
                          ? form.planId || ""
                          : form.packageId || ""
                      }
                      onChange={(event) =>
                        updateForm(
                          modalType === "enrollment" ? "planId" : "packageId",
                          event.target.value
                        )
                      }
                    >
                      <option value="">Select plan</option>
                      {(modalType === "enrollment"
                        ? membershipPlans
                        : packagePlans
                      )
                        .filter((plan) => plan.status === "Active")
                        .map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name} — {formatCurrency(plan.price)}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className="membership-field">
                    <span>
                      {modalType === "enrollment"
                        ? "Start Date *"
                        : "Purchase Date *"}
                    </span>
                    <input
                      type="date"
                      value={
                        modalType === "enrollment"
                          ? form.startDate || ""
                          : form.purchaseDate || ""
                      }
                      onChange={(event) =>
                        updateForm(
                          modalType === "enrollment"
                            ? "startDate"
                            : "purchaseDate",
                          event.target.value
                        )
                      }
                    />
                  </label>

                  <label className="membership-field">
                    <span>Payment Status</span>
                    <select
                      value={form.paymentStatus || "Paid"}
                      onChange={(event) =>
                        updateForm("paymentStatus", event.target.value)
                      }
                    >
                      <option>Paid</option>
                      <option>Pending</option>
                    </select>
                  </label>
                </div>
              )}

              {formError && (
                <div className="membership-form-error">{formError}</div>
              )}

              <div className="membership-modal-footer">
                <button
                  type="button"
                  className="membership-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="membership-primary-btn">
                  {editingItem ? "Save Changes" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {usageItem && (
        <div
          className="membership-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeUsage();
          }}
        >
          <div className="membership-modal usage-modal" role="dialog" aria-modal="true">
            <div className="membership-modal-header">
              <div>
                <span className="memberships-eyebrow">PACKAGE USAGE</span>
                <h2>Record Service Usage</h2>
                <p>{usageItem.customer} — {usageItem.name}</p>
              </div>
              <button
                type="button"
                className="membership-modal-close"
                onClick={closeUsage}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={recordUsage}>
              <div className="usage-summary">
                <div>
                  <span>Total Visits</span>
                  <strong>{usageItem.totalVisits}</strong>
                </div>
                <div>
                  <span>Already Used</span>
                  <strong>{usageItem.usedVisits}</strong>
                </div>
                <div>
                  <span>Remaining</span>
                  <strong>{usageItem.remainingVisits}</strong>
                </div>
              </div>

              <label className="membership-field">
                <span>Visits to Use *</span>
                <input
                  type="number"
                  min="1"
                  max={usageItem.remainingVisits}
                  step="1"
                  value={usageCount}
                  onChange={(event) => {
                    setUsageCount(event.target.value);
                    setFormError("");
                  }}
                />
              </label>

              {formError && (
                <div className="membership-form-error">{formError}</div>
              )}

              <div className="membership-modal-footer">
                <button
                  type="button"
                  className="membership-cancel-btn"
                  onClick={closeUsage}
                >
                  Cancel
                </button>
                <button type="submit" className="membership-primary-btn">
                  Confirm Usage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
