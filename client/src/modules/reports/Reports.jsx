
import { useMemo, useState } from "react";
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
import "./Reports.css";

const REVENUE_DATA = [
  { month: "Jun", revenue: 145000, expenses: 82000 },
  { month: "Jul", revenue: 158000, expenses: 89000 },
  { month: "Aug", revenue: 172000, expenses: 94000 },
  { month: "Sep", revenue: 165000, expenses: 91000 },
  { month: "Oct", revenue: 189000, expenses: 105000 },
  { month: "Nov", revenue: 215000, expenses: 112000 },
];

const SERVICE_DATA = [
  { name: "Haircut", bookings: 145, revenue: 43500 },
  { name: "Hair Styling", bookings: 92, revenue: 46000 },
  { name: "Hair Coloring", bookings: 58, revenue: 58000 },
  { name: "Facial", bookings: 74, revenue: 37000 },
  { name: "Hair Spa", bookings: 65, revenue: 32500 },
  { name: "Manicure", bookings: 42, revenue: 12600 },
];

const EMPLOYEE_DATA = [
  { name: "Priya Nair", appointments: 86, revenue: 64500 },
  { name: "Arjun Kumar", appointments: 72, revenue: 54000 },
  { name: "Sneha Rao", appointments: 68, revenue: 51000 },
  { name: "Rahul Menon", appointments: 54, revenue: 40500 },
  { name: "Anjali Das", appointments: 45, revenue: 33750 },
];

const CUSTOMER_DATA = [
  { name: "New Customers", value: 85 },
  { name: "Returning Customers", value: 165 },
];

const BRANCH_DATA = [
  { name: "Bangalore", revenue: 125000, appointments: 180 },
  { name: "Mangalore", revenue: 78000, appointments: 112 },
  { name: "Kasaragod", revenue: 42000, appointments: 68 },
];

const APPOINTMENT_DATA = [
  { name: "Mon", completed: 32, cancelled: 4, noShow: 2 },
  { name: "Tue", completed: 38, cancelled: 3, noShow: 1 },
  { name: "Wed", completed: 29, cancelled: 5, noShow: 2 },
  { name: "Thu", completed: 42, cancelled: 2, noShow: 1 },
  { name: "Fri", completed: 48, cancelled: 4, noShow: 3 },
  { name: "Sat", completed: 55, cancelled: 5, noShow: 2 },
  { name: "Sun", completed: 0, cancelled: 0, noShow: 0 },
];

const TRANSACTIONS = [
  {
    id: "TXN-1001",
    date: "2026-11-25",
    description: "Hair Styling",
    customer: "Ananya Sharma",
    type: "Revenue",
    amount: 1500,
  },
  {
    id: "TXN-1002",
    date: "2026-11-25",
    description: "Monthly Rent",
    customer: "Property Owner",
    type: "Expense",
    amount: 25000,
  },
  {
    id: "TXN-1003",
    date: "2026-11-24",
    description: "Hair Coloring",
    customer: "Meera Nair",
    type: "Revenue",
    amount: 2500,
  },
  {
    id: "TXN-1004",
    date: "2026-11-23",
    description: "Product Purchase",
    customer: "Beauty Supplies",
    type: "Expense",
    amount: 8500,
  },
  {
    id: "TXN-1005",
    date: "2026-11-22",
    description: "Facial Treatment",
    customer: "Aisha Khan",
    type: "Revenue",
    amount: 1800,
  },
];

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
  }).format(value);

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="reports-tooltip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <div key={item.dataKey}>
          <span>{item.name || item.dataKey}</span>
          <strong>
            {typeof item.value === "number" &&
            item.dataKey.toLowerCase().includes("revenue")
              ? currency(item.value)
              : item.value}
          </strong>
        </div>
      ))}
    </div>
  );
};

