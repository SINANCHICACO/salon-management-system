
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
} from "lucide-react";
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

export default function Subscriptions({
  data,
  search,
  setSearch,
  openModal,
}) {
  const subscriptions = data?.subscriptions || [];
  const salons = data?.salons || [];
  const plans = data?.plans || [];

  const getSalonName = (salonId) =>
    salons.find((salon) => salon.id === salonId)?.name ||
    "Unknown salon";

  const getPlanName = (planId) =>
    plans.find((plan) => plan.id === planId)?.name ||
    "Unknown plan";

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
      item.payment === "Pending" || item.payment === "Unpaid"
  ).length;

  const filteredSubscriptions = subscriptions.filter((item) => {
    const searchValue = search.toLowerCase();

    return [
      item.id,
      getSalonName(item.salon),
      getPlanName(item.plan),
      item.start,
      item.end,
      item.status,
      item.payment,
      item.amount,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  const handleCreate = () => {
    if (salons.length === 0 || plans.length === 0) {
      window.alert(
        "Please create at least one salon and one subscription plan first."
      );
      return;
    }

    openModal("subscription", {
      start: new Date().toISOString().slice(0, 10),
      end: new Date(Date.now() + 30 * 86400000)
        .toISOString()
        .slice(0, 10),
      status: "Active",
      payment: "Pending",
    });
  };

  const handleEdit = (subscription) => {
    openModal("subscription", subscription);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDurationLabel = (subscription) => {
    if (!subscription.start || !subscription.end) return "Dates not set";

    const start = new Date(`${subscription.start}T00:00:00`);
    const end = new Date(`${subscription.end}T00:00:00`);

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

  return (
    <div className="subscriptions-page">
      {/* Page heading */}
      <div className="subscriptions-page-heading">
        <div>
          <span className="subscriptions-eyebrow">
            SUBSCRIPTION CONTROL
          </span>
          <h2>Subscription Management</h2>
          <p>
            Assign plans, manage subscription periods and monitor payment
            status for every salon.
          </p>
        </div>

        <button
          className="subscriptions-primary-btn"
          onClick={handleCreate}
        >
          <Plus size={18} />
          Assign Subscription
        </button>
      </div>

      {/* Summary cards */}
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

      {/* Subscription table */}
      <section className="subscriptions-panel">
        <div className="subscriptions-panel-heading">
          <div>
            <h3>All Subscriptions</h3>
            <p>
              View and manage subscriptions assigned to your salons.
            </p>
          </div>

          <span className="subscriptions-record-count">
            {filteredSubscriptions.length} records
          </span>
        </div>

        {/* Search */}
        <div className="subscriptions-toolbar">
          <div className="subscriptions-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search salon, plan, subscription ID or status..."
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
        </div>

        {/* Table */}
        <div className="subscriptions-table-wrap">
          <table className="subscriptions-table">
            <thead>
              <tr>
                <th>Subscription</th>
                <th>Salon</th>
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
              {filteredSubscriptions.length > 0 ? (
                filteredSubscriptions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="subscriptions-id">
                        <CreditCard size={16} />
                        <div>
                          <strong>{item.id}</strong>
                          <small>{getDurationLabel(item)}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="subscriptions-salon">
                        <Store size={15} />
                        <span>{getSalonName(item.salon)}</span>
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
                        {formatDate(item.start)}
                      </div>
                    </td>

                    <td>
                      {formatDate(item.end)}
                    </td>

                    <td>
                      <strong className="subscriptions-amount">
                        ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                      </strong>
                    </td>

                    <td>
                      <StatusBadge status={item.payment} />
                    </td>

                    <td>
                      <StatusBadge status={item.status} />
                    </td>

                    <td>
                      <button
                        type="button"
                        className="subscriptions-edit-btn"
                        title="Edit subscription"
                        onClick={() => handleEdit(item)}
                      >
                        <Pencil size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9">
                    <div className="subscriptions-empty">
                      <CreditCard size={34} />
                      <strong>No subscriptions found</strong>
                      <span>
                        {search
                          ? "Try another search term."
                          : "Assign a subscription plan to a salon to get started."}
                      </span>

                      {!search && (
                        <button
                          className="subscriptions-primary-btn"
                          onClick={handleCreate}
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

      <div className="subscriptions-info-note">
        <AlertCircle size={18} />
        <p>
          <strong>Subscription records:</strong> These are frontend demo
          records saved in browser localStorage. Automatic expiry, renewal
          reminders and access restrictions will be implemented during the
          backend phase.
        </p>
      </div>
    </div>
  );
}
