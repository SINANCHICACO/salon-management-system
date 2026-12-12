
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
} from "lucide-react";

import { getDashboard } from "../../services/dashboardService";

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

  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // ==========================================
  // FETCH DASHBOARD DATA
  // ==========================================

  const fetchDashboard = useCallback(async () => {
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
  }, []);

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(
        dashboardData?.stats?.totalRevenue
      ),
      icon: Wallet,
      description: "Revenue generated",
    },
    {
      title: "Today's Appointments",
      value:
        dashboardData?.stats?.todayAppointments ?? 0,
      icon: CalendarDays,
      description: "Scheduled for today",
    },
    {
      title: "Total Customers",
      value:
        dashboardData?.stats?.totalCustomers ?? 0,
      icon: Users,
      description: "Customer database",
    },
    {
      title: "Average Sales",
      value: formatCurrency(
        dashboardData?.stats?.averageSales
      ),
      icon: TrendingUp,
      description: "Average transaction value",
    },
  ];

  const appointments =
    dashboardData?.appointments || [];

  const businessOverview =
    dashboardData?.businessOverview || {};

  // ==========================================
  // RENDER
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

        <div className="hero-decoration">

          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />

          <div className="hero-glow" />

          <div className="hero-monogram">
            <span>S</span>
            <div className="monogram-line" />
            <small>SALON</small>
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
                    {formatCurrency(
                      businessOverview.monthlyRevenue
                    )}
                  </strong>

                  <small>
                    Collected revenue this month
                  </small>

                </div>

                <div className="overview-item">

                  <span>Monthly Expenses</span>

                  <strong>
                    {formatCurrency(
                      businessOverview.monthlyExpenses
                    )}
                  </strong>

                  <small>
                    Paid operating expenses
                  </small>

                </div>

                <div className="overview-item">

                  <span>Estimated Profit</span>

                  <strong>
                    {formatCurrency(
                      businessOverview.estimatedProfit
                    )}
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