export default function Reports() {
  const [activeReport, setActiveReport] = useState("Overview");
  const [period, setPeriod] = useState("30");
  const [branch, setBranch] = useState("All Branches");
  const [transactionSearch, setTransactionSearch] = useState("");

  const stats = useMemo(() => {
    const branchRevenue =
      branch === "All Branches"
        ? 245000
        : branch === "Bangalore"
        ? 125000
        : branch === "Mangalore"
        ? 78000
        : 42000;

    const multiplier =
      period === "7" ? 0.25 :
      period === "30" ? 1 :
      period === "90" ? 2.8 :
      period === "180" ? 5.5 : 11;

    const revenue = Math.round(branchRevenue * multiplier);
    const expenses = Math.round(revenue * 0.46);
    const profit = revenue - expenses;

    return {
      revenue,
      expenses,
      profit,
      appointments: Math.round(360 * multiplier),
      customers: Math.round(250 * multiplier),
      averageBill: 1450,
    };
  }, [period, branch]);

  const filteredTransactions = useMemo(() => {
    const term = transactionSearch.trim().toLowerCase();

    return TRANSACTIONS.filter((item) => {
      const matchesSearch =
        !term ||
        item.id.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.customer.toLowerCase().includes(term);

      return matchesSearch;
    });
  }, [transactionSearch]);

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
    link.click();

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
            <span className="reports-panel-tag">6 Months</span>
          </div>

          <div className="reports-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#641b2b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#641b2b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eee3d7" strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fill: "#806d73", fontSize: 11 }} />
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
            <span><i className="legend-revenue" /> Revenue</span>
            <span><i className="legend-expenses" /> Expenses</span>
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
                  data={CUSTOMER_DATA}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {CUSTOMER_DATA.map((item, index) => (
                    <Cell key={item.name} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="reports-customer-total">
            <strong>250</strong>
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
            <BarChart data={SERVICE_DATA}>
              <CartesianGrid stroke="#eee3d7" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fill: "#806d73", fontSize: 10 }} />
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
          <p>Monthly revenue and expenses</p>
        </div>
      </div>

      <div className="reports-chart reports-large-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={REVENUE_DATA}>
            <CartesianGrid stroke="#eee3d7" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fill: "#806d73", fontSize: 11 }} />
            <YAxis tickFormatter={(value) => `${value / 1000}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="revenue" name="Revenue" fill="#641b2b" radius={[5, 5, 0, 0]} />
            <Bar dataKey="expenses" name="Expenses" fill="#d9a441" radius={[5, 5, 0, 0]} />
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
          <BarChart data={APPOINTMENT_DATA}>
            <CartesianGrid stroke="#eee3d7" strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fill: "#806d73", fontSize: 11 }} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="completed" name="Completed" stackId="a" fill="#23845a" />
            <Bar dataKey="cancelled" name="Cancelled" stackId="a" fill="#d9a441" />
            <Bar dataKey="noShow" name="No Show" stackId="a" fill="#d04b4b" />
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
          <p>Bookings and revenue by service</p>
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
            {SERVICE_DATA.map((item) => (
              <tr key={item.name}>
                <td><strong>{item.name}</strong></td>
                <td>{item.bookings}</td>
                <td>{currency(item.revenue)}</td>
                <td>{currency(item.revenue / item.bookings)}</td>
              </tr>
            ))}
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
          <p>Appointments and revenue generated</p>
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
            {EMPLOYEE_DATA.map((item) => (
              <tr key={item.name}>
                <td><strong>{item.name}</strong></td>
                <td>{item.appointments}</td>
                <td>{currency(item.revenue)}</td>
                <td>{currency(item.revenue / item.appointments)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderCustomers = () => (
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
                data={CUSTOMER_DATA}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={4}
              >
                {CUSTOMER_DATA.map((item, index) => (
                  <Cell key={item.name} fill={COLORS[index]} />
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
          <strong>250</strong>
        </div>
        <div>
          <span>New Customers</span>
          <strong>85</strong>
        </div>
        <div>
          <span>Returning Customers</span>
          <strong>165</strong>
        </div>
        <div>
          <span>Returning Customer Rate</span>
          <strong>66%</strong>
        </div>
      </div>
    </div>
  );

  const renderExpenses = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Expense Performance</h3>
          <p>Monthly business expenses</p>
        </div>
      </div>

      <div className="reports-chart reports-large-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={REVENUE_DATA}>
            <CartesianGrid stroke="#eee3d7" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fill: "#806d73", fontSize: 11 }} />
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
    </div>
  );

  const renderBranches = () => (
    <div className="reports-panel">
      <div className="reports-panel-header">
        <div>
          <h3>Branch Performance</h3>
          <p>Revenue and appointments by location</p>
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
            {BRANCH_DATA.map((item) => (
              <tr key={item.name}>
                <td><strong>{item.name}</strong></td>
                <td>{item.appointments}</td>
                <td>{currency(item.revenue)}</td>
              </tr>
            ))}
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

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Understand your salon performance and business trends.</p>
        </div>

        <button className="reports-export-btn" onClick={exportReport}>
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="reports-filters">
        <label>
          <CalendarDays size={16} />
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            {PERIODS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <Scissors size={16} />
          <select value={branch} onChange={(event) => setBranch(event.target.value)}>
            <option>All Branches</option>
            <option>Bangalore</option>
            <option>Mangalore</option>
            <option>Kasaragod</option>
          </select>
        </label>
      </div>

      <div className="reports-stats-grid">
        <div className="reports-stat-card">
          <div className="reports-stat-icon maroon">
            <IndianRupee size={21} />
          </div>
          <div>
            <span>Total Revenue</span>
            <h2>{currency(stats.revenue)}</h2>
            <small className="positive-change"><TrendingUp size={13} /> 12.5% vs previous period</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon gold">
            <Receipt size={21} />
          </div>
          <div>
            <span>Total Expenses</span>
            <h2>{currency(stats.expenses)}</h2>
            <small className="negative-change"><TrendingDown size={13} /> 4.2% vs previous period</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon green">
            <BarChart3 size={21} />
          </div>
          <div>
            <span>Estimated Profit</span>
            <h2>{currency(stats.profit)}</h2>
            <small>Revenue minus expenses</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon blue">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Appointments</span>
            <h2>{stats.appointments.toLocaleString("en-IN")}</h2>
            <small>Selected reporting period</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon purple">
            <Users size={21} />
          </div>
          <div>
            <span>Customers</span>
            <h2>{stats.customers.toLocaleString("en-IN")}</h2>
            <small>Selected reporting period</small>
          </div>
        </div>

        <div className="reports-stat-card">
          <div className="reports-stat-icon orange">
            <IndianRupee size={21} />
          </div>
          <div>
            <span>Average Bill</span>
            <h2>{currency(stats.averageBill)}</h2>
            <small>Average transaction value</small>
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
            <p>Latest sample revenue and expense entries</p>
          </div>

          <input
            type="text"
            placeholder="Search transactions..."
            value={transactionSearch}
            onChange={(event) => setTransactionSearch(event.target.value)}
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
                <tr key={item.id}>
                  <td><strong>{item.id}</strong></td>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.description}</td>
                  <td>{item.customer}</td>
                  <td>
                    <span className={`reports-transaction-type ${item.type.toLowerCase()}`}>
                      {item.type}
                    </span>
                  </td>
                  <td className={item.type === "Revenue" ? "reports-income" : "reports-expense"}>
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
    </div>
  );
}
