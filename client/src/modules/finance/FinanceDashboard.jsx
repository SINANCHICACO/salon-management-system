import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowUpRight,
  Download,
  CalendarDays,
  IndianRupee,
  CreditCard,
  Receipt,
  RefreshCw,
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
import { getInvoices } from "../../services/invoiceService";
import { getExpenses } from "../../services/expenseService";
import "./FinanceDashboard.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatCompact = (value) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);

const dateKey = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const makeMonthOptions = () => {
  const options = [];
  const now = new Date();
  for (let offset = 0; offset < 12; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    options.push({ value: monthKey(date), label: date.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) });
  }
  return options;
};

const MONTHS = makeMonthOptions();

const unwrapList = (response, keys) => {
  if (Array.isArray(response)) return response;
  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key];
    if (Array.isArray(response?.data?.[key])) return response.data[key];
  }
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getInvoiceDate = (invoice) => invoice.invoiceDate || invoice.date || invoice.createdAt;
const getExpenseDate = (expense) => expense.date || expense.expenseDate || expense.createdAt;
const getInvoicePaid = (invoice) => {
  if (invoice.paidAmount !== undefined && invoice.paidAmount !== null) {
    return Math.max(0, Number(invoice.paidAmount) || 0);
  }
  return invoice.paymentStatus === "Paid" ? Number(invoice.total) || 0 : 0;
};

const getMonthBounds = (month) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return {
    start: new Date(year, monthNumber - 1, 1),
    end: new Date(year, monthNumber, 1),
  };
};

const inMonth = (value, month) => {
  const key = dateKey(value);
  return key.startsWith(`${month}-`);
};

