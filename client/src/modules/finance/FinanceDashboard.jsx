
import { useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  CalendarDays,
  IndianRupee,
  CreditCard,
  Receipt,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import "./FinanceDashboard.css";

const MONTHS = [
  { value: "2026-11", label: "November 2026" },
  { value: "2026-10", label: "October 2026" },
  { value: "2026-09", label: "September 2026" },
  { value: "2026-08", label: "August 2026" },
];

const FINANCE_DATA = {
  "2026-11": {
    revenue: 245000,
    expenses: 78500,
    profit: 166500,
    pending: 18500,
    collected: 226500,
    revenueChange: 12.5,
    expenseChange: 4.2,
    profitChange: 16.8,
    trend: [
      { label: "Week 1", revenue: 52000, expenses: 18000 },
      { label: "Week 2", revenue: 61000, expenses: 22000 },
      { label: "Week 3", revenue: 57000, expenses: 16500 },
      { label: "Week 4", revenue: 75000, expenses: 22000 },
    ],
    breakdown: [
      { category: "Rent", amount: 25000 },
      { category: "Products", amount: 18000 },
      { category: "Salaries", amount: 22000 },
      { category: "Utilities", amount: 4500 },
      { category: "Marketing", amount: 6500 },
      { category: "Other", amount: 2500 },
    ],
    transactions: [
      {
        id: 1,
        title: "Haircut & Styling",
        customer: "Ananya Sharma",
        date: "2026-11-25",
        type: "Income",
        amount: 1800,
        method: "UPI",
        status: "Completed",
      },
      {
        id: 2,
        title: "Monthly Shop Rent",
        customer: "Building Owner",
        date: "2026-11-24",
        type: "Expense",
        amount: 25000,
        method: "Bank Transfer",
        status: "Paid",
      },
      {
        id: 3,
        title: "Facial Treatment",
        customer: "Meera Nair",
        date: "2026-11-24",
        type: "Income",
        amount: 2500,
        method: "Card",
        status: "Completed",
      },
      {
        id: 4,
        title: "Product Purchase",
        customer: "Beauty Supply Store",
        date: "2026-11-23",
        type: "Expense",
        amount: 6800,
        method: "UPI",
        status: "Paid",
      },
      {
        id: 5,
        title: "Hair Spa",
        customer: "Riya Menon",
        date: "2026-11-22",
        type: "Income",
        amount: 2200,
        method: "Cash",
        status: "Completed",
      },
      {
        id: 6,
        title: "Social Media Promotion",
        customer: "Digital Marketing Agency",
        date: "2026-11-20",
        type: "Expense",
        amount: 4500,
        method: "Bank Transfer",
        status: "Pending",
      },
    ],
  },
  "2026-10": {
    revenue: 218000,
    expenses: 75400,
    profit: 142600,
    pending: 12500,
    collected: 205500,
    revenueChange: 8.4,
    expenseChange: 3.1,
    profitChange: 11.2,
    trend: [
      { label: "Week 1", revenue: 48000, expenses: 19000 },
      { label: "Week 2", revenue: 53000, expenses: 18000 },
      { label: "Week 3", revenue: 57000, expenses: 20500 },
      { label: "Week 4", revenue: 60000, expenses: 17900 },
    ],
    breakdown: [
      { category: "Rent", amount: 25000 },
      { category: "Products", amount: 16500 },
      { category: "Salaries", amount: 22000 },
      { category: "Utilities", amount: 3900 },
      { category: "Marketing", amount: 4500 },
      { category: "Other", amount: 3500 },
    ],
    transactions: [
      {
        id: 7,
        title: "Hair Coloring",
        customer: "Aisha Khan",
        date: "2026-10-30",
        type: "Income",
        amount: 4500,
        method: "UPI",
        status: "Completed",
      },
      {
        id: 8,
        title: "Monthly Shop Rent",
        customer: "Building Owner",
        date: "2026-10-01",
        type: "Expense",
        amount: 25000,
        method: "Bank Transfer",
        status: "Paid",
      },
    ],
  },
  "2026-09": {
    revenue: 201000,
    expenses: 72000,
    profit: 129000,
    pending: 15000,
    collected: 186000,
    revenueChange: 6.2,
    expenseChange: 2.8,
    profitChange: 8.5,
    trend: [
      { label: "Week 1", revenue: 45000, expenses: 17000 },
      { label: "Week 2", revenue: 49000, expenses: 18000 },
      { label: "Week 3", revenue: 51000, expenses: 19000 },
      { label: "Week 4", revenue: 56000, expenses: 18000 },
    ],
    breakdown: [
      { category: "Rent", amount: 25000 },
      { category: "Products", amount: 15000 },
      { category: "Salaries", amount: 21000 },
      { category: "Utilities", amount: 4000 },
      { category: "Marketing", amount: 4000 },
      { category: "Other", amount: 3000 },
    ],
    transactions: [],
  },
  "2026-08": {
    revenue: 185000,
    expenses: 69000,
    profit: 116000,
    pending: 11000,
    collected: 174000,
    revenueChange: 5.1,
    expenseChange: 2.2,
    profitChange: 7.4,
    trend: [
      { label: "Week 1", revenue: 41000, expenses: 16000 },
      { label: "Week 2", revenue: 44000, expenses: 17000 },
      { label: "Week 3", revenue: 47000, expenses: 18000 },
      { label: "Week 4", revenue: 53000, expenses: 18000 },
    ],
    breakdown: [
      { category: "Rent", amount: 25000 },
      { category: "Products", amount: 14000 },
      { category: "Salaries", amount: 20000 },
      { category: "Utilities", amount: 4000 },
      { category: "Marketing", amount: 3000 },
      { category: "Other", amount: 3000 },
    ],
    transactions: [],
  },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatCompact = (value) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value || 0);

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function exportTransactions(transactions) {
  const headers = [
    "Title",
    "Customer / Vendor",
    "Date",
    "Type",
    "Amount",
    "Payment Method",
    "Status",
  ];

  const rows = transactions.map((item) => [
    item.title,
    item.customer,
    item.date,
    item.type,
    item.amount,
    item.method,
    item.status,
  ]);

  const escapeCSV = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "salon-finance-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="finance-chart-tooltip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <div key={item.dataKey}>
          <span>{item.name}</span>
          <b>{formatCurrency(item.value)}</b>
        </div>
      ))}
    </div>
  );
}

