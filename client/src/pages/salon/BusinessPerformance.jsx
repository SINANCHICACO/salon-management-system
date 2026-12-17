
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  CalendarDays,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Users,
  Wallet,
  Trophy,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./BusinessPerformance.css";

const currency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const number = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

export default function BusinessPerformance() {
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOverallDashboard({ period });

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load business performance."
        );
      }

      setData(response);
    } catch (err) {
      console.error("Business performance error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load business performance."
      );
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const businesses = data?.businessBreakdown || [];
  const summary = data?.summary || {};

  const rankedBusinesses = useMemo(
    () =>
      [...businesses].sort(
        (a, b) => (b.revenue || 0) - (a.revenue || 0)
      ),
    [businesses]
  );

  const bestRevenue = rankedBusinesses[0];
  const bestProfit = useMemo(
    () =>
      [...businesses].sort(
        (a, b) =>
          (b.estimatedProfit || 0) - (a.estimatedProfit || 0)
      )[0],
    [businesses]
  );

  const maxRevenue = Math.max(
    1,
    ...businesses.map((business) => business.revenue || 0)
  );

  const maxProfit = Math.max(
    1,
    ...businesses.map((business) =>
      Math.max(0, business.estimatedProfit || 0)
    )
  );

  return (
    <div className="business-performance">
      <header className="bp-heading">
        <div>
          <div className="bp-eyebrow">
            <BarChart3 size={15} />
            BUSINESS INSIGHTS
          </div>

          <h1>Business Performance</h1>

          <p>
            Compare the performance of every active salon and
            understand which businesses are driving your growth.
          </p>
        </div>

        <button
          className="bp-refresh"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "bp-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <div className="bp-filter">
        <div className="bp-filter-title">
          <CalendarDays size={17} />
          Reporting period
        </div>

        <div className="bp-periods">
          {[
            ["Today", "today"],
            ["This Week", "week"],
            ["This Month", "month"],
          ].map(([label, value]) => (
            <button
              key={value}
              className={period === value ? "active" : ""}
              onClick={() => setPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bp-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {loading && !data ? (
        <div className="bp-loading">
          <RefreshCw size={27} className="bp-spin" />
          <span>Loading business performance...</span>
        </div>
      ) : (
        <>
          <section className="bp-summary-grid">
            <div className="bp-summary-card">
              <div className="bp-summary-icon revenue">
                <Wallet size={20} />
              </div>
              <span>Combined Revenue</span>
              <strong>{currency(summary.totalRevenue)}</strong>
              <small>Across all active salons</small>
            </div>

            <div className="bp-summary-card">
              <div className="bp-summary-icon profit">
                <TrendingUp size={20} />
              </div>
              <span>Combined Profit</span>
              <strong>{currency(summary.estimatedProfit)}</strong>
              <small>Revenue minus paid expenses</small>
            </div>

            <div className="bp-summary-card">
              <div className="bp-summary-icon businesses">
                <Building2 size={20} />
              </div>
              <span>Active Salons</span>
              <strong>{number(summary.totalBusinesses)}</strong>
              <small>Approved businesses</small>
            </div>

            <div className="bp-summary-card">
              <div className="bp-summary-icon customers">
                <Users size={20} />
              </div>
              <span>Total Customers</span>
              <strong>{number(summary.totalCustomers)}</strong>
              <small>Salon-specific customer records</small>
            </div>
          </section>

          <section className="bp-highlights">
            <div className="bp-highlight-card">
              <div className="bp-highlight-icon">
                <Trophy size={21} />
              </div>
              <div>
                <span>Top Revenue Business</span>
                <strong>
                  {bestRevenue?.businessName || "No data"}
                </strong>
                <small>
                  {currency(bestRevenue?.revenue || 0)} revenue
                </small>
              </div>
              <ArrowUpRight size={19} />
            </div>

            <div className="bp-highlight-card">
              <div className="bp-highlight-icon profit">
                <TrendingUp size={21} />
              </div>
              <div>
                <span>Highest Profit Business</span>
                <strong>
                  {bestProfit?.businessName || "No data"}
                </strong>
                <small>
                  {currency(bestProfit?.estimatedProfit || 0)} profit
                </small>
              </div>
              <ArrowUpRight size={19} />
            </div>
          </section>

          <section className="bp-panel">
            <div className="bp-panel-heading">
              <div>
                <h3>Revenue Comparison</h3>
                <p>Revenue generated by each salon</p>
              </div>
              <BarChart3 size={21} />
            </div>

            {rankedBusinesses.length === 0 ? (
              <div className="bp-empty">
                No business performance data available.
              </div>
            ) : (
              <div className="bp-comparison-list">
                {rankedBusinesses.map((business, index) => {
                  const percentage =
                    ((business.revenue || 0) / maxRevenue) * 100;

                  return (
                    <div
                      className="bp-comparison-item"
                      key={business.businessId}
                    >
                      <div className="bp-comparison-top">
                        <div className="bp-business-identity">
                          <span className="bp-rank">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <strong>{business.businessName}</strong>
                            <small>{business.businessType}</small>
                          </div>
                        </div>

                        <strong className="bp-revenue-value">
                          {currency(business.revenue)}
                        </strong>
                      </div>

                      <div className="bp-progress-track">
                        <div
                          className="bp-progress-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <div className="bp-comparison-foot">
                        <span>
                          {percentage.toFixed(1)}% of top salon revenue
                        </span>
                        <span>
                          {number(business.invoiceCount)} invoices
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bp-panel">
            <div className="bp-panel-heading">
              <div>
                <h3>Profit Comparison</h3>
                <p>Estimated profit by individual salon</p>
              </div>
              <TrendingUp size={21} />
            </div>

            <div className="bp-profit-list">
              {rankedBusinesses.map((business) => {
                const profit = business.estimatedProfit || 0;
                const percentage =
                  profit > 0 ? (profit / maxProfit) * 100 : 0;

                return (
                  <div
                    className="bp-profit-item"
                    key={business.businessId}
                  >
                    <div className="bp-profit-top">
                      <strong>{business.businessName}</strong>
                      <span
                        className={
                          profit >= 0 ? "positive" : "negative"
                        }
                      >
                        {currency(profit)}
                      </span>
                    </div>

                    <div className="bp-progress-track">
                      <div
                        className={`bp-progress-fill ${
                          profit < 0 ? "loss" : "profit"
                        }`}
                        style={{
                          width: `${profit > 0 ? percentage : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bp-panel">
            <div className="bp-panel-heading">
              <div>
                <h3>Detailed Business Breakdown</h3>
                <p>
                  Financial and operational comparison for each salon
                </p>
              </div>
              <Building2 size={21} />
            </div>

            {businesses.length === 0 ? (
              <div className="bp-empty">
                No active businesses found.
              </div>
            ) : (
              <div className="bp-table-scroll">
                <table className="bp-table">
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
                    {rankedBusinesses.map((business, index) => (
                      <tr key={business.businessId}>
                        <td>
                          <div className="bp-table-business">
                            <span>{index + 1}</span>
                            <div>
                              <strong>{business.businessName}</strong>
                              <small>{business.businessType}</small>
                            </div>
                          </div>
                        </td>

                        <td className="bp-positive">
                          {currency(business.revenue)}
                        </td>

                        <td>{currency(business.expenses)}</td>

                        <td
                          className={
                            business.estimatedProfit >= 0
                              ? "bp-positive"
                              : "bp-negative"
                          }
                        >
                          {currency(business.estimatedProfit)}
                        </td>

                        <td>{number(business.customers)}</td>
                        <td>{number(business.appointments)}</td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot>
                    <tr>
                      <td>Combined Total</td>
                      <td>{currency(summary.totalRevenue)}</td>
                      <td>{currency(summary.totalExpenses)}</td>
                      <td>{currency(summary.estimatedProfit)}</td>
                      <td>{number(summary.totalCustomers)}</td>
                      <td>{number(summary.totalAppointments)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          <div className="bp-note">
            <TrendingDown size={15} />
            Profit is calculated as paid invoice collections minus paid
            operating expenses. Purchases are displayed separately and
            are not deducted again.
          </div>
        </>
      )}
    </div>
  );
}
