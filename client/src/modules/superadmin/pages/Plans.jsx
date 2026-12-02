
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
} from "lucide-react";
import "./Plans.css";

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
  data,
  search,
  setSearch,
  openModal,
  toggleStatus,
}) {
  const plans = data?.plans || [];

  const activePlans = plans.filter(
    (plan) => plan.status === "Active"
  ).length;

  const inactivePlans = plans.filter(
    (plan) => plan.status === "Inactive"
  ).length;

  const averagePrice = plans.length
    ? Math.round(
        plans.reduce(
          (total, plan) => total + Number(plan.price || 0),
          0
        ) / plans.length
      )
    : 0;

  const filteredPlans = plans.filter((plan) =>
    [
      plan.id,
      plan.name,
      plan.price,
      plan.duration,
      plan.branches,
      plan.employees,
      plan.status,
    ].some((value) =>
      String(value ?? "").toLowerCase().includes(search.toLowerCase())
    )
  );

  const handleCreate = () => {
    openModal("plan", {
      duration: 30,
      price: 0,
      branches: 1,
      employees: 5,
      status: "Active",
    });
  };

  const handleEdit = (plan) => {
    openModal("plan", plan);
  };

  const handleStatus = (plan) => {
    const nextStatus =
      plan.status === "Active" ? "Inactive" : "Active";

    const confirmed = window.confirm(
      `${nextStatus === "Inactive" ? "Deactivate" : "Activate"} the ${plan.name} plan?`
    );

    if (confirmed) {
      toggleStatus("plans", plan.id, nextStatus);
    }
  };

  return (
    <div className="plans-page">
      {/* Page heading */}
      <div className="plans-page-heading">
        <div>
          <span className="plans-eyebrow">REVENUE CONFIGURATION</span>
          <h2>Subscription Plans</h2>
          <p>
            Create pricing plans and define the limits and access available
            to each salon.
          </p>
        </div>

        <button className="plans-primary-btn" onClick={handleCreate}>
          <Plus size={18} />
          Create New Plan
        </button>
      </div>

      {/* Summary cards */}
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

      {/* Search and plan list */}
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

        <div className="plans-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search plans by name, price or status..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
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

        {/* Plan cards */}
        {filteredPlans.length > 0 ? (
          <div className="plans-grid">
            {filteredPlans.map((plan, index) => (
              <article
                className={`plans-card ${
                  index === 1 ? "plans-card-featured" : ""
                }`}
                key={plan.id}
              >
                <div className="plans-card-top">
                  <div className="plans-card-icon">
                    <Crown size={21} />
                  </div>

                  <StatusBadge status={plan.status} />
                </div>

                <div className="plans-card-title">
                  <h3>{plan.name}</h3>
                  <span>{plan.id}</span>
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

                <div className="plans-card-actions">
                  <button
                    type="button"
                    className="plans-edit-btn"
                    onClick={() => handleEdit(plan)}
                  >
                    <Pencil size={15} />
                    Edit Plan
                  </button>

                  <button
                    type="button"
                    className={`plans-status-btn ${
                      plan.status === "Active"
                        ? "deactivate"
                        : "activate"
                    }`}
                    onClick={() => handleStatus(plan)}
                    title={
                      plan.status === "Active"
                        ? "Deactivate plan"
                        : "Activate plan"
                    }
                  >
                    <Power size={16} />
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

      <div className="plans-info-note">
        <CheckCircle2 size={18} />
        <p>
          <strong>Plan configuration:</strong> These plans are stored in
          browser localStorage for now. Subscription assignment and actual
          salon limits will be connected and enforced during the backend
          phase.
        </p>
      </div>
    </div>
  );
}