export default function FinanceDashboard() {
  const [selectedMonth, setSelectedMonth] = useState("2026-11");
  const [transactionFilter, setTransactionFilter] = useState("All");

  const data = FINANCE_DATA[selectedMonth] || FINANCE_DATA["2026-11"];

  const transactions = useMemo(() => {
    if (transactionFilter === "All") return data.transactions;

    return data.transactions.filter(
      (transaction) => transaction.type === transactionFilter
    );
  }, [data, transactionFilter]);

  const profitMargin = data.revenue
    ? ((data.profit / data.revenue) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="finance-page">
      <div className="finance-page-header">
        <div>
          <span className="finance-eyebrow">FINANCIAL OVERVIEW</span>
          <h1>Finance Dashboard</h1>
          <p>Monitor your salon's income, expenses and profitability.</p>
        </div>

        <div className="finance-header-actions">
          <div className="finance-month-select">
            <CalendarDays size={16} />
            <select
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              aria-label="Select financial month"
            >
              {MONTHS.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="finance-export-btn"
            onClick={() => exportTransactions(transactions)}
          >
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      <div className="finance-summary-grid">
        <div className="finance-stat-card">
          <div className="finance-stat-top">
            <span>Total Revenue</span>
            <div className="finance-stat-icon revenue">
              <TrendingUp size={19} />
            </div>
          </div>
          <h2>{formatCurrency(data.revenue)}</h2>
          <div className="finance-stat-bottom positive">
            <ArrowUpRight size={14} />
            {data.revenueChange}% compared to previous month
          </div>
        </div>

        <div className="finance-stat-card">
          <div className="finance-stat-top">
            <span>Total Expenses</span>
            <div className="finance-stat-icon expense">
              <TrendingDown size={19} />
            </div>
          </div>
          <h2>{formatCurrency(data.expenses)}</h2>
          <div className="finance-stat-bottom negative">
            <ArrowUpRight size={14} />
            {data.expenseChange}% compared to previous month
          </div>
        </div>

        <div className="finance-stat-card">
          <div className="finance-stat-top">
            <span>Net Profit</span>
            <div className="finance-stat-icon profit">
              <Wallet size={19} />
            </div>
          </div>
          <h2>{formatCurrency(data.profit)}</h2>
          <div className="finance-stat-bottom positive">
            <ArrowUpRight size={14} />
            {data.profitChange}% compared to previous month
          </div>
        </div>

        <div className="finance-stat-card">
          <div className="finance-stat-top">
            <span>Pending Payments</span>
            <div className="finance-stat-icon pending">
              <Clock size={19} />
            </div>
          </div>
          <h2>{formatCurrency(data.pending)}</h2>
          <div className="finance-stat-bottom neutral">
            Outstanding amount
          </div>
        </div>
      </div>

      <div className="finance-secondary-grid">
        <div className="finance-secondary-card">
          <div className="finance-secondary-icon">
            <CreditCard size={18} />
          </div>
          <div>
            <span>Collected Revenue</span>
            <strong>{formatCurrency(data.collected)}</strong>
          </div>
        </div>

        <div className="finance-secondary-card">
          <div className="finance-secondary-icon">
            <IndianRupee size={18} />
          </div>
          <div>
            <span>Profit Margin</span>
            <strong>{profitMargin}%</strong>
          </div>
        </div>

        <div className="finance-secondary-card">
          <div className="finance-secondary-icon">
            <Receipt size={18} />
          </div>
          <div>
            <span>Expense Ratio</span>
            <strong>
              {data.revenue
                ? ((data.expenses / data.revenue) * 100).toFixed(1)
                : "0.0"}
              %
            </strong>
          </div>
        </div>
      </div>

      <div className="finance-charts-grid">
        <section className="finance-panel finance-trend-panel">
          <div className="finance-panel-heading">
            <div>
              <h2>Revenue vs Expenses</h2>
              <p>Weekly financial performance</p>
            </div>
            <span className="finance-chart-period">Monthly</span>
          </div>

          <div className="finance-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.trend}
                margin={{ top: 12, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#641b2b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#641b2b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d9a441" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#d9a441" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eee3d7" strokeDasharray="4 4" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#806d73", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(value) => `₹${formatCompact(value)}`}
                  tick={{ fill: "#806d73", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={55}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#641b2b"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#d9a441"
                  strokeWidth={2.5}
                  fill="url(#expenseGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="finance-panel finance-breakdown-panel">
          <div className="finance-panel-heading">
            <div>
              <h2>Expense Breakdown</h2>
              <p>Spending by category</p>
            </div>
          </div>

          <div className="finance-chart finance-breakdown-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.breakdown}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#eee3d7"
                  strokeDasharray="4 4"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tickFormatter={(value) => `₹${formatCompact(value)}`}
                  tick={{ fill: "#806d73", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={85}
                  tick={{ fill: "#806d73", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="amount"
                  name="Expense"
                  fill="#8d5262"
                  radius={[0, 5, 5, 0]}
                  barSize={17}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="finance-panel finance-transactions-panel">
        <div className="finance-panel-heading finance-transactions-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Latest income and expense records</p>
          </div>

          <div className="finance-transaction-filters">
            {["All", "Income", "Expense"].map((filter) => (
              <button
                type="button"
                key={filter}
                className={transactionFilter === filter ? "active" : ""}
                onClick={() => setTransactionFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="finance-transactions-table-wrap">
          <table className="finance-transactions-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Date</th>
                <th>Type</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length ? (
                transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <div className="finance-transaction-name">
                        <strong>{transaction.title}</strong>
                        <span>{transaction.customer}</span>
                      </div>
                    </td>
                    <td>{formatDate(transaction.date)}</td>
                    <td>
                      <span
                        className={`finance-type ${
                          transaction.type === "Income" ? "income" : "expense"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td>{transaction.method}</td>
                    <td>
                      <span
                        className={`finance-transaction-status ${
                          transaction.status.toLowerCase()
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                    <td
                      className={`finance-transaction-amount ${
                        transaction.type === "Income" ? "income" : "expense"
                      }`}
                    >
                      {transaction.type === "Income" ? "+" : "−"}
                      {formatCurrency(transaction.amount)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="finance-empty-state">
                      No transactions available for this selection.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="finance-transactions-footer">
          Showing {transactions.length} transactions
        </div>
      </section>
    </div>
  );
}
