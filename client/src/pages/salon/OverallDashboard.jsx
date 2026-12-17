
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Wallet,
  TrendingUp,
  TrendingDown,
  Users,
  CalendarDays,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Receipt,
  BarChart3,
  Clock,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./OverallDashboard.css";

const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const formatDateLabel = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function OverallDashboard() {
  const [period, setPeriod] = useState("month");
  const [startDate, setStartDate] = useState(getToday());
  const [endDate, setEndDate] = useState(getToday());

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const filters = { period };

      if (period === "custom") {
        filters.startDate = startDate;
        filters.endDate = endDate;
      }

      const response = await getOverallDashboard(filters);

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load overall dashboard."
        );
      }

      setDashboardData(response);
    } catch (err) {
      console.error("Overall dashboard error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [period, startDate, endDate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const summary = dashboardData?.summary || {};
  const businesses = dashboardData?.businessBreakdown || [];
  const trend = dashboardData?.revenueExpenseTrend || [];
  const appointmentBreakdown =
    dashboardData?.appointmentBreakdown || {};
  const purchaseSummary = dashboardData?.purchaseSummary || {};

  const chartMaximum = useMemo(() => {
    const maximum = Math.max(
      0,
      ...trend.map((item) =>
        Math.max(item.revenue || 0, item.expenses || 0)
      )
    );

    return maximum || 1;
  }, [trend]);

  const totalAppointments = Object.values(
    appointmentBreakdown
  ).reduce((total, count) => total + Number(count || 0), 0);

  const appointmentStatuses = [
    { name: "Booked", color: "#9B7180" },
    { name: "Checked In", color: "#D69B54" },
    { name: "In Service", color: "#8B6CC1" },
    { name: "Completed", color: "#4C9875" },
    { name: "Cancelled", color: "#C76B6B" },
    { name: "No Show", color: "#8C8585" },
  ];

  const handlePeriodChange = (value) => {
    setPeriod(value);
  };

  return (
    <div className="overall-dashboard">
      <div className="overall-heading">
        <div>
          <div className="overall-eyebrow">
            <Building2 size={15} />
            OWNER OVERVIEW
          </div>

          <h1>Overall Dashboard</h1>

          <p>
            Combined performance across all your salons.
            Manage your business performance from one place.
          </p>
        </div>

        <button
          className="overall-refresh"
          onClick={fetchDashboard}
          disabled={loading}
          title="Refresh dashboard"
        >
          <RefreshCw
            size={16}
            className={loading ? "overall-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="overall-filter-bar">
        <div className="overall-filter-label">
          <CalendarDays size={17} />
          <span>Reporting period</span>
        </div>

        <div className="overall-period-options">
          {[
            { label: "Today", value: "today" },
            { label: "This Week", value: "week" },
            { label: "This Month", value: "month" },
            { label: "Custom", value: "custom" },
          ].map((option) => (
            <button
              key={option.value}
              className={
                period === option.value ? "active" : ""
              }
              onClick={() => handlePeriodChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {period === "custom" && (
          <div className="overall-custom-dates">
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(event) => setStartDate(event.target.value)}
            />

            <span>to</span>

            <input
              type="date"
              value={endDate}
              min={startDate}
              max={getToday()}
              onChange={(event) => setEndDate(event.target.value)}
            />

            <button
              className="overall-apply-date"
              onClick={fetchDashboard}
              disabled={!startDate || !endDate || startDate > endDate}
            >
              Apply
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="overall-error">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button onClick={fetchDashboard}>Try again</button>
        </div>
      )}

      {loading && !dashboardData ? (
        <div className="overall-loading">
          <RefreshCw className="overall-spinning" size={28} />
          <p>Loading your business overview...</p>
        </div>
      ) : (
        <>
          <div className="overall-stats-grid">
            <div className="overall-stat-card">
              <div className="overall-stat-top">
                <span>Total Revenue</span>
                <div className="overall-stat-icon revenue">
                  <Wallet size={20} />
                </div>
              </div>
              <h2>{formatCurrency(summary.totalRevenue)}</h2>
              <p>Paid invoice collections</p>
            </div>

            <div className="overall-stat-card">
              <div className="overall-stat-top">
                <span>Total Expenses</span>
                <div className="overall-stat-icon expenses">
                  <TrendingDown size={20} />
                </div>
              </div>
              <h2>{formatCurrency(summary.totalExpenses)}</h2>
              <p>Paid operating expenses</p>
            </div>

            <div className="overall-stat-card">
              <div className="overall-stat-top">
                <span>Estimated Profit</span>
                <div className="overall-stat-icon profit">
                  <TrendingUp size={20} />
                </div>
              </div>
              <h2>{formatCurrency(summary.estimatedProfit)}</h2>
              <p>Revenue minus paid expenses</p>
            </div>

            <div className="overall-stat-card">
              <div className="overall-stat-top">
                <span>Total Customers</span>
                <div className="overall-stat-icon customers">
                  <Users size={20} />
                </div>
              </div>
              <h2>{formatNumber(summary.totalCustomers)}</h2>
              <p>Across all active salons</p>
            </div>

            <div className="overall-stat-card">
              <div className="overall-stat-top">
                <span>Appointments</span>
                <div className="overall-stat-icon appointments">
                  <CalendarDays size={20} />
                </div>
              </div>
              <h2>{formatNumber(summary.totalAppointments)}</h2>
              <p>Within selected period</p>
            </div>

            <div className="overall-stat-card">
              <div className="overall-stat-top">
                <span>Active Businesses</span>
                <div className="overall-stat-icon businesses">
                  <Building2 size={20} />
                </div>
              </div>
              <h2>{formatNumber(summary.totalBusinesses)}</h2>
              <p>Approved salons</p>
            </div>
          </div>

          <div className="overall-content-grid">
            <section className="overall-panel overall-trend-panel">
              <div className="overall-panel-heading">
                <div>
                  <h3>Revenue & Expenses</h3>
                  <p>Daily financial performance</p>
                </div>
                <div className="overall-chart-legend">
                  <span>
                    <i className="legend-revenue" />
                    Revenue
                  </span>
                  <span>
                    <i className="legend-expenses" />
                    Expenses
                  </span>
                </div>
              </div>

              {trend.length === 0 ? (
                <div className="overall-empty">
                  No revenue or expense transactions for this period.
                </div>
              ) : (
                <div className="overall-chart">
                  {trend.map((item) => (
                    <div className="overall-chart-column" key={item.date}>
                      <div className="overall-bar-area">
                        <div
                          className="overall-bar revenue-bar"
                          style={{
                            height: `${Math.max(
                              3,
                              (item.revenue / chartMaximum) * 100
                            )}%`,
                          }}
                          title={`Revenue: ${formatCurrency(item.revenue)}`}
                        />
                        <div
                          className="overall-bar expense-bar"
                          style={{
                            height: `${Math.max(
                              3,
                              (item.expenses / chartMaximum) * 100
                            )}%`,
                          }}
                          title={`Expenses: ${formatCurrency(item.expenses)}`}
                        />
                      </div>
                      <span>{formatDateLabel(item.date)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="overall-trend-footer">
                <div>
                  <span>Revenue</span>
                  <strong>{formatCurrency(summary.totalRevenue)}</strong>
                </div>
                <div>
                  <span>Expenses</span>
                  <strong>{formatCurrency(summary.totalExpenses)}</strong>
                </div>
                <div>
                  <span>Profit</span>
                  <strong>{formatCurrency(summary.estimatedProfit)}</strong>
                </div>
              </div>
            </section>

            <section className="overall-panel overall-appointment-panel">
              <div className="overall-panel-heading">
                <div>
                  <h3>Appointments</h3>
                  <p>Status overview for selected period</p>
                </div>
                <CalendarDays size={20} />
              </div>

              <div className="overall-appointment-total">
                <strong>{formatNumber(totalAppointments)}</strong>
                <span>Total appointments</span>
              </div>

              <div className="overall-status-list">
                {appointmentStatuses.map((status) => {
                  const count = Number(
                    appointmentBreakdown[status.name] || 0
                  );

                  const percentage =
                    totalAppointments > 0
                      ? (count / totalAppointments) * 100
                      : 0;

                  return (
                    <div
                      className="overall-status-item"
                      key={status.name}
                    >
                      <div className="overall-status-label">
                        <span>
                          <i style={{ background: status.color }} />
                          {status.name}
                        </span>
                        <strong>{count}</strong>
                      </div>
                      <div className="overall-status-track">
                        <div
                          style={{
                            width: `${percentage}%`,
                            background: status.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="overall-panel overall-business-panel">
            <div className="overall-panel-heading">
              <div>
                <h3>Business Performance</h3>
                <p>Compare financial performance across your salons</p>
              </div>
              <BarChart3 size={21} />
            </div>

            {businesses.length === 0 ? (
              <div className="overall-empty">
                No active businesses found.
              </div>
            ) : (
              <div className="overall-table-wrapper">
                <table className="overall-business-table">
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Revenue</th>
                      <th>Expenses</th>
                      <th>Profit</th>
                      <th>Customers</th>
                      <th>Appointments</th>
                    </tr>
                  </thead>

                  <tbody>
                    {businesses.map((business) => (
                      <tr key={business.businessId}>
                        <td>
                          <div className="overall-business-name">
                            <div className="overall-business-avatar">
                              <Building2 size={17} />
                            </div>
                            <div>
                              <strong>{business.businessName}</strong>
                              <span>{business.businessType}</span>
                            </div>
                          </div>
                        </td>
                        <td className="money-positive">
                          {formatCurrency(business.revenue)}
                        </td>
                        <td>
                          {formatCurrency(business.expenses)}
                        </td>
                        <td
                          className={
                            business.estimatedProfit >= 0
                              ? "money-positive"
                              : "money-negative"
                          }
                        >
                          {formatCurrency(business.estimatedProfit)}
                        </td>
                        <td>{formatNumber(business.customers)}</td>
                        <td>{formatNumber(business.appointments)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="overall-bottom-grid">
            <section className="overall-panel">
              <div className="overall-panel-heading">
                <div>
                  <h3>Inventory & Purchases</h3>
                  <p>Purchase overview for selected period</p>
                </div>
                <ShoppingBag size={20} />
              </div>

              <div className="overall-purchase-main">
                <span>Total Purchases</span>
                <strong>
                  {formatCurrency(purchaseSummary.totalPurchases)}
                </strong>
              </div>

              <div className="overall-purchase-details">
                <div>
                  <span>Amount Paid</span>
                  <strong className="money-positive">
                    {formatCurrency(purchaseSummary.totalPaid)}
                  </strong>
                </div>
                <div>
                  <span>Pending Amount</span>
                  <strong className="money-negative">
                    {formatCurrency(purchaseSummary.totalPending)}
                  </strong>
                </div>
              </div>

              <div className="overall-purchase-statuses">
                {Object.entries(purchaseSummary.statuses || {}).map(
                  ([status, details]) => (
                    <div key={status}>
                      <span>{status}</span>
                      <strong>{details.count} purchases</strong>
                    </div>
                  )
                )}
              </div>
            </section>

            <section className="overall-panel overall-insight-panel">
              <div className="overall-panel-heading">
                <div>
                  <h3>Business Snapshot</h3>
                  <p>Quick summary of your salons</p>
                </div>
                <ArrowUpRight size={20} />
              </div>

              <div className="overall-snapshot-row">
                <div className="overall-snapshot-icon">
                  <Building2 size={19} />
                </div>
                <div>
                  <span>Active salons</span>
                  <strong>{formatNumber(summary.totalBusinesses)}</strong>
                </div>
              </div>

              <div className="overall-snapshot-row">
                <div className="overall-snapshot-icon">
                  <Receipt size={19} />
                </div>
                <div>
                  <span>Purchase amount paid</span>
                  <strong>
                    {formatCurrency(summary.totalPurchasePaid)}
                  </strong>
                </div>
              </div>

              <div className="overall-snapshot-row">
                <div className="overall-snapshot-icon">
                  <Clock size={19} />
                </div>
                <div>
                  <span>Purchase amount pending</span>
                  <strong>
                    {formatCurrency(summary.totalPurchasePending)}
                  </strong>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
