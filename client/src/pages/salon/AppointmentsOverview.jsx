
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  UserCheck,
  RefreshCw,
  Search,
  Building2,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./AppointmentsOverview.css";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const STATUS_CONFIG = [
  {
    key: "Booked",
    label: "Booked",
    icon: CalendarDays,
    className: "booked",
  },
  {
    key: "Checked In",
    label: "Checked In",
    icon: UserCheck,
    className: "checked-in",
  },
  {
    key: "In Service",
    label: "In Service",
    icon: Clock,
    className: "in-service",
  },
  {
    key: "Completed",
    label: "Completed",
    icon: CheckCircle2,
    className: "completed",
  },
  {
    key: "Cancelled",
    label: "Cancelled",
    icon: XCircle,
    className: "cancelled",
  },
  {
    key: "No Show",
    label: "No Show",
    icon: AlertCircle,
    className: "no-show",
  },
];

export default function AppointmentsOverview() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = { period };

      if (period === "custom") {
        if (!startDate || !endDate) {
          setError("Please select both start and end dates.");
          setLoading(false);
          return;
        }

        if (startDate > endDate) {
          setError("Start date cannot be after end date.");
          setLoading(false);
          return;
        }

        filters.startDate = startDate;
        filters.endDate = endDate;
      }

      const response = await getOverallDashboard(filters);

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load appointment data."
        );
      }

      setData(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load appointment overview."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (period !== "custom") {
      loadData();
    }
  }, [period]);

  const appointmentBreakdown = data?.appointmentBreakdown || {};
  const businesses = data?.businessBreakdown || [];

  const totalAppointments = Number(
    data?.summary?.totalAppointments || 0
  );

  const statusCounts = useMemo(() => {
    return STATUS_CONFIG.map((status) => ({
      ...status,
      count: Number(appointmentBreakdown[status.key] || 0),
    }));
  }, [appointmentBreakdown]);

  const completed = Number(appointmentBreakdown.Completed || 0);
  const cancelled = Number(appointmentBreakdown.Cancelled || 0);
  const noShow = Number(appointmentBreakdown["No Show"] || 0);

  const completionRate =
    totalAppointments > 0
      ? (completed / totalAppointments) * 100
      : 0;

  const cancellationRate =
    totalAppointments > 0
      ? (cancelled / totalAppointments) * 100
      : 0;

  const noShowRate =
    totalAppointments > 0
      ? (noShow / totalAppointments) * 100
      : 0;

  const maxAppointments = Math.max(
    ...businesses.map((business) =>
      Number(business.appointments || 0)
    ),
    1
  );

  const filteredBusinesses = businesses.filter((business) =>
    business.businessName
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  const highestBusiness = [...businesses].sort(
    (a, b) =>
      Number(b.appointments || 0) -
      Number(a.appointments || 0)
  )[0];

  if (loading && !data) {
    return (
      <div className="appointments-overview-page">
        <div className="appointments-loading">
          <RefreshCw className="appointments-spin" size={24} />
          <p>Loading appointment overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="appointments-overview-page">
      {/* HEADER */}
      <div className="appointments-page-header">
        <div>
          <span className="appointments-eyebrow">
            OVERALL BUSINESS
          </span>

          <h1>Appointments Overview</h1>

          <p>
            Monitor appointment activity and performance across all your salons.
          </p>
        </div>

        <div className="appointments-header-actions">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="appointments-period-select"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="custom">Custom Range</option>
          </select>

          <button
            type="button"
            className="appointments-refresh"
            onClick={loadData}
            disabled={loading}
            title="Refresh appointments"
          >
            <RefreshCw
              size={17}
              className={loading ? "appointments-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* CUSTOM DATE FILTER */}
      {period === "custom" && (
        <div className="appointments-custom-filter">
          <div className="appointments-date-field">
            <label htmlFor="appointment-start-date">
              Start Date
            </label>

            <input
              id="appointment-start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="appointments-date-field">
            <label htmlFor="appointment-end-date">
              End Date
            </label>

            <input
              id="appointment-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="appointments-apply-button"
            onClick={loadData}
            disabled={loading || !startDate || !endDate}
          >
            Apply Filter
          </button>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="appointments-error">
          <span>{error}</span>

          <button type="button" onClick={loadData}>
            Try again
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="appointments-summary-grid">
        <div className="appointments-summary-card main-card">
          <div className="appointments-summary-top">
            <div className="appointments-summary-icon">
              <CalendarDays size={21} />
            </div>
            <span>Total Appointments</span>
          </div>

          <h2>{formatNumber(totalAppointments)}</h2>

          <p>Across all active salons</p>
        </div>

        <div className="appointments-summary-card">
          <div className="appointments-summary-top">
            <div className="appointments-summary-icon completed-icon">
              <CheckCircle2 size={21} />
            </div>
            <span>Completed</span>
          </div>

          <h2>{formatNumber(completed)}</h2>

          <p>
            {completionRate.toFixed(1)}% completion rate
          </p>
        </div>

        <div className="appointments-summary-card">
          <div className="appointments-summary-top">
            <div className="appointments-summary-icon cancelled-icon">
              <XCircle size={21} />
            </div>
            <span>Cancelled</span>
          </div>

          <h2>{formatNumber(cancelled)}</h2>

          <p>
            {cancellationRate.toFixed(1)}% cancellation rate
          </p>
        </div>

        <div className="appointments-summary-card">
          <div className="appointments-summary-top">
            <div className="appointments-summary-icon noshow-icon">
              <AlertCircle size={21} />
            </div>
            <span>No Show</span>
          </div>

          <h2>{formatNumber(noShow)}</h2>

          <p>{noShowRate.toFixed(1)}% no-show rate</p>
        </div>
      </div>

      {/* STATUS BREAKDOWN */}
      <div className="appointments-section">
        <div className="appointments-section-header">
          <div>
            <h2>Appointment Status Breakdown</h2>
            <p>
              Distribution of appointments across all salons.
            </p>
          </div>
        </div>

        <div className="appointments-status-grid">
          {statusCounts.map((status) => {
            const Icon = status.icon;

            const percentage =
              totalAppointments > 0
                ? (status.count / totalAppointments) * 100
                : 0;

            return (
              <div
                className="appointments-status-card"
                key={status.key}
              >
                <div className="appointments-status-top">
                  <div
                    className={`appointments-status-icon ${status.className}`}
                  >
                    <Icon size={19} />
                  </div>

                  <span>{status.label}</span>
                </div>

                <h3>{formatNumber(status.count)}</h3>

                <div className="appointments-progress-track">
                  <div
                    className={`appointments-progress-fill ${status.className}`}
                    style={{
                      width: `${Math.min(percentage, 100)}%`,
                    }}
                  />
                </div>

                <small>{percentage.toFixed(1)}% of total</small>
              </div>
            );
          })}
        </div>
      </div>

      {/* PERFORMANCE */}
      <div className="appointments-performance-grid">
        <div className="appointments-performance-card">
          <div className="appointments-performance-icon">
            <TrendingUp size={20} />
          </div>

          <div>
            <span>Completion Performance</span>
            <h3>{completionRate.toFixed(1)}%</h3>
            <p>Appointments marked as completed</p>
          </div>
        </div>

        <div className="appointments-performance-card">
          <div className="appointments-performance-icon cancellation-performance">
            <XCircle size={20} />
          </div>

          <div>
            <span>Cancellation Rate</span>
            <h3>{cancellationRate.toFixed(1)}%</h3>
            <p>Appointments marked as cancelled</p>
          </div>
        </div>

        <div className="appointments-performance-card">
          <div className="appointments-performance-icon no-show-performance">
            <AlertCircle size={20} />
          </div>

          <div>
            <span>No-Show Rate</span>
            <h3>{noShowRate.toFixed(1)}%</h3>
            <p>Appointments marked as no-show</p>
          </div>
        </div>
      </div>

      {/* BUSINESS BREAKDOWN */}
      <div className="appointments-section">
        <div className="appointments-section-header business-section-header">
          <div>
            <h2>Salon-wise Appointment Performance</h2>
            <p>
              Compare appointment volume across your businesses.
            </p>
          </div>

          <div className="appointments-search">
            <Search size={16} />

            <input
              type="text"
              placeholder="Search salon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {highestBusiness && (
          <div className="appointments-top-business">
            <div className="appointments-top-business-icon">
              <Building2 size={19} />
            </div>

            <div>
              <span>Highest appointment volume</span>
              <strong>{highestBusiness.businessName}</strong>
            </div>

            <b>
              {formatNumber(highestBusiness.appointments)} appointments
            </b>
          </div>
        )}

        <div className="appointments-business-list">
          {filteredBusinesses.map((business) => {
            const count = Number(business.appointments || 0);
            const percentage =
              totalAppointments > 0
                ? (count / totalAppointments) * 100
                : 0;

            const barWidth =
              (count / maxAppointments) * 100;

            return (
              <div
                className="appointments-business-row"
                key={business.businessId}
              >
                <div className="appointments-business-info">
                  <div className="appointments-business-icon">
                    <Building2 size={17} />
                  </div>

                  <div>
                    <strong>{business.businessName}</strong>
                    <small>
                      {business.businessType || "Salon"}
                    </small>
                  </div>
                </div>

                <div className="appointments-business-chart">
                  <div className="appointments-business-track">
                    <div
                      className="appointments-business-fill"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                <div className="appointments-business-count">
                  <strong>{formatNumber(count)}</strong>
                  <small>{percentage.toFixed(1)}%</small>
                </div>
              </div>
            );
          })}

          {filteredBusinesses.length === 0 && (
            <div className="appointments-empty">
              {businesses.length
                ? "No salons match your search."
                : "No active businesses found."}
            </div>
          )}
        </div>

        {filteredBusinesses.length > 0 && (
          <div className="appointments-table-footer">
            <span>Combined appointment total</span>
            <strong>{formatNumber(totalAppointments)}</strong>
          </div>
        )}
      </div>

      <div className="appointments-note">
        <CalendarCheck size={17} />

        <span>
          Appointment statistics are based on the selected date range
          and include all active businesses owned by you.
        </span>
      </div>
    </div>
  );
}
