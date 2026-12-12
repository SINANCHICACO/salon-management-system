
import { useEffect, useMemo, useState } from "react";
import {
  Download,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  CalendarDays,
  Users,
  Scissors,
  Receipt,
  BarChart3,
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
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { getReports } from "../../services/reportService";
import "./Reports.css";

const COLORS = ["#641b2b", "#d9a441", "#4777bd", "#23845a", "#a18e95"];

const REPORT_TYPES = [
  "Overview",
  "Revenue",
  "Appointments",
  "Services",
  "Employees",
  "Customers",
  "Expenses",
  "Branches",
];

const PERIODS = [
  { label: "Last 7 Days", value: "7" },
  { label: "Last 30 Days", value: "30" },
  { label: "Last 90 Days", value: "90" },
  { label: "Last 6 Months", value: "180" },
  { label: "This Year", value: "year" },
];

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="reports-tooltip">
      <strong>{label}</strong>

      {payload.map((item) => (
        <div key={item.dataKey}>
          <span>{item.name || item.dataKey}</span>

          <strong>
            {item.dataKey.toLowerCase().includes("revenue") ||
            item.dataKey.toLowerCase().includes("expense") ||
            item.dataKey.toLowerCase().includes("amount")
              ? currency(item.value)
              : item.value}
          </strong>
        </div>
      ))}
    </div>
  );
};

const EMPTY_SUMMARY = {
  revenue: 0,
  expenses: 0,
  pendingExpenses: 0,
  profit: 0,
  appointments: 0,
  completedAppointments: 0,
  cancelledAppointments: 0,
  noShowAppointments: 0,
  customers: 0,
  averageBill: 0,
  invoiceCount: 0,
};