function exportTransactions(transactions) {
  const headers = ["Title", "Customer / Vendor", "Date", "Type", "Amount", "Payment Method", "Status"];
  const rows = transactions.map((item) => [
    item.title,
    item.customer,
    dateKey(item.date),
    item.type,
    item.amount,
    item.method,
    item.status,
  ]);
  const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [headers, ...rows].map((row) => row.map(escapeCSV).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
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
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[0].value);
  const [transactionFilter, setTransactionFilter] = useState("All");
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFinanceData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [invoiceResponse, expenseResponse] = await Promise.all([
        getInvoices(),
        getExpenses(),
      ]);
      setInvoices(unwrapList(invoiceResponse, ["invoices", "results"]));
      setExpenses(unwrapList(expenseResponse, ["expenses", "results"]));
    } catch (err) {
      console.error("Finance dashboard load error:", err);
      setError(err.response?.data?.message || "Unable to load finance data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinanceData();
  }, [loadFinanceData]);

  const data = useMemo(() => {
    const monthInvoices = invoices.filter((invoice) => inMonth(getInvoiceDate(invoice), selectedMonth));
    const monthExpenses = expenses.filter((expense) => inMonth(getExpenseDate(expense), selectedMonth));

    const revenue = monthInvoices.reduce((sum, invoice) => sum + (Number(invoice.total) || 0), 0);
    const collected = monthInvoices.reduce((sum, invoice) => sum + getInvoicePaid(invoice), 0);
    const pending = monthInvoices.reduce((sum, invoice) => sum + Math.max(0, (Number(invoice.total) || 0) - getInvoicePaid(invoice)), 0);
    const expenseTotal = monthExpenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
    const paidExpenses = monthExpenses.filter((expense) => expense.status === "Paid").reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);

    const weekBuckets = [
      { label: "Week 1", revenue: 0, expenses: 0 },
      { label: "Week 2", revenue: 0, expenses: 0 },
      { label: "Week 3", revenue: 0, expenses: 0 },
      { label: "Week 4", revenue: 0, expenses: 0 },
      { label: "Week 5", revenue: 0, expenses: 0 },
    ];
    const addToWeek = (value, key, amount) => {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return;
      const index = Math.min(4, Math.floor((date.getDate() - 1) / 7));
      weekBuckets[index][key] += amount;
    };
    monthInvoices.forEach((invoice) => addToWeek(getInvoiceDate(invoice), "revenue", Number(invoice.total) || 0));
    monthExpenses.forEach((expense) => addToWeek(getExpenseDate(expense), "expenses", Number(expense.amount) || 0));

    const categoryTotals = new Map();
    monthExpenses.forEach((expense) => {
      const category = expense.category || "Other";
      categoryTotals.set(category, (categoryTotals.get(category) || 0) + (Number(expense.amount) || 0));
    });
    const breakdown = [...categoryTotals.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    const incomeTransactions = monthInvoices.map((invoice) => ({
      id: `invoice-${invoice._id || invoice.id || invoice.invoiceNumber}`,
      title: invoice.invoiceNumber || "Salon Invoice",
      customer: invoice.customerName || invoice.customer?.name || "Customer",
      date: getInvoiceDate(invoice),
      type: "Income",
      amount: getInvoicePaid(invoice),
      method: invoice.paymentMethod || "—",
      status: invoice.paymentStatus || "Pending",
    }));
    const expenseTransactions = monthExpenses.map((expense) => ({
      id: `expense-${expense._id || expense.id}`,
      title: expense.title || "Expense",
      customer: expense.vendor || "—",
      date: getExpenseDate(expense),
      type: "Expense",
      amount: Number(expense.amount) || 0,
      method: expense.paymentMethod || "—",
      status: expense.status || "Pending",
    }));

    const transactions = [...incomeTransactions, ...expenseTransactions].sort(
      (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
    );

    return {
      revenue,
      expenses: expenseTotal,
      profit: revenue - expenseTotal,
      pending,
      collected,
      paidExpenses,
      trend: weekBuckets,
      breakdown,
      transactions,
      invoiceCount: monthInvoices.length,
      expenseCount: monthExpenses.length,
    };
  }, [invoices, expenses, selectedMonth]);

  const transactions = useMemo(() => {
    if (transactionFilter === "All") return data.transactions;
    return data.transactions.filter((transaction) => transaction.type === transactionFilter);
  }, [data.transactions, transactionFilter]);

  const previousMonth = useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    return monthKey(new Date(year, month - 2, 1));
  }, [selectedMonth]);

  const previousTotals = useMemo(() => {
    const previousInvoices = invoices.filter((invoice) => inMonth(getInvoiceDate(invoice), previousMonth));
    const previousExpenses = expenses.filter((expense) => inMonth(getExpenseDate(expense), previousMonth));
    return {
      revenue: previousInvoices.reduce((sum, invoice) => sum + (Number(invoice.total) || 0), 0),
      expenses: previousExpenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0),
    };
  }, [invoices, expenses, previousMonth]);

  const changePercent = (current, previous) => {
    if (!previous) return current ? "100.0" : "0.0";
    return (((current - previous) / previous) * 100).toFixed(1);
  };

  const profitMargin = data.revenue ? ((data.profit / data.revenue) * 100).toFixed(1) : "0.0";
  const expenseRatio = data.revenue ? ((data.expenses / data.revenue) * 100).toFixed(1) : "0.0";

  return (
  
  <div className="finance-page">

    <div className="finance-breadcrumb">
      <span>Business Management</span>
      <span className="breadcrumb-separator">/</span>
      <span className="current">Finance</span>
    </div>

    <div className="finance-page-header">
      <div className="finance-title-group">
        <h1>Finance Dashboard</h1>
        <p>Monitor your salon's income, expenses and profitability.</p>
      </div>
        <div className="finance-header-actions">
          <div className="finance-month-select">
            <CalendarDays size={16} />
            <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} aria-label="Select financial month">
              {MONTHS.map((month) => <option key={month.value} value={month.value}>{month.label}</option>)}
            </select>
          </div>
          <button type="button" className="finance-export-btn" onClick={() => exportTransactions(transactions)} disabled={!transactions.length}>
            <Download size={16} /> Export
          </button>
          <button type="button" className="finance-export-btn" onClick={loadFinanceData} disabled={loading} title="Refresh finance data">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className="daily-error">{error}</div>}

      {loading ? (
        <div className="finance-empty-state">Loading financial data...</div>
      ) : (
        <>
          <div className="finance-summary-grid">
            <div className="finance-stat-card">
              <div className="finance-stat-top"><span>Total Revenue</span><div className="finance-stat-icon revenue"><TrendingUp size={19} /></div></div>
              <h2>{formatCurrency(data.revenue)}</h2>
              <div className="finance-stat-bottom positive"><ArrowUpRight size={14} />{changePercent(data.revenue, previousTotals.revenue)}% compared to previous month</div>
            </div>
            <div className="finance-stat-card">
              <div className="finance-stat-top"><span>Total Expenses</span><div className="finance-stat-icon expense"><TrendingDown size={19} /></div></div>
              <h2>{formatCurrency(data.expenses)}</h2>
              <div className="finance-stat-bottom negative"><ArrowUpRight size={14} />{changePercent(data.expenses, previousTotals.expenses)}% compared to previous month</div>
            </div>
            <div className="finance-stat-card">
              <div className="finance-stat-top"><span>Net Profit</span><div className="finance-stat-icon profit"><Wallet size={19} /></div></div>
              <h2>{formatCurrency(data.profit)}</h2>
              <div className="finance-stat-bottom neutral">Revenue minus recorded expenses</div>
            </div>
            <div className="finance-stat-card">
              <div className="finance-stat-top"><span>Pending Payments</span><div className="finance-stat-icon pending"><Clock size={19} /></div></div>
              <h2>{formatCurrency(data.pending)}</h2>
              <div className="finance-stat-bottom neutral">Outstanding invoice amount</div>
            </div>
          </div>

          <div className="finance-secondary-grid">
            <div className="finance-secondary-card"><div className="finance-secondary-icon"><CreditCard size={18} /></div><div><span>Collected Revenue</span><strong>{formatCurrency(data.collected)}</strong></div></div>
            <div className="finance-secondary-card"><div className="finance-secondary-icon"><IndianRupee size={18} /></div><div><span>Profit Margin</span><strong>{profitMargin}%</strong></div></div>
            <div className="finance-secondary-card"><div className="finance-secondary-icon"><Receipt size={18} /></div><div><span>Expense Ratio</span><strong>{expenseRatio}%</strong></div></div>
          </div>

          <div className="finance-charts-grid">
            <section className="finance-panel finance-trend-panel">
              <div className="finance-panel-heading"><div><h2>Revenue vs Expenses</h2><p>Weekly financial performance</p></div><span className="finance-chart-period">Monthly</span></div>
              <div className="finance-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.trend} margin={{ top: 12, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#641b2b" stopOpacity={0.2} /><stop offset="95%" stopColor="#641b2b" stopOpacity={0} /></linearGradient>
                      <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d9a441" stopOpacity={0.2} /><stop offset="95%" stopColor="#d9a441" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#eee3d7" strokeDasharray="4 4" />
                    <XAxis dataKey="label" tick={{ fill: "#806d73", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(value) => `₹${formatCompact(value)}`} tick={{ fill: "#806d73", fontSize: 10 }} axisLine={false} tickLine={false} width={55} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#641b2b" strokeWidth={2.5} fill="url(#revenueGradient)" />
                    <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#d9a441" strokeWidth={2.5} fill="url(#expenseGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="finance-panel finance-breakdown-panel">
              <div className="finance-panel-heading"><div><h2>Expense Breakdown</h2><p>Spending by category</p></div></div>
              <div className="finance-chart finance-breakdown-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.breakdown} layout="vertical" margin={{ top: 5, right: 15, left: 5, bottom: 5 }}>
                    <CartesianGrid stroke="#eee3d7" strokeDasharray="4 4" horizontal={false} />
                    <XAxis type="number" tickFormatter={(value) => `₹${formatCompact(value)}`} tick={{ fill: "#806d73", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="category" width={105} tick={{ fill: "#806d73", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="amount" name="Expense" fill="#8d5262" radius={[0, 5, 5, 0]} barSize={17} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <section className="finance-panel finance-transactions-panel">
            <div className="finance-panel-heading finance-transactions-heading">
              <div><h2>Recent Transactions</h2><p>Latest income and expense records</p></div>
              <div className="finance-transaction-filters">
                {["All", "Income", "Expense"].map((filter) => (
                  <button type="button" key={filter} className={transactionFilter === filter ? "active" : ""} onClick={() => setTransactionFilter(filter)}>{filter}</button>
                ))}
              </div>
            </div>
            <div className="finance-transactions-table-wrap">
              <table className="finance-transactions-table">
                <thead><tr><th>Transaction</th><th>Date</th><th>Type</th><th>Payment Method</th><th>Status</th><th>Amount</th></tr></thead>
                <tbody>
                  {transactions.length ? transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td><div className="finance-transaction-name"><strong>{transaction.title}</strong><span>{transaction.customer}</span></div></td>
                      <td>{formatDate(transaction.date)}</td>
                      <td><span className={`finance-type ${transaction.type === "Income" ? "income" : "expense"}`}>{transaction.type}</span></td>
                      <td>{transaction.method}</td>
                      <td><span className={`finance-transaction-status ${(transaction.status || "pending").toLowerCase()}`}>{transaction.status}</span></td>
                      <td className={`finance-transaction-amount ${transaction.type === "Income" ? "income" : "expense"}`}>{transaction.type === "Income" ? "+" : "−"}{formatCurrency(transaction.amount)}</td>
                    </tr>
                  )) : <tr><td colSpan="6"><div className="finance-empty-state">No transactions available for this selection.</div></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="finance-transactions-footer">Showing {transactions.length} transactions · {data.invoiceCount} invoices · {data.expenseCount} expenses</div>
          </section>
        </>
      )}
    </div>
  );
}
