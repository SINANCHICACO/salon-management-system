
import { useEffect, useState } from "react";

import {
  Layers,
  Plus,
  Search,
  Pencil,
  Power,
  Crown,
  Building2,
  Users,
  IndianRupee,
  CalendarDays,
  CheckCircle2,
  X,
  RefreshCw,
  Trash2,
} from "lucide-react";

import {
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan,
} from "../../../services/adminService";

import "./Plans.css";

const initialForm = {
  name: "",
  price: 0,
  duration: 30,
  branches: 1,
  employees: 5,
  status: "Active",
};

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`plans-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

export default function Plans({
  search = "",
  setSearch = () => {},
}) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [form, setForm] = useState(initialForm);

  // LOAD PLANS
  const loadPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllPlans();

      setPlans(response.plans || []);
    } catch (err) {
      console.error("Load plans error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load subscription plans."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  // SUMMARY
  const activePlans = plans.filter(
    (plan) => plan.status === "Active"
  ).length;

  const inactivePlans = plans.filter(
    (plan) => plan.status === "Inactive"
  ).length;

  const averagePrice = plans.length
    ? Math.round(
        plans.reduce(
          (total, plan) =>
            total + Number(plan.price || 0),
          0
        ) / plans.length
      )
    : 0;

  // SEARCH
  const filteredPlans = plans.filter((plan) =>
    [
      plan._id,
      plan.name,
      plan.price,
      plan.duration,
      plan.branches,
      plan.employees,
      plan.status,
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  // OPEN CREATE MODAL
  const handleCreate = () => {
    setEditingPlan(null);
    setForm({ ...initialForm });
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (plan) => {
    setEditingPlan(plan);

    setForm({
      name: plan.name || "",
      price: plan.price ?? 0,
      duration: plan.duration ?? 30,
      branches: plan.branches ?? 1,
      employees: plan.employees ?? 5,
      status: plan.status || "Active",
    });

    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingPlan(null);
    setForm({ ...initialForm });
  };

  // FORM INPUT
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // SAVE PLAN
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      return alert("Enter a plan name.");
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      return alert("Enter a valid plan price.");
    }

    if (
      !Number.isInteger(Number(form.duration)) ||
      Number(form.duration) < 1
    ) {
      return alert("Duration must be at least one whole day.");
    }

    if (
      !Number.isInteger(Number(form.branches)) ||
      Number(form.branches) < 1
    ) {
      return alert("Branch limit must be at least one.");
    }

    if (
      !Number.isInteger(Number(form.employees)) ||
      Number(form.employees) < 1
    ) {
      return alert("Employee limit must be at least one.");
    }

    const planData = {
      name: form.name.trim(),
      price: Number(form.price),
      duration: Number(form.duration),
      branches: Number(form.branches),
      employees: Number(form.employees),
      status: form.status,
    };

    try {
      setSaving(true);
      setError("");

      if (editingPlan) {
        await updatePlan(editingPlan._id, planData);
      } else {
        await createPlan(planData);
      }

      setShowModal(false);
      setEditingPlan(null);
      setForm({ ...initialForm });

      await loadPlans();
    } catch (err) {
      console.error("Save plan error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to save subscription plan."
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE PLAN
  const handleDelete = async (plan) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${plan.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionId(plan._id);
      setError("");

      await deletePlan(plan._id);

      await loadPlans();

      window.alert("Plan deleted successfully.");
    } catch (err) {
      console.error("Delete plan error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to delete subscription plan."
      );
    } finally {
      setActionId(null);
    }
  };

  // RENDER
  return (
    <div className="plans-page">

      {/* PAGE HEADING */}
      <div className="plans-page-heading">
        <div>
          <span className="plans-eyebrow">
            REVENUE CONFIGURATION
          </span>

          <h2>Subscription Plans</h2>

          <p>
            Create pricing plans and define the limits and access
            available to each salon.
          </p>
        </div>

        <button
          className="plans-primary-btn"
          onClick={handleCreate}
          type="button"
        >
          <Plus size={18} />
          Create New Plan
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="plans-summary-grid">

        <div className="plans-summary-card">
          <div className="plans-summary-icon">
            <Layers size={20} />
          </div>

          <div>
            <span>Total Plans</span>
            <strong>{plans.length}</strong>
          </div>
        </div>

        <div className="plans-summary-card">
          <div className="plans-summary-icon success">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Active Plans</span>
            <strong>{activePlans}</strong>
          </div>
        </div>

        <div className="plans-summary-card">
          <div className="plans-summary-icon danger">
            <Power size={20} />
          </div>

          <div>
            <span>Inactive Plans</span>
            <strong>{inactivePlans}</strong>
          </div>
        </div>

        <div className="plans-summary-card">
          <div className="plans-summary-icon warning">
            <IndianRupee size={20} />
          </div>

          <div>
            <span>Average Plan Price</span>

            <strong>
              ₹{averagePrice.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

      </div>

      {/* PLAN LIST */}
      <section className="plans-panel">

        <div className="plans-panel-heading">
          <div>
            <h3>Available Subscription Plans</h3>

            <p>
              Manage pricing, limits and availability of your plans.
            </p>
          </div>

          <span className="plans-record-count">
            {filteredPlans.length} plans
          </span>
        </div>

        {/* SEARCH */}
        <div className="plans-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search plans by name, price or status..."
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

        {/* LOADING */}
        {loading ? (
          <div className="plans-empty">
            <RefreshCw size={28} />
            <strong>Loading subscription plans...</strong>
          </div>
        ) : error ? (
          <div className="plans-empty">
            <strong>Unable to load plans</strong>
            <span>{error}</span>

            <button
              type="button"
              className="plans-primary-btn"
              onClick={loadPlans}
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        ) : filteredPlans.length > 0 ? (

          <div className="plans-grid">

            {filteredPlans.map((plan, index) => (
              <article
                className={`plans-card ${
                  index === 1 ? "plans-card-featured" : ""
                }`}
                key={plan._id}
              >

                <div className="plans-card-top">
                  <div className="plans-card-icon">
                    <Crown size={21} />
                  </div>

                  <StatusBadge status={plan.status} />
                </div>

                <div className="plans-card-title">
                  <h3>{plan.name}</h3>

                  <span>
                    {plan._id.slice(-8).toUpperCase()}
                  </span>
                </div>

                <div className="plans-price">
                  <strong>
                    ₹{Number(plan.price || 0).toLocaleString("en-IN")}
                  </strong>

                  <span>/ {plan.duration} days</span>
                </div>

                <div className="plans-divider" />

                <div className="plans-features">

                  <div>
                    <Building2 size={17} />
                    <span>Branch limit</span>
                    <strong>{plan.branches}</strong>
                  </div>

                  <div>
                    <Users size={17} />
                    <span>Employee limit</span>
                    <strong>{plan.employees}</strong>
                  </div>

                  <div>
                    <CalendarDays size={17} />
                    <span>Duration</span>
                    <strong>{plan.duration} days</strong>
                  </div>

                </div>

                {/* ACTIONS */}
                <div className="plans-card-actions">

                  <button
                    type="button"
                    className="plans-edit-btn"
                    onClick={() => handleEdit(plan)}
                    disabled={actionId === plan._id || saving}
                  >
                    <Pencil size={15} />
                    Edit Plan
                  </button>

                  <button
                    type="button"
                    className="plans-delete-btn"
                    onClick={() => handleDelete(plan)}
                    disabled={actionId === plan._id || saving}
                    title="Delete plan"
                    aria-label={`Delete ${plan.name} plan`}
                  >
                    {actionId === plan._id ? (
                      <RefreshCw size={16} />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>

                </div>

              </article>
            ))}

          </div>

        ) : (

          <div className="plans-empty">
            <Layers size={34} />

            <strong>No subscription plans found</strong>

            <span>
              {search
                ? "Try another search term."
                : "Create your first subscription plan to get started."}
            </span>

            {!search && (
              <button
                type="button"
                className="plans-primary-btn"
                onClick={handleCreate}
              >
                <Plus size={16} />
                Create New Plan
              </button>
            )}
          </div>

        )}

      </section>

      {/* INFORMATION NOTE */}
      <div className="plans-info-note">
        <CheckCircle2 size={18} />

        <p>
          <strong>Backend connected:</strong> Subscription plans
          are stored and managed through the server database.
          Plans already assigned to subscriptions cannot be deleted.
        </p>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div
          className="plans-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="plans-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="plans-modal-title"
          >

            <div className="plans-modal-header">
              <div>
                <span className="plans-eyebrow">
                  PLAN CONFIGURATION
                </span>

                <h3 id="plans-modal-title">
                  {editingPlan ? "Edit Plan" : "Create New Plan"}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="plans-modal-body">

                <label>
                  Plan Name

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Professional"
                    maxLength={80}
                    required
                  />
                </label>

                <label>
                  Price (₹)

                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </label>

                <label>
                  Duration (Days)

                  <input
                    type="number"
                    name="duration"
                    value={form.duration}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                  />
                </label>

                <label>
                  Branch Limit

                  <input
                    type="number"
                    name="branches"
                    value={form.branches}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                  />
                </label>

                <label>
                  Employee Limit

                  <input
                    type="number"
                    name="employees"
                    value={form.employees}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                  />
                </label>

                <label>
                  Status

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>

              </div>

              <div className="plans-modal-actions">

                <button
                  type="button"
                  className="plans-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="plans-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingPlan
                      ? "Update Plan"
                      : "Create Plan"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