export default function Reports() {
  const [activeReport, setActiveReport] = useState("Overview");
  const [period, setPeriod] = useState("30");
  const [branch, setBranch] = useState("All Branches");
  const [transactionSearch, setTransactionSearch] = useState("");

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getReports({ period });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to load reports.");
      }

      setReportData(response);
    } catch (err) {
      console.error("Reports loading error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [period]);

  const stats = reportData?.summary || EMPTY_SUMMARY;

  const revenueData = reportData?.revenueTrend || [];
  const serviceData = reportData?.servicePerformance || [];
  const employeeData = reportData?.employeePerformance || [];
  const customerData = reportData?.customerOverview?.chart || [];
  const branchData = reportData?.branchPerformance || [];
  const appointmentData = reportData?.appointmentTrend || [];
  const expenseData = reportData?.expenseCategories || [];
  const transactions = reportData?.transactions || [];

  const availableBranches = useMemo(() => {
    return [
      ...new Set(branchData.map((item) => item.name).filter(Boolean)),
    ];
  }, [branchData]);

  const filteredBranches = useMemo(() => {
    if (branch === "All Branches") return branchData;

    return branchData.filter((item) => item.name === branch);
  }, [branch, branchData]);

  const filteredTransactions = useMemo(() => {
    const term = transactionSearch.trim().toLowerCase();

    return transactions.filter((item) => {
      return (
        !term ||
        String(item.id || "").toLowerCase().includes(term) ||
        String(item.description || "").toLowerCase().includes(term) ||
        String(item.customer || "").toLowerCase().includes(term) ||
        String(item.type || "").toLowerCase().includes(term)
      );
    });
  }, [transactions, transactionSearch]);

  const exportReport = () => {
    const headers = [
      "Transaction ID",
      "Date",
      "Description",
      "Customer / Supplier",
      "Type",
      "Amount",
    ];

    const rows = filteredTransactions.map((item) => [
      item.id,
      item.date,
      item.description,
      item.customer,
      item.type,
      item.amount,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `salon-report-${activeReport.toLowerCase()}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const renderOverview = () => (
    <>
      <div className="reports-chart-grid">
        <div className="reports-panel reports-revenue-panel">
          <div className="reports-panel-header">
            <div>
              <h3>Revenue & Expenses</h3>
              <p>Monthly financial performance</p>
            </div>

            <span className="reports-panel-tag">
              {revenueData.length} Months
            </span>
          </div>

          <div className="reports-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#641b2b"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="#641b2b"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#eee3d7"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="month"
                  tick={{ fill: "#806d73", fontSize: 11 }}
                />

                <YAxis
                  tick={{ fill: "#806d73", fontSize: 10 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                />

                <Tooltip content={<CustomTooltip />} />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#641b2b"
                  fill="url(#revenueGradient)"
                  strokeWidth={2.5}
                />

                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#d9a441"
                  fill="none"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="reports-chart-legend">
            <span>
              <i className="legend-revenue" /> Revenue
            </span>
            <span>
              <i className="legend-expenses" /> Expenses
            </span>
          </div>
        </div>

        <div className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <h3>Customer Overview</h3>
              <p>New vs returning customers</p>
            </div>
          </div>

          <div className="reports-donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={customerData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {customerData.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="reports-customer-total">
            <strong>{stats.customers.toLocaleString("en-IN")}</strong>
            <span>Total Customers</span>
          </div>
        </div>
      </div>

      <div className="reports-panel">
        <div className="reports-panel-header">
          <div>
            <h3>Top Performing Services</h3>
            <p>Revenue generated by each service</p>
          </div>
        </div>

        <div className="reports-chart reports-bar-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={serviceData}>
              <CartesianGrid
                stroke="#eee3d7"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="name"
                tick={{ fill: "#806d73", fontSize: 10 }}
              />

              <YAxis
                tick={{ fill: "#806d73", fontSize: 10 }}
                tickFormatter={(value) => `${value / 1000}k`}
              />

              <Tooltip content={<CustomTooltip />} />

              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#641b2b"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );

  const renderRevenue = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Revenue Performance</h3>
          <p>Monthly collected revenue and paid expenses</p>
        </div>
      </div>

      <div className="reports-chart reports-large-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={revenueData}>
            <CartesianGrid
              stroke="#eee3d7"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
              tick={{ fill: "#806d73", fontSize: 11 }}
            />

            <YAxis tickFormatter={(value) => `${value / 1000}k`} />

            <Tooltip content={<CustomTooltip />} />
            <Legend />

            <Bar
              dataKey="revenue"
              name="Revenue"
              fill="#641b2b"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#d9a441"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderAppointments = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Appointment Performance</h3>
          <p>Completed, cancelled and no-show appointments</p>
        </div>
      </div>

      <div className="reports-chart reports-large-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={appointmentData}>
            <CartesianGrid
              stroke="#eee3d7"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="name"
              tick={{ fill: "#806d73", fontSize: 11 }}
            />

            <YAxis />
            <Tooltip />
            <Legend />

            <Bar
              dataKey="completed"
              name="Completed"
              stackId="a"
              fill="#23845a"
            />

            <Bar
              dataKey="cancelled"
              name="Cancelled"
              stackId="a"
              fill="#d9a441"
            />

            <Bar
              dataKey="noShow"
              name="No Show"
              stackId="a"
              fill="#d04b4b"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderServices = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Service Performance</h3>
          <p>Bookings and billed revenue by service</p>
        </div>
      </div>

      <div className="reports-table-wrapper">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Bookings</th>
              <th>Revenue</th>
              <th>Average per Booking</th>
            </tr>
          </thead>

          <tbody>
            {serviceData.map((item) => (
              <tr key={item.name}>
                <td>
                  <strong>{item.name}</strong>
                </td>

                <td>{item.bookings}</td>
                <td>{currency(item.revenue)}</td>

                <td>
                  {currency(
                    item.bookings
                      ? item.revenue / item.bookings
                      : 0
                  )}
                </td>
              </tr>
            ))}

            {serviceData.length === 0 && (
              <tr>
                <td colSpan="4" className="reports-empty">
                  No service data found for this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderEmployees = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Employee Performance</h3>
          <p>
            Completed appointments and their recorded appointment values
          </p>
        </div>
      </div>

      <div className="reports-table-wrapper">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Appointments</th>
              <th>Revenue</th>
              <th>Average Revenue</th>
            </tr>
          </thead>

          <tbody>
            {employeeData.map((item) => (
              <tr key={item.name}>
                <td>
                  <strong>{item.name}</strong>
                </td>

                <td>{item.appointments}</td>
                <td>{currency(item.revenue)}</td>

                <td>
                  {currency(
                    item.appointments
                      ? item.revenue / item.appointments
                      : 0
                  )}
                </td>
              </tr>
            ))}

            {employeeData.length === 0 && (
              <tr>
                <td colSpan="4" className="reports-empty">
                  No employee performance data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCustomers = () => {
    const customerOverview = reportData?.customerOverview || {};

    return (
      <div className="reports-chart-grid">
        <div className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <h3>Customer Distribution</h3>
              <p>New and returning customers</p>
            </div>
          </div>

          <div className="reports-donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={customerData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {customerData.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="reports-panel reports-customer-summary">
          <h3>Customer Summary</h3>

          <div>
            <span>Total Customers</span>
            <strong>{customerOverview.totalCustomers || 0}</strong>
          </div>

          <div>
            <span>New Customers</span>
            <strong>{customerOverview.newCustomers || 0}</strong>
          </div>

          <div>
            <span>Returning Customers</span>
            <strong>{customerOverview.returningCustomers || 0}</strong>
          </div>

          <div>
            <span>Returning Customer Rate</span>
            <strong>{customerOverview.returningRate || 0}%</strong>
          </div>
        </div>
      </div>
    );
  };

  const renderExpenses = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Expense Performance</h3>
          <p>Monthly paid business expenses</p>
        </div>
      </div>

      <div className="reports-chart reports-large-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueData}>
            <CartesianGrid
              stroke="#eee3d7"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
              tick={{ fill: "#806d73", fontSize: 11 }}
            />

            <YAxis tickFormatter={(value) => `${value / 1000}k`} />

            <Tooltip content={<CustomTooltip />} />

            <Area
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="#d9a441"
              fill="#f7edcf"
              strokeWidth={2.5}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="reports-table-wrapper">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Paid Amount</th>
            </tr>
          </thead>

          <tbody>
            {expenseData.map((item) => (
              <tr key={item.name}>
                <td>
                  <strong>{item.name}</strong>
                </td>
                <td>{currency(item.amount)}</td>
              </tr>
            ))}

            {expenseData.length === 0 && (
              <tr>
                <td colSpan="2" className="reports-empty">
                  No paid expenses found for this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBranches = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Branch Performance</h3>
          <p>
            Completed appointment values and appointment counts by branch
          </p>
        </div>
      </div>

      <div className="reports-table-wrapper">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Branch</th>
              <th>Appointments</th>
              <th>Revenue</th>
            </tr>
          </thead>

          <tbody>
            {filteredBranches.map((item) => (
              <tr key={item.name}>
                <td>
                  <strong>{item.name}</strong>
                </td>

                <td>{item.appointments}</td>
                <td>{currency(item.revenue)}</td>
              </tr>
            ))}

            {filteredBranches.length === 0 && (
              <tr>
                <td colSpan="3" className="reports-empty">
                  No branch data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const reportContent = {
    Overview: renderOverview,
    Revenue: renderRevenue,
    Appointments: renderAppointments,
    Services: renderServices,
    Employees: renderEmployees,
    Customers: renderCustomers,
    Expenses: renderExpenses,
    Branches: renderBranches,
  };

  if (loading && !reportData) {
    return (
  <div className="reports-page">

    <div className="page-breadcrumb">
      <span>Analytics</span>
      <span className="breadcrumb-separator">/</span>
      <span className="current">Reports & Analytics</span>
    </div>

    <div className="reports-header">
          <div>
            <h1>Reports & Analytics</h1>
            <p>Loading your salon reports...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !reportData) {
    return (
  <div className="reports-page">

    <div className="page-breadcrumb">
      <span>Analytics</span>
      <span className="breadcrumb-separator">/</span>
      <span className="current">Reports & Analytics</span>
    </div>

    <div className="reports-header">
          <div>
            <h1>Reports & Analytics</h1>
            <p>Unable to load your reports.</p>
          </div>

          <button
            className="reports-export-btn"
            onClick={loadReports}
          >
            Retry
          </button>
        </div>

        <div className="reports-panel">
          <p>{error}</p>
        </div>
      </div>
    );
  }

 return (
  <div className="reports-page">

    <div className="page-breadcrumb">
      <span>Analytics</span>
      <span className="breadcrumb-separator">/</span>
      <span className="current">Reports & Analytics</span>
    </div>

    <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>
            Understand your salon performance and business trends.
          </p>
        </div>

        <button
          className="reports-export-btn"
          onClick={exportReport}
          disabled={loading}
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="reports-filters">
        <label>
          <CalendarDays size={16} />

          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            {PERIODS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <Scissors size={16} />

          <select
            value={branch}
            onChange={(event) => setBranch(event.target.value)}
          >
            <option value="All Branches">All Branches</option>

            {availableBranches.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div className="reports-panel">
          <p>{error}</p>
        </div>
      )}

      <div className="reports-stats-grid">
        <div className="reports-stat-card">
          <div className="reports-stat-icon maroon">
            <IndianRupee size={21} />
          </div>

          <div>
            <span>Total Revenue</span>
            <h2>{currency(stats.revenue)}</h2>
            <small>Collected invoice payments</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon gold">
            <Receipt size={21} />
          </div>

          <div>
            <span>Total Expenses</span>
            <h2>{currency(stats.expenses)}</h2>
            <small>Paid expenses</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon green">
            <BarChart3 size={21} />
          </div>

          <div>
            <span>Estimated Profit</span>
            <h2>{currency(stats.profit)}</h2>
            <small>Collected revenue minus paid expenses</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon blue">
            <CalendarDays size={21} />
          </div>

          <div>
            <span>Appointments</span>
            <h2>
              {Number(stats.appointments || 0).toLocaleString("en-IN")}
            </h2>
            <small>Selected reporting period</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon purple">
            <Users size={21} />
          </div>

          <div>
            <span>Customers</span>
            <h2>
              {Number(stats.customers || 0).toLocaleString("en-IN")}
            </h2>
            <small>Total salon customers</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon orange">
            <IndianRupee size={21} />
          </div>

          <div>
            <span>Average Bill</span>
            <h2>{currency(stats.averageBill)}</h2>
            <small>Average per invoice with payment</small>
          </div>
        </div>
      </div>

      <div className="reports-tabs">
        {REPORT_TYPES.map((type) => (
          <button
            key={type}
            className={activeReport === type ? "active" : ""}
            onClick={() => setActiveReport(type)}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="reports-content">
        {reportContent[activeReport]()}
      </div>

      <div className="reports-panel reports-transactions-panel">
        <div className="reports-panel-header reports-transaction-header">
          <div>
            <h3>Recent Transactions</h3>
            <p>Latest recorded invoice payments and paid expenses</p>
          </div>

          <input
            type="text"
            placeholder="Search transactions..."
            value={transactionSearch}
            onChange={(event) =>
              setTransactionSearch(event.target.value)
            }
          />
        </div>

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Customer / Supplier</th>
                <th>Type</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((item) => (
                <tr key={`${item.type}-${item.id}`}>
                  <td>
                    <strong>{item.id}</strong>
                  </td>

                  <td>{formatDate(item.date)}</td>
                  <td>{item.description}</td>
                  <td>{item.customer}</td>

                  <td>
                    <span
                      className={`reports-transaction-type ${item.type.toLowerCase()}`}
                    >
                      {item.type}
                    </span>
                  </td>

                  <td
                    className={
                      item.type === "Revenue"
                        ? "reports-income"
                        : "reports-expense"
                    }
                  >
                    {item.type === "Expense" ? "−" : "+"}
                    {currency(item.amount)}
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="6" className="reports-empty">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {loading && (
        <p style={{ textAlign: "center", marginTop: 12 }}>
          Updating reports...
        </p>
      )}
    </div>
  );
}
