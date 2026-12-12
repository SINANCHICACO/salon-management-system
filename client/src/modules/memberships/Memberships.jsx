
import { useEffect, useMemo, useState } from "react";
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

import api from "../../services/api";

import {
  getMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  updateMembershipPlanStatus,
  getServicePackagePlans,
  createServicePackagePlan,
  updateServicePackagePlan,
  updateServicePackagePlanStatus,
  getCustomerMemberships,
  createCustomerMembership,
  updateCustomerMembershipStatus,
  getCustomerPackages,
  createCustomerPackage,
  useCustomerPackageVisit,
  updateCustomerPackageStatus,
} from "../../services/membershipService";

import "./Memberships.css";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const today = new Date().toLocaleDateString("en-CA");

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const value = String(date).split("T")[0];
  const parsed = new Date(`${value}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateInputValue = (date) => {
  if (!date) return today;
  return String(date).split("T")[0];
};

const extractList = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const getId = (item) => item?._id || item?.id;

const getMembershipStatus = (membership) => {
  if (membership.status === "Cancelled") return "Cancelled";

  if (new Date(membership.expiryDate) < new Date(today)) {
    return "Expired";
  }

  return membership.status || "Active";
};

const getPackageStatus = (item) => {
  if (item.status === "Cancelled") return "Cancelled";

  if (
    Number(item.remainingVisits) <= 0 ||
    Number(item.usedVisits) >= Number(item.totalVisits)
  ) {
    return "Completed";
  }

  if (new Date(item.expiryDate) < new Date(today)) {
    return "Expired";
  }

  return item.status || "Active";
};

const normalizeMembership = (item) => ({
  ...item,
  id: getId(item),
  customerId: item.customerId?._id || item.customerId,
  customer:
    item.customerId?.name ||
    item.customer ||
    "Unknown Customer",
  phone: item.customerId?.phone || item.phone || "",
  planId: item.planId?._id || item.planId,
  plan: item.planId?.name || item.plan || "Membership",
  price: Number(item.price || 0),
  startDate: getDateInputValue(item.startDate),
  expiryDate: getDateInputValue(item.expiryDate),
});

const normalizePackage = (item) => {
  const totalVisits = Number(item.totalVisits || 0);
  const usedVisits = Number(item.usedVisits || 0);

  return {
    ...item,
    id: getId(item),
    customerId: item.customerId?._id || item.customerId,
    customer:
      item.customerId?.name ||
      item.customer ||
      "Unknown Customer",
    phone: item.customerId?.phone || item.phone || "",
    packageId: item.planId?._id || item.planId,
    name: item.packageName || item.name || item.planId?.name || "Package",
    service: item.service || item.planId?.service || "",
    totalVisits,
    usedVisits,
    remainingVisits:
      item.remainingVisits !== undefined
        ? Number(item.remainingVisits)
        : Math.max(0, totalVisits - usedVisits),
    price: Number(item.price || 0),
    purchaseDate: getDateInputValue(item.purchaseDate),
    expiryDate: getDateInputValue(item.expiryDate),
  };
};

// --------------------------------------------------
// INITIAL FORM VALUES
// --------------------------------------------------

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

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function Memberships() {
  const [activeTab, setActiveTab] = useState("memberships");

  const [membershipPlans, setMembershipPlans] = useState([]);
  const [packagePlans, setPackagePlans] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [customerPackages, setCustomerPackages] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalType, setModalType] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState("");

  const [usageItem, setUsageItem] = useState(null);
  const [usageCount, setUsageCount] = useState("1");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [usageSaving, setUsageSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  const loadData = async () => {
    try {
      setLoading(true);
      setPageError("");

      const [
        membershipPlanResponse,
        packagePlanResponse,
        membershipResponse,
        customerPackageResponse,
        customerResponse,
      ] = await Promise.all([
        getMembershipPlans(),
        getServicePackagePlans(),
        getCustomerMemberships(),
        getCustomerPackages(),
        api.get("/customers"),
      ]);

      setMembershipPlans(
        extractList(membershipPlanResponse, ["data", "plans"])
      );

      setPackagePlans(
        extractList(packagePlanResponse, ["data", "packages", "plans"])
      );

      const membershipList = extractList(membershipResponse, [
        "memberships",
        "data",
      ]);

      setMemberships(membershipList.map(normalizeMembership));

      const packageList = extractList(customerPackageResponse, [
        "packages",
        "data",
      ]);

      setCustomerPackages(packageList.map(normalizePackage));

      const customerList = extractList(customerResponse.data, [
        "customers",
        "data",
      ]);

      setCustomers(customerList);
    } catch (error) {
      console.error("Membership loading error:", error);

      setPageError(
        error.response?.data?.message ||
          "Unable to load membership data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --------------------------------------------------
  // CURRENT RECORDS AND STATISTICS
  // --------------------------------------------------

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
        remainingVisits: Math.max(
          0,
          Number(item.remainingVisits ?? item.totalVisits - item.usedVisits)
        ),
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
    .reduce((sum, item) => sum + Number(item.price || 0), 0);

  const packageRevenue = customerPackages
    .filter((item) => item.paymentStatus === "Paid")
    .reduce((sum, item) => sum + Number(item.price || 0), 0);

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredMemberships = currentMemberships.filter((item) => {
    const term = search.toLowerCase().trim();

    const matchesSearch =
      !term ||
      `${item.customer} ${item.plan} ${item.phone}`
        .toLowerCase()
        .includes(term);

    return (
      matchesSearch &&
      (statusFilter === "All" ||
        item.displayStatus === statusFilter)
    );
  });

  const filteredPackages = currentPackages.filter((item) => {
    const term = search.toLowerCase().trim();

    const matchesSearch =
      !term ||
      `${item.customer} ${item.name} ${item.service} ${item.phone}`
        .toLowerCase()
        .includes(term);

    return (
      matchesSearch &&
      (statusFilter === "All" ||
        item.displayStatus === statusFilter)
    );
  });

  // --------------------------------------------------
  // FORM HELPERS
  // --------------------------------------------------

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
    if (saving) return;

    setModalType("");
    setEditingItem(null);
    setForm({});
    setFormError("");
  };

  // --------------------------------------------------
  // SAVE FORM
  // --------------------------------------------------

  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    setFormError("");

    try {
      setSaving(true);

      // ----------------------------------------------
      // MEMBERSHIP PLAN
      // ----------------------------------------------

      if (modalType === "membershipPlan") {
        const price = Number(form.price);
        const duration = Number(form.duration);
        const discount = Number(form.discount);

        if (!form.name?.trim()) {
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

        if (
          !Number.isFinite(discount) ||
          discount < 0 ||
          discount > 100
        ) {
          setFormError("Discount must be between 0 and 100.");
          return;
        }

        const payload = {
          name: form.name.trim(),
          price,
          duration,
          durationUnit: form.durationUnit,
          discount,
          benefits: (form.benefits || "").trim(),
          status: form.status,
        };

        if (editingItem) {
          await updateMembershipPlan(
            editingItem._id,
            payload
          );
        } else {
          await createMembershipPlan(payload);
        }
      }

      // ----------------------------------------------
      // SERVICE PACKAGE PLAN
      // ----------------------------------------------

      if (modalType === "packagePlan") {
        const price = Number(form.price);
        const visits = Number(form.visits);
        const validity = Number(form.validity);

        if (!form.name?.trim() || !form.service?.trim()) {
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

        const payload = {
          name: form.name.trim(),
          service: form.service.trim(),
          visits,
          price,
          validity,
          description: (form.description || "").trim(),
          status: form.status,
        };

        if (editingItem) {
          await updateServicePackagePlan(
            editingItem._id,
            payload
          );
        } else {
          await createServicePackagePlan(payload);
        }
      }

      // ----------------------------------------------
      // CUSTOMER MEMBERSHIP ENROLLMENT
      // ----------------------------------------------

      if (modalType === "enrollment") {
        if (!form.customerId || !form.planId) {
          setFormError("Select a customer and membership plan.");
          return;
        }

        if (!form.startDate) {
          setFormError("Select a membership start date.");
          return;
        }

        await createCustomerMembership({
          customerId: form.customerId,
          planId: form.planId,
          startDate: form.startDate,
          paymentStatus: form.paymentStatus,
        });
      }

      // ----------------------------------------------
      // CUSTOMER PACKAGE PURCHASE
      // ----------------------------------------------

      if (modalType === "packagePurchase") {
        if (!form.customerId || !form.packageId) {
          setFormError("Select a customer and service package.");
          return;
        }

        if (!form.purchaseDate) {
          setFormError("Select a purchase date.");
          return;
        }

        await createCustomerPackage({
          customerId: form.customerId,
          planId: form.packageId,
          purchaseDate: form.purchaseDate,
          paymentStatus: form.paymentStatus,
        });
      }

      await loadData();
      closeModal();
    } catch (error) {
      console.error("Membership save error:", error);

      setFormError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to save. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // DEACTIVATE PLANS
  // --------------------------------------------------

  const deletePlan = async (type, id) => {
    const confirmed = window.confirm(
      "Deactivate this plan? Existing customer enrollments will not be deleted."
    );

    if (!confirmed) return;

    try {
      if (type === "membership") {
        await updateMembershipPlanStatus(id, "Inactive");
      } else {
        await updateServicePackagePlanStatus(id, "Inactive");
      }

      await loadData();
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to deactivate this plan."
      );
    }
  };

  // --------------------------------------------------
  // RECORD PACKAGE USAGE
  // --------------------------------------------------

  const openUsage = (item) => {
    setUsageItem(item);
    setUsageCount("1");
    setFormError("");
  };

  const closeUsage = () => {
    if (usageSaving) return;

    setUsageItem(null);
    setUsageCount("1");
    setFormError("");
  };

  const recordUsage = async (event) => {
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

    try {
      setUsageSaving(true);
      setFormError("");

      // The backend endpoint deducts one visit per request.
      // Call it once for each visit requested.
      for (let index = 0; index < count; index += 1) {
        await useCustomerPackageVisit(usageItem._id);
      }

      setUsageItem(null);
      setUsageCount("1");

      await loadData();
    } catch (error) {
      console.error("Package usage error:", error);

      setFormError(
        error.response?.data?.message ||
          "Unable to record package usage. Refresh the page to check the remaining visits."
      );

      await loadData();
    } finally {
      setUsageSaving(false);
    }
  };

  // --------------------------------------------------
  // UPDATE CUSTOMER MEMBERSHIP STATUS
  // --------------------------------------------------

  const updateEnrollmentStatus = async (id, status) => {
    if (status === "Cancelled") {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this membership?"
      );

      if (!confirmed) return;
    }

    try {
      await updateCustomerMembershipStatus(id, status);
      await loadData();
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to update membership status."
      );
    }
  };

  // --------------------------------------------------
  // UPDATE CUSTOMER PACKAGE STATUS
  // --------------------------------------------------

  const updatePackageStatus = async (id, status) => {
    if (status === "Cancelled") {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this package?"
      );

      if (!confirmed) return;
    }

    try {
      await updateCustomerPackageStatus(id, status);
      await loadData();
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to update package status."
      );
    }
  };

  // --------------------------------------------------
  // MODAL TITLES
  // --------------------------------------------------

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

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

return (
  <div className="memberships-page">
    <div className="page-breadcrumb">
      <span>Customer Growth</span>
      <span className="breadcrumb-separator">/</span>
      <strong>Memberships & Packages</strong>
    </div>

    <div className="memberships-header">
        <div>
          <h1>Memberships & Packages</h1>

          <p>
            Manage customer plans, prepaid services and usage.
          </p>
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

      {/* STATISTICS */}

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

      {pageError && (
        <div className="membership-form-error">
          {pageError}
          <button type="button" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      <div className="membership-content-card">
        {/* TABS */}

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

        {/* TOOLBAR */}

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

        {loading ? (
          <div className="membership-empty">
            Loading membership data...
          </div>
        ) : activeTab === "memberships" ? (
          <>
            {/* MEMBERSHIP PLANS */}

            <div className="membership-plan-section">
              <div className="membership-subheading">
                <div>
                  <h2>Membership Plans</h2>
                  <p>
                    Plans available for customer enrollment.
                  </p>
                </div>
              </div>

              <div className="membership-plan-grid">
                {membershipPlans.map((plan) => (
                  <div
                    className="membership-plan-card"
                    key={plan._id}
                  >
                    <div className="membership-plan-card-top">
                      <span className="membership-plan-symbol">
                        <Crown size={18} />
                      </span>

                      <span
                        className={`membership-plan-status ${(
                          plan.status || "Active"
                        ).toLowerCase()}`}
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
                      <span>
                        {plan.benefits || "No benefits specified"}
                      </span>
                    </div>

                    <div className="membership-plan-discount">
                      {plan.discount}% service discount
                    </div>

                    <div className="membership-plan-actions">
                      <button
                        type="button"
                        onClick={() =>
                          openModal("membershipPlan", plan)
                        }
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      {plan.status === "Active" && (
                        <button
                          type="button"
                          className="delete"
                          onClick={() =>
                            deletePlan("membership", plan._id)
                          }
                        >
                          <Trash2 size={14} />
                          Deactivate
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {membershipPlans.length === 0 && (
                  <div className="membership-empty">
                    No membership plans created yet.
                  </div>
                )}
              </div>
            </div>

            {/* CUSTOMER MEMBERSHIPS */}

            <div className="membership-subheading membership-record-heading">
              <div>
                <h2>Customer Memberships</h2>
                <p>
                  Customer enrollment and membership validity.
                </p>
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
                      <tr key={item._id}>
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
                            className={`membership-payment ${(
                              item.paymentStatus || "Pending"
                            ).toLowerCase()}`}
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
                                    item._id,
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
            {/* SERVICE PACKAGE PLANS */}

            <div className="membership-plan-section">
              <div className="membership-subheading">
                <div>
                  <h2>Service Package Plans</h2>
                  <p>
                    Prepaid services customers can purchase.
                  </p>
                </div>
              </div>

              <div className="membership-plan-grid">
                {packagePlans.map((plan) => (
                  <div
                    className="membership-plan-card package-plan-card"
                    key={plan._id}
                  >
                    <div className="membership-plan-card-top">
                      <span className="membership-plan-symbol package">
                        <Package size={18} />
                      </span>

                      <span
                        className={`membership-plan-status ${(
                          plan.status || "Active"
                        ).toLowerCase()}`}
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
                      <span>
                        {plan.description || "Prepaid service package"}
                      </span>
                    </div>

                    <div className="membership-plan-actions">
                      <button
                        type="button"
                        onClick={() =>
                          openModal("packagePlan", plan)
                        }
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      {plan.status === "Active" && (
                        <button
                          type="button"
                          className="delete"
                          onClick={() =>
                            deletePlan("package", plan._id)
                          }
                        >
                          <Trash2 size={14} />
                          Deactivate
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {packagePlans.length === 0 && (
                  <div className="membership-empty">
                    No service package plans created yet.
                  </div>
                )}
              </div>
            </div>

            {/* CUSTOMER PACKAGES */}

            <div className="membership-subheading membership-record-heading">
              <div>
                <h2>Customer Packages</h2>
                <p>
                  Track purchased visits and remaining usage.
                </p>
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
                      <tr key={item._id}>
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
                            className={`membership-payment ${(
                              item.paymentStatus || "Pending"
                            ).toLowerCase()}`}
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
                                  updatePackageStatus(
                                    item._id,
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
          Membership and package records are saved in your database.
        </div>
      </div>

      {/* CREATE / EDIT / PURCHASE MODAL */}

      {modalType && (
        <div
          className="membership-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="membership-modal"
            role="dialog"
            aria-modal="true"
          >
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
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              {/* MEMBERSHIP PLAN FORM */}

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
                      value={form.discount ?? "0"}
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

              {/* SERVICE PACKAGE PLAN FORM */}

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

              {/* CUSTOMER ENROLLMENT / PACKAGE PURCHASE */}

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
                        <option
                          key={getId(customer)}
                          value={getId(customer)}
                        >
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
                          modalType === "enrollment"
                            ? "planId"
                            : "packageId",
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
                          <option
                            key={plan._id}
                            value={plan._id}
                          >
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
                      <option>Partial</option>
                    </select>
                  </label>
                </div>
              )}

              {formError && (
                <div className="membership-form-error">
                  {formError}
                </div>
              )}

              <div className="membership-modal-footer">
                <button
                  type="button"
                  className="membership-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="membership-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PACKAGE USAGE MODAL */}

      {usageItem && (
        <div
          className="membership-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeUsage();
          }}
        >
          <div
            className="membership-modal usage-modal"
            role="dialog"
            aria-modal="true"
          >
            <div className="membership-modal-header">
              <div>
                <span className="memberships-eyebrow">
                  PACKAGE USAGE
                </span>

                <h2>Record Service Usage</h2>

                <p>
                  {usageItem.customer} — {usageItem.name}
                </p>
              </div>

              <button
                type="button"
                className="membership-modal-close"
                onClick={closeUsage}
                aria-label="Close"
                disabled={usageSaving}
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
                <div className="membership-form-error">
                  {formError}
                </div>
              )}

              <div className="membership-modal-footer">
                <button
                  type="button"
                  className="membership-cancel-btn"
                  onClick={closeUsage}
                  disabled={usageSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="membership-primary-btn"
                  disabled={usageSaving}
                >
                  {usageSaving ? "Recording..." : "Confirm Usage"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
