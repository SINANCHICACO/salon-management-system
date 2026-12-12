
import { useEffect, useState } from "react";

import {
  Store,
  Users,
  CreditCard,
  Wallet,
  CheckCircle2,
  TrendingUp,
  Activity,
  MapPin,
  Clock,
  Building2,
  RefreshCw,
  IndianRupee,
  Receipt,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";

import {
  getAdminDashboardStats,
  getAllBusinesses,
} from "../../../services/adminService";

import "./Overview.css";

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="overview-stat-card">
      <div className="overview-stat-top">
        <span>{title}</span>

        <div className="overview-stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`overview-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

function DashboardPanel({ title, subtitle, children, action }) {
  return (
    <section className="overview-panel">
      <div className="overview-panel-heading">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function formatActivityCategory(category) {
  const categoryMap = {
    Business: "Salon",
    Salons: "Salon",
    Owners: "Owner",
    Subscriptions: "Subscription",
    Payments: "Payment",
    Support: "Support",
    Settings: "Settings",
    Other: "Other",
  };

  return categoryMap[category] || category || "Activity";
}

function formatActivityDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [salons, setSalons] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LOAD DASHBOARD DATA
  // =====================================

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, businessesResponse] =
        await Promise.all([
          getAdminDashboardStats(),
          getAllBusinesses({ page: 1, limit: 5 }),
        ]);

      if (dashboardResponse.success) {
        setStats(dashboardResponse.stats || {});

        setRecentPayments(
          dashboardResponse.recentPayments || []
        );

        setRecentActivity(
          dashboardResponse.recentActivity || []
        );
      }

      setSalons(businessesResponse.businesses || []);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // =====================================
  // FORMAT HELPERS
  // =====================================

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="overview-page">
        <div className="overview-empty">
          Loading platform dashboard...
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="overview-page">
        <div className="overview-welcome">
          <div>
            <span className="overview-eyebrow">
              PLATFORM OVERVIEW
            </span>

            <h2>Dashboard unavailable</h2>

            <p>{error}</p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="overview-count"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  // =====================================
  // BUSINESS STATISTICS
  // =====================================

  const totalBusinesses = stats?.totalBusinesses || 0;
  const activeBusinesses = stats?.activeBusinesses || 0;
  const pendingBusinesses = stats?.pendingBusinesses || 0;
  const rejectedBusinesses = stats?.rejectedBusinesses || 0;
  const suspendedBusinesses = stats?.suspendedBusinesses || 0;
  const totalOwners = stats?.totalOwners || 0;
  const totalBranches = stats?.totalBranches || 0;

  // =====================================
  // SUBSCRIPTION STATISTICS
  // =====================================

  const totalSubscriptions = stats?.totalSubscriptions || 0;
  const activeSubscriptions = stats?.activeSubscriptions || 0;
  const expiredSubscriptions = stats?.expiredSubscriptions || 0;
  const pendingSubscriptions = stats?.pendingSubscriptions || 0;

  // =====================================
  // PAYMENT STATISTICS
  // =====================================

  const totalPayments = stats?.totalPayments || 0;
  const paidPayments = stats?.paidPayments || 0;
  const pendingPayments = stats?.pendingPayments || 0;
  const failedPayments = stats?.failedPayments || 0;
  const refundedPayments = stats?.refundedPayments || 0;
  const totalRevenue = stats?.totalRevenue || 0;

  // =====================================
  // ACTIVITY ICON
  // =====================================

  const getActivityIcon = (category) => {
    switch (category) {
      case "Business":
      case "Salons":
        return Store;

      case "Owners":
        return Users;

      case "Subscriptions":
        return CreditCard;

      case "Payments":
        return IndianRupee;

      case "Support":
        return ShieldCheck;

      case "Settings":
        return Activity;

      default:
        return Activity;
    }
  };

  return (
    <div className="overview-page">

      {/* WELCOME SECTION */}

      <div className="overview-welcome">
        <div>
          <span className="overview-eyebrow">
            PLATFORM OVERVIEW
          </span>

          <h2>Welcome back, Super Admin</h2>

          <p>
            Here's what's happening across your salon platform.
          </p>
        </div>

        <div className="overview-date">
          <Activity size={17} />
          <span>Platform control centre</span>
        </div>
      </div>

      {error && (
        <div className="overview-empty">
          Some dashboard information could not be refreshed: {error}
        </div>
      )}

      {/* BUSINESS STATISTICS */}

      <div className="overview-stats-grid">

        <StatCard
          title="Total Businesses"
          value={formatNumber(totalBusinesses)}
          icon={Store}
          description="Registered businesses"
        />

        <StatCard
          title="Active Businesses"
          value={formatNumber(activeBusinesses)}
          icon={CheckCircle2}
          description="Currently approved"
        />

        <StatCard
          title="Pending Requests"
          value={formatNumber(pendingBusinesses)}
          icon={Clock}
          description="Awaiting approval"
        />

        <StatCard
          title="Total Owners"
          value={formatNumber(totalOwners)}
          icon={Users}
          description="Registered salon owners"
        />

        <StatCard
          title="Total Branches"
          value={formatNumber(totalBranches)}
          icon={Building2}
          description="Across all businesses"
        />

      </div>

      {/* MAIN CONTENT */}

      <div className="overview-content-grid">

        {/* RECENT BUSINESSES */}

        <DashboardPanel
          title="Recently Registered Businesses"
          subtitle="Latest businesses added to the platform"
          action={
            <span className="overview-count">
              {formatNumber(totalBusinesses)} total
            </span>
          }
        >

          {salons.length === 0 ? (
            <div className="overview-empty">
              No businesses registered yet.
            </div>
          ) : (
            <div className="overview-salon-list">

              {salons.map((salon) => (
                <div
                  className="overview-salon-row"
                  key={salon._id}
                >
                  <div className="overview-salon-avatar">
                    <Store size={19} />
                  </div>

                  <div className="overview-salon-details">
                    <strong>{salon.name}</strong>

                    <span>
                      <MapPin size={13} />

                      {[
                        salon.city,
                        salon.state,
                      ]
                        .filter(Boolean)
                        .join(", ") ||
                        "Location not added"}
                    </span>
                  </div>

                  <div className="overview-salon-meta">

                    <span className="overview-plan">
                      {salon.businessType || "Business"}
                    </span>

                    <StatusBadge status={salon.status} />

                  </div>
                </div>
              ))}

            </div>
          )}

        </DashboardPanel>

        {/* PLATFORM SUMMARY */}

        <DashboardPanel
          title="Platform Summary"
          subtitle="Current platform activity"
        >

          <div className="overview-summary-list">

            <div>
              <span>Total businesses</span>
              <strong>{formatNumber(totalBusinesses)}</strong>
            </div>

            <div>
              <span>Active businesses</span>
              <strong>{formatNumber(activeBusinesses)}</strong>
            </div>

            <div>
              <span>Pending businesses</span>
              <strong>{formatNumber(pendingBusinesses)}</strong>
            </div>

            <div>
              <span>Rejected businesses</span>
              <strong>{formatNumber(rejectedBusinesses)}</strong>
            </div>

            <div>
              <span>Suspended businesses</span>
              <strong>{formatNumber(suspendedBusinesses)}</strong>
            </div>

            <div>
              <span>Total owners</span>
              <strong>{formatNumber(totalOwners)}</strong>
            </div>

            <div className="overview-revenue-row">
              <span>
                <TrendingUp size={15} />
                Total branches
              </span>

              <strong>{formatNumber(totalBranches)}</strong>
            </div>

          </div>

        </DashboardPanel>

      </div>

      {/* SUBSCRIPTIONS AND REVENUE */}

      <DashboardPanel
        title="Subscriptions & Revenue"
        subtitle="Live subscription and payment statistics"
      >

        <div className="overview-stats-grid">

          <StatCard
            title="Total Subscriptions"
            value={formatNumber(totalSubscriptions)}
            icon={CreditCard}
            description="All registered subscriptions"
          />

          <StatCard
            title="Active Subscriptions"
            value={formatNumber(activeSubscriptions)}
            icon={CheckCircle2}
            description="Currently active"
          />

          <StatCard
            title="Expired Subscriptions"
            value={formatNumber(expiredSubscriptions)}
            icon={Clock}
            description="Subscriptions expired"
          />

          <StatCard
            title="Pending Payments"
            value={formatNumber(pendingPayments)}
            icon={Wallet}
            description="Awaiting payment"
          />

          <StatCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            icon={IndianRupee}
            description="Successfully collected"
          />

        </div>

        <div className="overview-summary-list">

          <div>
            <span>Total payment records</span>
            <strong>{formatNumber(totalPayments)}</strong>
          </div>

          <div>
            <span>Paid payments</span>
            <strong>{formatNumber(paidPayments)}</strong>
          </div>

          <div>
            <span>Pending payments</span>
            <strong>{formatNumber(pendingPayments)}</strong>
          </div>

          <div>
            <span>Failed payments</span>
            <strong>{formatNumber(failedPayments)}</strong>
          </div>

          <div>
            <span>Refunded payments</span>
            <strong>{formatNumber(refundedPayments)}</strong>
          </div>

          <div>
            <span>Subscriptions awaiting payment</span>
            <strong>{formatNumber(pendingSubscriptions)}</strong>
          </div>

        </div>

      </DashboardPanel>

      {/* RECENT PAYMENTS */}

      <DashboardPanel
        title="Recent Payments"
        subtitle="Latest recorded payment transactions"
        action={
          <span className="overview-count">
            {formatNumber(paidPayments)} paid
          </span>
        }
      >

        {recentPayments.length === 0 ? (
          <div className="overview-empty">
            <Receipt size={22} />

            <strong>No payment records available.</strong>

            <span>
              Recorded payments will appear here.
            </span>
          </div>
        ) : (
          <div className="overview-salon-list">

            {recentPayments.map((payment) => (
              <div
                className="overview-salon-row"
                key={payment._id}
              >
                <div className="overview-salon-avatar">
                  <IndianRupee size={19} />
                </div>

                <div className="overview-salon-details">
                  <strong>
                    {payment.owner?.name ||
                      payment.business?.name ||
                      "Salon owner"}
                  </strong>

                  <span>
                    <CalendarCheck size={13} />

                    {formatDate(payment.paymentDate)}
                    {" · "}
                    {payment.subscription?.plan?.name ||
                      "Subscription"}
                  </span>
                </div>

                <div className="overview-salon-meta">

                  <strong>
                    {formatCurrency(payment.amount)}
                  </strong>

                  <StatusBadge status={payment.status} />

                </div>
              </div>
            ))}

          </div>
        )}

      </DashboardPanel>

      {/* RECENT PLATFORM ACTIVITY */}

      <DashboardPanel
        title="Recent Platform Activity"
        subtitle="Latest actions performed in the platform"
        action={
          <span className="overview-count">
            {recentActivity.length} recent records
          </span>
        }
      >

        {recentActivity.length === 0 ? (
          <div className="overview-empty">
            <Activity size={22} />

            <strong>No activity records available yet.</strong>

            <span>
              New administrator actions will appear here once recorded.
            </span>
          </div>
        ) : (
          <div className="overview-salon-list">

            {recentActivity.map((item) => {
              const Icon = getActivityIcon(item.category);

              return (
                <div
                  className="overview-salon-row"
                  key={item._id}
                >

                  <div className="overview-salon-avatar">
                    <Icon size={19} />
                  </div>

                  <div className="overview-salon-details">
                    <strong>
                      {item.description || item.action || "Platform activity"}
                    </strong>

                    <span>
                      <CalendarCheck size={13} />

                      {formatActivityDate(item.createdAt)}
                    </span>

                    {item.performedBy?.name && (
                      <span>
                        <Users size={13} />
                        By {item.performedBy.name}
                      </span>
                    )}
                  </div>

                  <div className="overview-salon-meta">
                    <span className="overview-plan">
                      {formatActivityCategory(item.category)}
                    </span>
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </DashboardPanel>

    </div>
  );
}
