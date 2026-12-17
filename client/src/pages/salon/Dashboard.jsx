
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  CalendarDays,
  Wallet,
  TrendingUp,
  Clock,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Settings,
  X,
} from "lucide-react";

import {
  getDashboard
} from "../../services/dashboardService";

import {
  dismissBusinessCard
} from "../../services/businessService";
import { useActiveBusiness } from "../../context/ActiveBusinessContext";

import "./Dashboard.css";

// ==========================================
// FORMAT CURRENCY
// ==========================================

const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

// ==========================================
// CUSTOMER INITIALS
// ==========================================

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
};

// ==========================================
// DASHBOARD
// ==========================================

export default function Dashboard() {
  const navigate = useNavigate();

  const {
    businesses = [],
    approvedBusinesses = [],
    pendingBusinesses = [],
    rejectedBusinesses = [],
    activeBusiness,
    businessLogos,
    loading: businessLoading,
    error: businessError,
    refreshBusinesses,
    isOverall,
  } = useActiveBusiness();

  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [refreshingBusinesses, setRefreshingBusinesses] = useState(false);

  // ==========================================
  // BUSINESS STATES
  // ==========================================

  const hasRegisteredBusiness = businesses.length > 0;
  const hasApprovedBusiness = approvedBusinesses.length > 0;
  const pendingBusiness = pendingBusinesses.find(
    (business) => !business.ownerDashboardDismissed
  );
  
  const rejectedBusiness = rejectedBusinesses[0] || null;
  const canLoadDashboard =
    Boolean(activeBusiness?._id) ||
    (Boolean(isOverall) && hasApprovedBusiness);

  // ==========================================
  // SELECTED BUSINESS LOGO
  // ==========================================

  const activeBusinessLogo = activeBusiness?._id
    ? businessLogos?.[activeBusiness._id] || null
    : null;

  // ==========================================
  // FETCH DASHBOARD DATA
  // ==========================================

  const fetchDashboard = useCallback(async () => {
    if (businessLoading) return;

    if (!canLoadDashboard) {
      setDashboardData(null);
      setDashboardError("");
      setDashboardLoading(false);
      return;
    }

    try {
      setDashboardLoading(true);
      setDashboardError("");

      const response = await getDashboard();

      setDashboardData(response);
    } catch (error) {
      setDashboardError(
        error.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
      );
    } finally {
      setDashboardLoading(false);
    }
  }, [businessLoading, canLoadDashboard, activeBusiness?._id]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // ==========================================
  // REFRESH BUSINESS LIST
  // ==========================================

  const handleRefreshBusinesses = async () => {
    if (!refreshBusinesses) return;

    try {
      setRefreshingBusinesses(true);
      await refreshBusinesses();
    } catch (error) {
      console.error("Unable to refresh businesses:", error);
    } finally {
      setRefreshingBusinesses(false);
    }
  };

  const [dismissingBusiness, setDismissingBusiness] = useState(false);
const [businessActionError, setBusinessActionError] = useState("");

const handleDismissPending = async () => {
  if (!pendingBusiness?._id || dismissingBusiness) return;

  try {
    setDismissingBusiness(true);
    setBusinessActionError("");

    await dismissBusinessCard(pendingBusiness._id);

    await refreshBusinesses();
  } catch (error) {
    setBusinessActionError(
      error.response?.data?.message ||
        "Unable to dismiss the pending notification."
    );
  } finally {
    setDismissingBusiness(false);
  }
};

  // ==========================================
  // GO TO SETTINGS
  // ==========================================

  const handleGoToSettings = () => {
    navigate("/settings");
  };

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardData?.stats?.totalRevenue),
      icon: Wallet,
      description: "Revenue generated",
    },
    {
      title: "Today's Appointments",
      value: dashboardData?.stats?.todayAppointments ?? 0,
      icon: CalendarDays,
      description: "Scheduled for today",
    },
    {
      title: "Total Customers",
      value: dashboardData?.stats?.totalCustomers ?? 0,
      icon: Users,
      description: "Customer database",
    },
    {
      title: "Average Sales",
      value: formatCurrency(dashboardData?.stats?.averageSales),
      icon: TrendingUp,
      description: "Average transaction value",
    },
  ];

  const appointments = dashboardData?.appointments || [];
  const businessOverview = dashboardData?.businessOverview || {};

  // ==========================================
  // INITIAL BUSINESS LOADING
  // ==========================================

  if (businessLoading) {
    return (
      <div className="dashboard">
        <div className="dashboard-first-business-state">
          <div className="first-business-loader">
            <RefreshCw
              size={24}
              className="dashboard-loading-icon"
            />
          </div>

          <h2>Preparing your workspace</h2>

          <p>
            We're checking your business information. This will only take
            a moment.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // BUSINESS FETCH ERROR
  // ==========================================

  if (businessError && !hasRegisteredBusiness) {
    return (
      <div className="dashboard">
        <div className="dashboard-first-business-state">
          <div className="first-business-icon error-icon">
            <AlertCircle size={34} />
          </div>

          <h2>Unable to load your businesses</h2>

          <p>{businessError}</p>

          <button
            type="button"
            className="first-business-primary-button"
            onClick={handleRefreshBusinesses}
            disabled={refreshingBusinesses}
          >
            <RefreshCw
              size={17}
              className={
                refreshingBusinesses ? "dashboard-loading-icon" : ""
              }
            />
            {refreshingBusinesses ? "Refreshing..." : "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // NO BUSINESS REGISTERED
  // GUIDE OWNER TO SETTINGS
  // ==========================================

  if (!hasRegisteredBusiness) {
    return (
      <div className="dashboard">
        <section className="dashboard-first-business-state">
          <div className="first-business-decoration decoration-one" />
          <div className="first-business-decoration decoration-two" />

          <div className="first-business-brand">
            <img
              src="/salonmanagementsystem.png"
              alt="Salon Management System"
            />
          </div>

          <span className="first-business-eyebrow">
            WELCOME TO SALON MANAGEMENT SYSTEM
          </span>

          <h1>
            Let's set up your
            <br />
            <span>salon workspace.</span>
          </h1>

          <p className="first-business-description">
            To get started, go to Settings and register your salon.
            Complete your salon profile with its name, logo, cover image,
            description, contact information, address, services and
            booking details.
          </p>

          <p className="first-business-description">
            These details will help us create a beautiful public website
            for your salon, where customers can discover your business
            and book appointments.
          </p>

          <button
            type="button"
            className="first-business-primary-button"
            onClick={handleGoToSettings}
          >
            <Settings size={19} />
            Go to Settings
            <ArrowUpRight size={17} />
          </button>

          <div className="first-business-note">
            <CheckCircle2 size={16} />

            <span>
              Complete your salon details to get your website ready.
            </span>
          </div>
        </section>
      </div>
    );
  }

  // ==========================================
  // BUSINESS REGISTERED BUT NOT APPROVED
  // ==========================================

  if (pendingBusiness && !isOverall) {
    return (
      <div className="dashboard">
        <div className="dashboard-first-business-state pending-business-card">
  
          <button
            type="button"
            className="pending-close-button"
            onClick={handleDismissPending}
            disabled={dismissingBusiness}
            aria-label="Dismiss pending notification"
            title="Close"
          >
            <X size={21} />
          </button>
  
          <div className="first-business-icon pending-icon">
            <Clock size={36} />
          </div>
  
          <span className="first-business-eyebrow">
            BUSINESS REGISTRATION RECEIVED
          </span>
  
          <h2>Your business is being reviewed</h2>
  
          <h3 className="pending-business-name">
            {pendingBusiness.name}
          </h3>
  
          <p>
            Your business registration request has been submitted
            successfully. Our administrator is reviewing your details.
            Your salon management features will become available
            after approval.
          </p>
  
          <div className="business-review-status">
            <span className="review-status-dot" />
            Awaiting business approval
          </div>
  
          {businessActionError && (
            <div className="dashboard-business-message error">
              <AlertCircle size={17} />
              {businessActionError}
            </div>
          )}
  
          <button
            type="button"
            className="first-business-secondary-button"
            onClick={handleRefreshBusinesses}
            disabled={refreshingBusinesses}
          >
            <RefreshCw
              size={17}
              className={
                refreshingBusinesses
                  ? "dashboard-loading-icon"
                  : ""
              }
            />
  
            {refreshingBusinesses
              ? "Checking..."
              : "Refresh Status"}
          </button>
  
        </div>
      </div>
    );
  }

  if (rejectedBusiness && !hasApprovedBusiness && !isOverall) {
    return (
      <div className="dashboard">
        <div className="dashboard-first-business-state">
  
          <div className="first-business-icon error-icon">
            <AlertCircle size={36} />
          </div>
  
          <span className="first-business-eyebrow">
            BUSINESS REGISTRATION UPDATE
          </span>
  
          <h2>Business registration rejected</h2>
  
          <h3>{rejectedBusiness.name}</h3>
  
          <p>
            Unfortunately, your business registration request
            could not be approved.
          </p>
  
          <div className="business-review-status rejected-status">
            <AlertCircle size={17} />
            Rejected
          </div>
  
          {rejectedBusiness.rejectionReason && (
            <div className="rejection-reason">
              <strong>Reason for rejection</strong>
              <p>{rejectedBusiness.rejectionReason}</p>
            </div>
          )}
  
          <button
            type="button"
            className="first-business-primary-button"
            onClick={handleGoToSettings}
          >
            <Settings size={18} />
            Go to Settings
            <ArrowUpRight size={17} />
          </button>
  
          <button
            type="button"
            className="first-business-secondary-button"
            onClick={handleRefreshBusinesses}
            disabled={refreshingBusinesses}
          >
            <RefreshCw size={17} />
            {refreshingBusinesses ? "Checking..." : "Refresh Status"}
          </button>
  
        </div>
      </div>
    );
  }

  // ==========================================
  // NORMAL DASHBOARD
  // ==========================================

  return (
    <div className="dashboard">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className="dashboard-hero">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            SALON MANAGEMENT OVERVIEW
          </div>

          <h1>
            Your business.
            <br />
            <span>Your brilliance.</span>
          </h1>

          <p>
            Everything happening in your salon,
            beautifully organized in one place.
          </p>

          <div className="hero-bottom">
            <div className="hero-live-indicator">
              <span className="live-dot" />
              Dashboard overview
            </div>

            <span className="hero-separator" />

            <span className="hero-subtitle">
              Your salon at a glance
            </span>
          </div>
        </div>

        {/* SALON LOGO */}

        <div className="hero-decoration">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />

          <div className="hero-glow" />

          <div className="hero-monogram">
            {activeBusinessLogo ? (
              <img
                key={activeBusiness?._id}
                src={activeBusinessLogo}
                alt={`${activeBusiness?.name || "Salon"} logo`}
                className="hero-business-logo"
              />
            ) : (
              <>
                <span>S</span>
                <div className="monogram-line" />
                <small>SALON</small>
              </>
            )}
          </div>
        </div>

        <div className="hero-corner hero-corner-top" />
        <div className="hero-corner hero-corner-bottom" />
      </section>

      {/* =====================================
          DASHBOARD CONTENT
      ===================================== */}

      {dashboardLoading ? (
        <div className="dashboard-business-message">
          <RefreshCw
            size={18}
            className="dashboard-loading-icon"
          />

          Loading dashboard statistics...
        </div>
      ) : dashboardError ? (
        <div className="dashboard-business-message error">
          <AlertCircle size={18} />

          <span>{dashboardError}</span>

          <button
            type="button"
            onClick={fetchDashboard}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* =====================================
              BUSINESS ANALYTICS
          ===================================== */}

          <div className="dashboard-section-heading stats-heading">
            <div>
              <span className="section-eyebrow">
                PERFORMANCE
              </span>

              <h3>Business Analytics</h3>

              <p>
                A quick look at your salon's performance.
              </p>
            </div>

            <div className="analytics-live">
              <span className="live-dot" />
              Live overview
            </div>
          </div>

          <div className="stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <div
                  className={`stat-card stat-card-${index + 1}`}
                  key={stat.title}
                >
                  <div className="stat-top">
                    <div className="stat-icon">
                      <Icon size={21} />
                    </div>

                    <span className="stat-index">
                      0{index + 1}
                    </span>
                  </div>

                  <p className="stat-title">
                    {stat.title}
                  </p>

                  <div className="stat-bottom">
                    <h2>{stat.value}</h2>
                  </div>

                  <span className="stat-description">
                    {stat.description}
                  </span>

                  <div className="stat-card-line" />
                </div>
              );
            })}
          </div>

          {/* =====================================
              APPOINTMENTS AND BUSINESS OVERVIEW
          ===================================== */}

          <div className="dashboard-grid">

            {/* TODAY'S APPOINTMENTS */}

            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-eyebrow">
                    DAILY SCHEDULE
                  </span>

                  <h3>Today's Appointments</h3>

                  <p>
                    Keep track of your salon's daily activity.
                  </p>
                </div>

                <button
                  className="text-button"
                  type="button"
                  onClick={() => navigate("/appointments")}
                >
                  View All
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="appointment-list">
                {appointments.length === 0 ? (
                  <div className="dashboard-empty-appointments">
                    <CalendarDays size={25} />

                    <strong>No appointments today</strong>

                    <span>
                      Your scheduled appointments will appear here.
                    </span>
                  </div>
                ) : (
                  appointments.map((appointment) => (
                    <div
                      className="appointment-row"
                      key={appointment._id}
                    >
                      <div className="customer-avatar">
                        {getInitials(appointment.customer)}
                      </div>

                      <div className="appointment-customer">
                        <strong>
                          {appointment.customer || "Walk-in Customer"}
                        </strong>

                        <span>
                          {appointment.service || "Service not specified"}
                        </span>
                      </div>

                      <div className="appointment-time">
                        <Clock size={14} />
                        {appointment.time || "--"}
                      </div>

                      <div className="appointment-staff">
                        {appointment.employee || "--"}
                      </div>

                      <span
                        className={`status-badge ${(
                          appointment.status || ""
                        )
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {appointment.status || "Scheduled"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* BUSINESS OVERVIEW */}

            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-eyebrow">
                    FINANCIAL SNAPSHOT
                  </span>

                  <h3>Business Overview</h3>

                  <p>
                    Your monthly financial summary.
                  </p>
                </div>

                <div className="overview-icon">
                  <TrendingUp size={19} />
                </div>
              </div>

              <div className="business-overview">
                <div className="overview-item">
                  <span>Monthly Revenue</span>

                  <strong>
                    {formatCurrency(businessOverview.monthlyRevenue)}
                  </strong>

                  <small>
                    Collected revenue this month
                  </small>
                </div>

                <div className="overview-item">
                  <span>Monthly Expenses</span>

                  <strong>
                    {formatCurrency(businessOverview.monthlyExpenses)}
                  </strong>

                  <small>
                    Paid operating expenses
                  </small>
                </div>

                <div className="overview-item">
                  <span>Estimated Profit</span>

                  <strong>
                    {formatCurrency(businessOverview.estimatedProfit)}
                  </strong>

                  <small>
                    Revenue minus paid expenses
                  </small>
                </div>
              </div>
            </section>

          </div>
        </>
      )}
    </div>
  );
}
