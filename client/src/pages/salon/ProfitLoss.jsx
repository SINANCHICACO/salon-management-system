
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Scale,
  TrendingUp,
  TrendingDown,
  Wallet,
  Building2,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Receipt,
  Percent,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./ProfitLoss.css";

const currency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const number = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

export default function ProfitLoss() {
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
          response?.message || "Unable to load profit and loss data."
        );
      }

      setData(response);
    } catch (err) {
      console.error("Profit and loss error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load profit and loss data."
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
  const totalProfit = Number(summary.estimatedProfit) || 0;

  const profitMargin =
    totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const expensePercentage =
    totalRevenue > 0 ? (totalExpenses / totalRevenue) * 100 : 0;

  const rankedBusinesses = useMemo(
    () =>
      [...businesses].sort(
        (a, b) =>
          (Number(b.estimatedProfit) || 0) -
          (Number(a.estimatedProfit) || 0)
      ),
    [businesses]
  );

  const highestProfitBusiness = rankedBusinesses[0];

  const lossBusinesses = businesses.filter(
    (business) => Number(business.estimatedProfit) < 0
  );

  return (
    <div className="pl-page">
      <header className="pl-heading">
        <div>
          <div className="pl-eyebrow">
            <Scale size={15} />
            FINANCIAL ANALYSIS
          </div>

          <h1>Profit & Loss</h1>

          <p>
            Understand your combined profitability and see how
            each salon contributes to your overall business.
          </p>
        </div>

        <button
          className="pl-refresh"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "pl-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <section className="pl-filter">
        <div className="pl-filter-title">
          <CalendarDays size={17} />
          Reporting period
        </div>

        <div className="pl-periods">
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
        <div className="pl-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {loading && !data ? (
        <div className="pl-loading">
          <RefreshCw size={27} className="pl-spin" />
          <span>Preparing your profit and loss statement...</span>
        </div>
      ) : (
        <>
          <section className="pl-overview">
            <div className="pl-overview-heading">
              <div>
                <span>COMBINED FINANCIAL RESULT</span>
                <h2>{currency(totalProfit)}</h2>
                <p>
                  {totalProfit >= 0
                    ? "Your salons generated an estimated profit."
                    : "Your salons recorded an estimated operating loss."}
                </p>
              </div>

              <div
                className={`pl-result-icon ${
                  totalProfit < 0 ? "loss" : ""
                }`}
              >
                {totalProfit >= 0 ? (
                  <TrendingUp size={28} />
                ) : (
                  <TrendingDown size={28} />
                )}
              </div>
            </div>

            <div className="pl-result-footer">
              <div>
                <span>Profit margin</span>
                <strong>{profitMargin.toFixed(1)}%</strong>
              </div>
              <div>
                <span>Expense ratio</span>
                <strong>{expensePercentage.toFixed(1)}%</strong>
              </div>
              <div>
                <span>Active salons</span>
                <strong>{number(summary.totalBusinesses)}</strong>
              </div>
            </div>
          </section>

          <section className="pl-summary-grid">
            <div className="pl-card">
              <div className="pl-card-top">
                <span>Total Revenue</span>
                <div className="pl-icon revenue">
                  <Wallet size={20} />
                </div>
              </div>
              <strong>{currency(totalRevenue)}</strong>
              <small>Paid invoice collections</small>
            </div>

            <div className="pl-card">
              <div className="pl-card-top">
                <span>Operating Expenses</span>
                <div className="pl-icon expenses">
                  <Receipt size={20} />
                </div>
              </div>
              <strong>{currency(totalExpenses)}</strong>
              <small>Paid operating expenses</small>
            </div>

            <div className="pl-card">
              <div className="pl-card-top">
                <span>Estimated Profit</span>
                <div className="pl-icon profit">
                  <TrendingUp size={20} />
                </div>
              </div>
              <strong className={totalProfit < 0 ? "pl-negative" : ""}>
                {currency(totalProfit)}
              </strong>
              <small>Revenue minus operating expenses</small>
            </div>

            <div className="pl-card">
              <div className="pl-card-top">
                <span>Profit Margin</span>
                <div className="pl-icon margin">
                  <Percent size={20} />
                </div>
              </div>
              <strong className={profitMargin < 0 ? "pl-negative" : ""}>
                {profitMargin.toFixed(1)}%
              </strong>
              <small>Profit as a share of revenue</small>
            </div>
          </section>

          <section className="pl-panel">
            <div className="pl-panel-heading">
              <div>
                <h3>Profit & Loss Statement</h3>
                <p>Combined financial summary for the selected period</p>
              </div>
              <Scale size={21} />
            </div>

            <div className="pl-statement">
              <div className="pl-statement-row">
                <div>
                  <span className="pl-statement-symbol income">+</span>
                  <span>Revenue from collections</span>
                </div>
                <strong className="pl-positive">
                  {currency(totalRevenue)}
                </strong>
              </div>

              <div className="pl-statement-row">
                <div>
                  <span className="pl-statement-symbol expense">−</span>
                  <span>Operating expenses</span>
                </div>
                <strong>{currency(totalExpenses)}</strong>
              </div>

              <div className="pl-statement-total">
                <div>
                  <span>Estimated operating profit</span>
                  <small>Revenue − paid operating expenses</small>
                </div>
                <strong className={totalProfit < 0 ? "pl-negative" : ""}>
                  {currency(totalProfit)}
                </strong>
              </div>
            </div>

            <div className="pl-calculation">
              <div className="pl-calculation-heading">
                <span>Revenue allocation</span>
                <span>{currency(totalRevenue)}</span>
              </div>

              <div className="pl-allocation-track">
                <div
                  className="pl-allocation-expense"
                  style={{
                    width: `${Math.min(100, Math.max(0, expensePercentage))}%`,
                  }}
                />
                <div
                  className="pl-allocation-profit"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, profitMargin)
                    )}%`,
                  }}
                />
              </div>

              <div className="pl-allocation-legend">
                <span>
                  <i className="pl-dot expense" />
                  Expenses {expensePercentage.toFixed(1)}%
                </span>
                <span>
                  <i className="pl-dot profit" />
                  Profit {profitMargin.toFixed(1)}%
                </span>
              </div>
            </div>
          </section>

          <section className="pl-highlights">
            <div className="pl-highlight">
              <div className="pl-highlight-icon">
                <TrendingUp size={21} />
              </div>
              <div>
                <span>Highest Profit Business</span>
                <strong>
                  {highestProfitBusiness?.businessName || "No data"}
                </strong>
                <small>
                  {currency(highestProfitBusiness?.estimatedProfit || 0)}
                </small>
              </div>
            </div>

            <div className="pl-highlight">
              <div className="pl-highlight-icon loss">
                <TrendingDown size={21} />
              </div>
              <div>
                <span>Businesses with Operating Loss</span>
                <strong>{number(lossBusinesses.length)}</strong>
                <small>Based on the selected period</small>
              </div>
            </div>
          </section>

          <section className="pl-panel">
            <div className="pl-panel-heading">
              <div>
                <h3>Profitability by Salon</h3>
                <p>Compare the financial results of each business</p>
              </div>
              <Building2 size={21} />
            </div>

            {rankedBusinesses.length === 0 ? (
              <div className="pl-empty">
                No business data available for this period.
              </div>
            ) : (
              <div className="pl-table-scroll">
                <table className="pl-table">
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Revenue</th>
                      <th>Expenses</th>
                      <th>Profit / Loss</th>
                      <th>Margin</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rankedBusinesses.map((business, index) => {
                      const revenue = Number(business.revenue) || 0;
                      const expenses = Number(business.expenses) || 0;
                      const profit =
                        Number(business.estimatedProfit) || 0;
                      const margin =
                        revenue > 0 ? (profit / revenue) * 100 : 0;

                      return (
                        <tr key={business.businessId}>
                          <td>
                            <div className="pl-business-cell">
                              <span>{index + 1}</span>
                              <div>
                                <strong>{business.businessName}</strong>
                                <small>{business.businessType}</small>
                              </div>
                            </div>
                          </td>

                          <td className="pl-positive">
                            {currency(revenue)}
                          </td>

                          <td>{currency(expenses)}</td>

                          <td
                            className={
                              profit >= 0 ? "pl-positive" : "pl-negative"
                            }
                          >
                            {currency(profit)}
                          </td>

                          <td
                            className={
                              margin >= 0 ? "pl-positive" : "pl-negative"
                            }
                          >
                            {margin.toFixed(1)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                  <tfoot>
                    <tr>
                      <td>Combined Total</td>
                      <td>{currency(totalRevenue)}</td>
                      <td>{currency(totalExpenses)}</td>
                      <td>{currency(totalProfit)}</td>
                      <td>{profitMargin.toFixed(1)}%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          <div className="pl-note">
            <AlertCircle size={16} />
            This is an estimated operating profit, not a statutory
            accounting or net-profit statement. It subtracts paid
            operating expenses from paid invoice collections. Taxes,
            unpaid invoices, purchase costs, depreciation and other
            accounting adjustments are not included unless separately
            recorded in the backend calculation.
          </div>
        </>
      )}
    </div>
  );
}
