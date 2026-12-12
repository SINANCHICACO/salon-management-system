
import { useEffect, useState } from "react";

import {
  CreditCard,
  Plus,
  Search,
  Pencil,
  CalendarDays,
  Store,
  IndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  X,
  Trash2,
  UserRound,
  Building2,
} from "lucide-react";

import {
  getAllSubscriptions,
  getAllOwners,
  getAllPlans,
  createSubscription,
  updateSubscription,
  renewSubscription,
  deleteSubscription,
} from "../../../services/adminService";

import "./Subscriptions.css";

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`subscriptions-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

const initialForm = {
  owner: "",
  plan: "",
  startDate: "",
  endDate: "",
  amount: "",
  status: "Active",
  paymentStatus: "Pending",
  notes: "",
};

const toDateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Subscriptions({
  search = "",
  setSearch = () => {},
}) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [owners, setOwners] = useState([]);
  const [plans, setPlans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);

  const [form, setForm] = useState(initialForm);

  // =====================================
  // LOAD DATA
  // =====================================

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        subscriptionResponse,
        ownerResponse,
        planResponse,
      ] = await Promise.all([
        getAllSubscriptions(),
        getAllOwners({ limit: 1000 }),
        getAllPlans(),
      ]);

      setSubscriptions(
        subscriptionResponse.subscriptions || []
      );

      setOwners(
        ownerResponse.owners || []
      );

      setPlans(
        planResponse.plans || []
      );
    } catch (err) {
      console.error("Subscription loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load subscription information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // =====================================
  // SUMMARY
  // =====================================

  const activeCount = subscriptions.filter(
    (item) => item.status === "Active"
  ).length;

  const trialCount = subscriptions.filter(
    (item) => item.status === "Trial"
  ).length;

  const expiredCount = subscriptions.filter(
    (item) => item.status === "Expired"
  ).length;

  const pendingPayments = subscriptions.filter(
    (item) =>
      item.paymentStatus === "Pending" ||
      item.paymentStatus === "Unpaid"
  ).length;

  // =====================================
  // HELPERS
  // =====================================

  const getOwnerName = (owner) => {
    if (!owner) return "Unknown owner";

    if (typeof owner === "object") {
      return owner.name || "Unknown owner";
    }

    return (
      owners.find((item) => item._id === owner)?.name ||
      "Unknown owner"
    );
  };

  const getOwnerEmail = (owner) => {
    if (!owner) return "";

    if (typeof owner === "object") {
      return owner.email || "";
    }

    return (
      owners.find((item) => item._id === owner)?.email ||
      ""
    );
  };

  const getOwnerId = (owner) => {
    if (!owner) return "";

    return typeof owner === "object"
      ? owner._id || ""
      : owner;
  };

  const getPlanName = (plan) => {
    if (!plan) return "Unknown plan";

    if (typeof plan === "object") {
      return plan.name || "Unknown plan";
    }

    return (
      plans.find((item) => item._id === plan)?.name ||
      "Unknown plan"
    );
  };

  const getOwnerBusinesses = (subscription) => {
    if (
      Array.isArray(subscription.businesses) &&
      subscription.businesses.length
    ) {
      return subscription.businesses;
    }

    // Compatibility with older subscriptions
    if (subscription.business) {
      return [
        typeof subscription.business === "object"
          ? subscription.business
          : {
              _id: subscription.business,
              name: "Existing salon",
            },
      ];
    }

    return [];
  };

  const getSalonNames = (subscription) => {
    const businesses = getOwnerBusinesses(subscription);

    if (!businesses.length) {
      return "No salons registered";
    }

    return businesses
      .map((business) => business.name || "Unnamed salon")
      .join(", ");
  };

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDurationLabel = (subscription) => {
    if (!subscription.startDate || !subscription.endDate) {
      return "Dates not set";
    }

    const start = new Date(subscription.startDate);
    const end = new Date(subscription.endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return "Invalid dates";
    }

    const days = Math.ceil(
      (end.getTime() - start.getTime()) / 86400000
    );

    if (days < 0) return "End date passed";
    if (days === 0) return "Last day";

    return `${days} days`;
  };

  const filteredSubscriptions = subscriptions.filter((item) => {
    const searchValue = String(search || "").toLowerCase();

    return [
      item._id,
      getOwnerName(item.owner),
      getOwnerEmail(item.owner),
      getSalonNames(item),
      getPlanName(item.plan),
      item.startDate,
      item.endDate,
      item.status,
      item.paymentStatus,
      item.amount,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  // =====================================
  // ACTIVE DATA
  // =====================================

  const activeOwners = owners.filter(
    (item) =>
      item.role === "salon_owner" &&
      item.status === "active"
  );

  const activePlans = plans.filter(
    (item) => item.status === "Active"
  );

  // =====================================
  // PLAN SELECTION
  // =====================================

  const handlePlanChange = (planId) => {
    const selectedPlan = plans.find(
      (item) => item._id === planId
    );

    if (!selectedPlan) {
      setForm((previous) => ({
        ...previous,
        plan: planId,
      }));

      return;
    }

    const start = form.startDate
      ? new Date(`${form.startDate}T00:00:00`)
      : new Date();

    const end = new Date(start);

    end.setDate(
      end.getDate() + Number(selectedPlan.duration || 30)
    );

    setForm((previous) => ({
      ...previous,
      plan: planId,
      amount: selectedPlan.price ?? "",
      endDate: toDateInput(end),
    }));
  };

  // =====================================
  // OPEN CREATE MODAL
  // =====================================

  const handleCreate = () => {
    if (!activeOwners.length || !activePlans.length) {
      window.alert(
        "Please make sure you have at least one active owner and one active subscription plan."
      );

      return;
    }

    const today = toDateInput(new Date());

    setEditingSubscription(null);

    setForm({
      ...initialForm,
      startDate: today,
    });

    setShowModal(true);
  };

  // =====================================
  // OPEN EDIT MODAL
  // =====================================

  const handleEdit = (subscription) => {
    setEditingSubscription(subscription);

    setForm({
      owner: getOwnerId(subscription.owner),
      plan:
        subscription.plan?._id ||
        subscription.plan ||
        "",
      startDate: toDateInput(subscription.startDate),
      endDate: toDateInput(subscription.endDate),
      amount: subscription.amount ?? "",
      status: subscription.status || "Active",
      paymentStatus: subscription.paymentStatus || "Pending",
      notes: subscription.notes || "",
    });

    setShowModal(true);
  };

  // =====================================
  // SAVE SUBSCRIPTION
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.startDate || !form.endDate) {
      window.alert("Please select both subscription dates.");
      return;
    }

    if (
      new Date(form.endDate) <= new Date(form.startDate)
    ) {
      window.alert("End date must be after the start date.");
      return;
    }

    if (
      form.amount === "" ||
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) < 0
    ) {
      window.alert("Please enter a valid subscription amount.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        startDate: form.startDate,
        endDate: form.endDate,
        amount: Number(form.amount),
        status: form.status,
        paymentStatus: form.paymentStatus,
        notes: form.notes,
      };

      if (editingSubscription) {
        await updateSubscription(
          editingSubscription._id,
          payload
        );
      } else {
        if (!form.owner || !form.plan) {
          window.alert(
            "Please select an owner and subscription plan."
          );

          return;
        }

        await createSubscription({
          ...payload,
          owner: form.owner,
          plan: form.plan,
        });
      }

      setShowModal(false);
      setEditingSubscription(null);
      setForm(initialForm);

      await loadData();

      window.alert(
        editingSubscription
          ? "Subscription updated successfully."
          : "Subscription assigned to owner successfully."
      );
    } catch (err) {
      console.error("Subscription save error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to save subscription."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // DELETE SUBSCRIPTION
  // =====================================

  const handleDelete = async (subscription) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the subscription for ${getOwnerName(
        subscription.owner
      )}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionId(subscription._id);

      await deleteSubscription(subscription._id);

      await loadData();

      window.alert("Subscription deleted successfully.");
    } catch (err) {
      console.error("Delete subscription error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to delete subscription."
      );
    } finally {
      setActionId(null);
    }
  };

  // =====================================
  // RENEW SUBSCRIPTION
  // =====================================

  const handleRenew = async (subscription) => {
    const confirmed = window.confirm(
      `Are you sure you want to renew the subscription for ${getOwnerName(
        subscription.owner
      )}?`
    );

    if (!confirmed) return;

    try {
      setActionId(subscription._id);

      await renewSubscription(subscription._id, {
        paymentStatus: "Pending",
      });

      await loadData();

      window.alert("Subscription renewed successfully.");
    } catch (err) {
      console.error("Subscription renewal error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to renew subscription."
      );
    } finally {
      setActionId(null);
    }
  };

  // =====================================
  // CLOSE MODAL
  // =====================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingSubscription(null);
    setForm(initialForm);
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="subscriptions-page">

      {/* PAGE HEADING */}

      <div className="subscriptions-page-heading">
        <div>
          <span className="subscriptions-eyebrow">
            SUBSCRIPTION CONTROL
          </span>

          <h2>Subscription Management</h2>

          <p>
            Assign plans to salon owners and manage their
            subscription periods and payments.
          </p>
        </div>

        <button
          className="subscriptions-primary-btn"
          onClick={handleCreate}
          type="button"
        >
          <Plus size={18} />
          Assign Subscription
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="subscriptions-summary-grid">

        <div className="subscriptions-summary-card">
          <div className="subscriptions-summary-icon">
            <CreditCard size={20} />
          </div>

          <div>
            <span>Total Subscriptions</span>
            <strong>{subscriptions.length}</strong>
          </div>
        </div>

        <div className="subscriptions-summary-card">
          <div className="subscriptions-summary-icon success">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Active</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="subscriptions-summary-card">
          <div className="subscriptions-summary-icon warning">
            <Clock size={20} />
          </div>

          <div>
            <span>Trial</span>
            <strong>{trialCount}</strong>
          </div>
        </div>

        <div className="subscriptions-summary-card">
          <div className="subscriptions-summary-icon danger">
            <AlertCircle size={20} />
          </div>

          <div>
            <span>Expired</span>
            <strong>{expiredCount}</strong>
          </div>
        </div>

        <div className="subscriptions-summary-card">
          <div className="subscriptions-summary-icon warning">
            <IndianRupee size={20} />
          </div>

          <div>
            <span>Pending Payments</span>
            <strong>{pendingPayments}</strong>
          </div>
        </div>

      </div>

      {/* SUBSCRIPTIONS TABLE */}

      <section className="subscriptions-panel">

        <div className="subscriptions-panel-heading">
          <div>
            <h3>All Subscriptions</h3>

            <p>
              View owner subscriptions and their registered salons.
            </p>
          </div>

          <span className="subscriptions-record-count">
            {filteredSubscriptions.length} records
          </span>
        </div>

        {/* SEARCH */}

        <div className="subscriptions-toolbar">
          <div className="subscriptions-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search owner, salon, plan or status..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="subscriptions-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {/* TABLE */}

        <div className="subscriptions-table-wrap">
          <table className="subscriptions-table">

            <thead>
              <tr>
                <th>Subscription</th>
                <th>Owner</th>
                <th>Salons / Businesses</th>
                <th>Plan</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="10">
                    <div className="subscriptions-empty">
                      Loading subscriptions...
                    </div>
                  </td>
                </tr>
              ) : filteredSubscriptions.length > 0 ? (
                filteredSubscriptions.map((item) => {
                  const businesses = getOwnerBusinesses(item);

                  return (
                    <tr key={item._id}>

                      <td>
                        <div className="subscriptions-id">
                          <CreditCard size={16} />

                          <div>
                            <strong>
                              {String(item._id)
                                .slice(-8)
                                .toUpperCase()}
                            </strong>

                            <small>
                              {getDurationLabel(item)}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="subscriptions-owner">
                          <UserRound size={16} />

                          <div>
                            <strong>
                              {getOwnerName(item.owner)}
                            </strong>

                            <small>
                              {getOwnerEmail(item.owner)}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="subscriptions-business-list">
                          {businesses.length ? (
                            businesses.map((business) => (
                              <div
                                className="subscriptions-salon"
                                key={business._id}
                              >
                                <Store size={14} />
                                <span>{business.name}</span>
                              </div>
                            ))
                          ) : (
                            <span className="subscriptions-no-business">
                              No salons registered
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span className="subscriptions-plan">
                          {getPlanName(item.plan)}
                        </span>
                      </td>

                      <td>
                        <div className="subscriptions-date">
                          <CalendarDays size={14} />
                          {formatDate(item.startDate)}
                        </div>
                      </td>

                      <td>{formatDate(item.endDate)}</td>

                      <td>
                        <strong className="subscriptions-amount">
                          ₹
                          {Number(item.amount || 0).toLocaleString(
                            "en-IN"
                          )}
                        </strong>
                      </td>

                      <td>
                        <StatusBadge status={item.paymentStatus} />
                      </td>

                      <td>
                        <StatusBadge status={item.status} />
                      </td>

                      <td>
                        <div className="subscriptions-actions">

                          <button
                            type="button"
                            className="subscriptions-edit-btn"
                            title="Edit subscription"
                            onClick={() => handleEdit(item)}
                            disabled={actionId === item._id || saving}
                          >
                            <Pencil size={16} />
                          </button>

                          {item.status !== "Cancelled" && (
                            <button
                              type="button"
                              className="subscriptions-edit-btn"
                              title="Renew subscription"
                              onClick={() => handleRenew(item)}
                              disabled={actionId === item._id || saving}
                            >
                              <RefreshCw size={16} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="subscriptions-delete-btn"
                            title="Delete subscription"
                            onClick={() => handleDelete(item)}
                            disabled={actionId === item._id || saving}
                          >
                            {actionId === item._id ? (
                              <RefreshCw size={16} />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="10">
                    <div className="subscriptions-empty">
                      <CreditCard size={34} />

                      <strong>No subscriptions found</strong>

                      <span>
                        {search
                          ? "Try another search term."
                          : "Assign a subscription plan to an owner to get started."}
                      </span>

                      {!search && (
                        <button
                          className="subscriptions-primary-btn"
                          onClick={handleCreate}
                          type="button"
                        >
                          <Plus size={16} />
                          Assign Subscription
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </section>

      {/* CREATE / EDIT MODAL */}

      {showModal && (
        <div
          className="subscriptions-modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="subscriptions-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="subscriptions-modal-header">
              <div>
                <span className="subscriptions-eyebrow">
                  SUBSCRIPTION CONTROL
                </span>

                <h3>
                  {editingSubscription
                    ? "Edit Subscription"
                    : "Assign Subscription"}
                </h3>

                <p>
                  {editingSubscription
                    ? "Update the owner's subscription details."
                    : "Assign a subscription plan to a salon owner."}
                </p>
              </div>

              <button
                type="button"
                className="subscriptions-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="subscriptions-modal-body">

                {!editingSubscription && (
                  <>
                    {/* OWNER */}

                    <div className="subscriptions-form-group">
                      <label>Select Owner *</label>

                      <select
                        value={form.owner}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            owner: event.target.value,
                          })
                        }
                        required
                      >
                        <option value="">
                          Choose an owner
                        </option>

                        {activeOwners.map((owner) => (
                          <option
                            key={owner._id}
                            value={owner._id}
                          >
                            {owner.name} — {owner.email}
                          </option>
                        ))}
                      </select>

                      {form.owner && (
                        <small className="subscriptions-owner-hint">
                          {(() => {
                            const selectedOwner = owners.find(
                              (owner) => owner._id === form.owner
                            );

                            return selectedOwner?.businessCount ??
                              "Owner selected";
                          })()}{" "}
                          {owners.find(
                            (owner) => owner._id === form.owner
                          )?.businessCount === 1
                            ? "business"
                            : "businesses"} registered under this owner.
                        </small>
                      )}
                    </div>

                    {/* PLAN */}

                    <div className="subscriptions-form-group">
                      <label>Select Plan *</label>

                      <select
                        value={form.plan}
                        onChange={(event) =>
                          handlePlanChange(event.target.value)
                        }
                        required
                      >
                        <option value="">
                          Choose a plan
                        </option>

                        {activePlans.map((plan) => (
                          <option
                            key={plan._id}
                            value={plan._id}
                          >
                            {plan.name} — ₹
                            {Number(plan.price || 0).toLocaleString(
                              "en-IN"
                            )}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {/* EXISTING SUBSCRIPTION INFO */}

                {editingSubscription && (
                  <div className="subscriptions-selected-info">

                    <div>
                      <span>Owner</span>

                      <strong>
                        {getOwnerName(editingSubscription.owner)}
                      </strong>

                      <small>
                        {getOwnerEmail(editingSubscription.owner)}
                      </small>
                    </div>

                    <div>
                      <span>Plan</span>

                      <strong>
                        {getPlanName(editingSubscription.plan)}
                      </strong>
                    </div>

                    <div>
                      <span>Salons / Businesses</span>

                      <strong>
                        {getSalonNames(editingSubscription)}
                      </strong>
                    </div>

                  </div>
                )}

                {/* DATES */}

                <div className="subscriptions-form-row">

                  <div className="subscriptions-form-group">
                    <label>Start Date *</label>

                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          startDate: event.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="subscriptions-form-group">
                    <label>End Date *</label>

                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          endDate: event.target.value,
                        })
                      }
                      min={form.startDate || undefined}
                      required
                    />
                  </div>

                </div>

                {/* AMOUNT */}

                <div className="subscriptions-form-group">
                  <label>Subscription Amount (₹) *</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        amount: event.target.value,
                      })
                    }
                    placeholder="Enter amount"
                    required
                  />
                </div>

                {/* STATUS */}

                <div className="subscriptions-form-row">

                  <div className="subscriptions-form-group">
                    <label>Subscription Status</label>

                    <select
                      value={form.status}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          status: event.target.value,
                        })
                      }
                    >
                      <option value="Active">Active</option>
                      <option value="Trial">Trial</option>
                      <option value="Expired">Expired</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="subscriptions-form-group">
                    <label>Payment Status</label>

                    <select
                      value={form.paymentStatus}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          paymentStatus: event.target.value,
                        })
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Unpaid">Unpaid</option>
                      <option value="Trial">Trial</option>
                    </select>
                  </div>

                </div>

                {/* NOTES */}

                <div className="subscriptions-form-group">
                  <label>Notes</label>

                  <textarea
                    rows="3"
                    maxLength="1000"
                    value={form.notes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        notes: event.target.value,
                      })
                    }
                    placeholder="Add subscription notes (optional)"
                  />
                </div>

              </div>

              {/* MODAL ACTIONS */}

              <div className="subscriptions-modal-actions">

                <button
                  type="button"
                  className="subscriptions-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="subscriptions-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingSubscription
                      ? "Save Changes"
                      : "Assign Subscription"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
