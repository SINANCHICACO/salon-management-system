
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  CalendarDays,
  RefreshCw,
  Building2,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./RevenueExpenses.css";

const currency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const number = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

export default function RevenueExpenses() {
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
          response?.message || "Unable to load revenue and expenses."
        );
      }

      setData(response);
    } catch (err) {
      console.error("Revenue and expenses error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load revenue and expenses."
      );
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const summary = data?.summary || {};
  const businesses = data?.businessBreakdown || [];

  const totalRevenue = Number(summary.totalRevenue) || 0;
  const totalExpenses = Number(summary.totalExpenses) || 0;
  const estimatedProfit = Number(summary.estimatedProfit) || 0;

  const expenseRatio =
    totalRevenue > 0 ? (totalExpenses / totalRevenue) * 100 : 0;

  const profitRatio =
    totalRevenue > 0 ? (estimatedProfit / totalRevenue) * 100 : 0;

  const maxValue = Math.max(
    1,
    ...businesses.flatMap((business) => [
      Number(business.revenue) || 0,
      Number(business.expenses) || 0,
    ])
  );

  const rankedBusinesses = useMemo(
    () =>
      [...businesses].sort(
        (a, b) =>
          (Number(b.revenue) || 0) - (Number(a.revenue) || 0)
      ),
    [businesses]
  );

  const highestExpenseBusiness = useMemo(
    () =>
      [...businesses].sort(
        (a, b) =>
          (Number(b.expenses) || 0) - (Number(a.expenses) || 0)
      )[0],
    [businesses]
  );

  return (
    <div className="re-page">
      <header className="re-heading">
        <div>
          <div className="re-eyebrow">
            <Wallet size={15} />
            BUSINESS FINANCE
          </div>

          <h1>Revenue & Expenses</h1>

          <p>
            Monitor collections and operating expenses across all
            your active salons.
          </p>
        </div>

        <button
          className="re-refresh"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "re-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <section className="re-filter">
        <div className="re-filter-title">
          <CalendarDays size={17} />
          Reporting period
        </div>

        <div className="re-periods">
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
      </section>

      {error && (
        <div className="re-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {loading && !data ? (
        <div className="re-loading">
          <RefreshCw className="re-spin" size={27} />
          <span>Loading financial data...</span>
        </div>
      ) : (
        <>
          <section className="re-summary-grid">
            <div className="re-card">
              <div className="re-card-top">
                <span>Total Revenue</span>
                <div className="re-icon revenue">
                  <TrendingUp size={20} />
                </div>
              </div>
              <strong>{currency(totalRevenue)}</strong>
              <small>Paid invoice collections</small>
            </div>

            <div className="re-card">
              <div className="re-card-top">
                <span>Total Expenses</span>
                <div className="re-icon expense">
                  <TrendingDown size={20} />
                </div>
              </div>
              <strong>{currency(totalExpenses)}</strong>
              <small>Paid operating expenses</small>
            </div>

            <div className="re-card">
              <div className="re-card-top">
                <span>Estimated Profit</span>
                <div className="re-icon profit">
                  <Wallet size={20} />
                </div>
              </div>
              <strong className={estimatedProfit < 0 ? "re-loss" : ""}>
                {currency(estimatedProfit)}
              </strong>
              <small>Revenue minus paid expenses</small>
            </div>

            <div className="re-card">
              <div className="re-card-top">
                <span>Expense Ratio</span>
                <div className="re-icon ratio">
                  <Receipt size={20} />
                </div>
              </div>
              <strong>{expenseRatio.toFixed(1)}%</strong>
              <small>Expenses as a share of revenue</small>
            </div>
          </section>

          <section className="re-insight-grid">
            <div className="re-insight">
              <div className="re-insight-icon">
                <ArrowUpRight size={20} />
              </div>
              <div>
                <span>Highest Expense Business</span>
                <strong>
                  {highestExpenseBusiness?.businessName || "No data"}
                </strong>
                <small>
                  {currency(highestExpenseBusiness?.expenses || 0)}
                </small>
              </div>
            </div>

            <div className="re-insight">
              <div className="re-insight-icon profit">
                <ArrowDownRight size={20} />
              </div>
              <div>
                <span>Profit Margin</span>
                <strong>{profitRatio.toFixed(1)}%</strong>
                <small>Estimated profit against revenue</small>
              </div>
            </div>
          </section>

          <section className="re-panel">
            <div className="re-panel-heading">
              <div>
                <h3>Revenue vs Expenses</h3>
                <p>Compare financial activity for every salon</p>
              </div>
              <Building2 size={21} />
            </div>

            {rankedBusinesses.length === 0 ? (
              <div className="re-empty">
                No financial data available for this period.
              </div>
            ) : (
              <div className="re-chart-list">
                {rankedBusinesses.map((business) => {
                  const revenue = Number(business.revenue) || 0;
                  const expenses = Number(business.expenses) || 0;

                  return (
                    <div
                      className="re-chart-item"
                      key={business.businessId}
                    >
                      <div className="re-chart-title">
                        <strong>{business.businessName}</strong>
                        <span>{currency(revenue)}</span>
                      </div>

                      <div className="re-bar-row">
                        <span className="re-bar-label">Revenue</span>
                        <div className="re-track">
                          <div
                            className="re-bar revenue"
                            style={{
                              width: `${(revenue / maxValue) * 100}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="re-bar-row">
                        <span className="re-bar-label">Expenses</span>
                        <div className="re-track">
                          <div
                            className="re-bar expense"
                            style={{
                              width: `${(expenses / maxValue) * 100}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="re-chart-foot">
                        <span>Expenses: {currency(expenses)}</span>
                        <span>
                          Profit: {currency(business.estimatedProfit)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="re-legend">
              <span>
                <i className="re-legend-dot revenue" />
                Revenue
              </span>
              <span>
                <i className="re-legend-dot expense" />
                Expenses
              </span>
            </div>
          </section>

          <section className="re-panel">
            <div className="re-panel-heading">
              <div>
                <h3>Salon Financial Breakdown</h3>
                <p>Individual and combined financial figures</p>
              </div>
              <Receipt size={21} />
            </div>

            {businesses.length === 0 ? (
              <div className="re-empty">
                No active salons found.
              </div>
            ) : (
              <div className="re-table-scroll">
                <table className="re-table">
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Revenue</th>
                      <th>Expenses</th>
                      <th>Profit</th>
                      <th>Expense Ratio</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rankedBusinesses.map((business, index) => {
                      const revenue = Number(business.revenue) || 0;
                      const expenses = Number(business.expenses) || 0;
                      const profit =
                        Number(business.estimatedProfit) || 0;
                      const ratio =
                        revenue > 0 ? (expenses / revenue) * 100 : 0;

                      return (
                        <tr key={business.businessId}>
                          <td>
                            <div className="re-business-cell">
                              <span>{index + 1}</span>
                              <div>
                                <strong>{business.businessName}</strong>
                                <small>{business.businessType}</small>
                              </div>
                            </div>
                          </td>

                          <td className="re-positive">
                            {currency(revenue)}
                          </td>

                          <td>{currency(expenses)}</td>

                          <td
                            className={
                              profit >= 0 ? "re-positive" : "re-negative"
                            }
                          >
                            {currency(profit)}
                          </td>

                          <td>{ratio.toFixed(1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>

                  <tfoot>
                    <tr>
                      <td>Combined Total</td>
                      <td>{currency(totalRevenue)}</td>
                      <td>{currency(totalExpenses)}</td>
                      <td>{currency(estimatedProfit)}</td>
                      <td>{expenseRatio.toFixed(1)}%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          <div className="re-note">
            <AlertCircle size={16} />
            Revenue represents paid invoice collections. Expenses
            represent paid operating expenses. Purchases are not
            automatically deducted here, to avoid double counting.
          </div>
        </>
      )}
    </div>
  );
}
