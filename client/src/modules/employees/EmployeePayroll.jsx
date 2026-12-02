
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Wallet,
  IndianRupee,
  TrendingUp,
  Clock3,
  X,
  Download,
  CheckCircle2,
  CalendarDays,
  Pencil,
} from "lucide-react";
import "./EmployeePayroll.css";

const EMPLOYEES = [
  { id: 1, name: "Priya Nair", role: "Senior Stylist", salary: 25000, commissionRate: 10 },
  { id: 2, name: "Arjun Kumar", role: "Hair Stylist", salary: 20000, commissionRate: 8 },
  { id: 3, name: "Sneha Rao", role: "Beauty Therapist", salary: 23000, commissionRate: 10 },
  { id: 4, name: "Rahul Menon", role: "Receptionist", salary: 18000, commissionRate: 0 },
  { id: 5, name: "Anjali Das", role: "Nail Technician", salary: 16000, commissionRate: 8 },
];

const INITIAL_PAYROLL = [
  { employeeId: 1, serviceRevenue: 42000, bonus: 1500, deductions: 500, paid: false },
  { employeeId: 2, serviceRevenue: 28000, bonus: 0, deductions: 300, paid: true },
  { employeeId: 3, serviceRevenue: 35000, bonus: 1000, deductions: 0, paid: false },
  { employeeId: 4, serviceRevenue: 0, bonus: 500, deductions: 0, paid: true },
  { employeeId: 5, serviceRevenue: 18000, bonus: 0, deductions: 200, paid: false },
];

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatMonth = (value) => {
  if (!value) return "";
  const [year, month] = value.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const calculatePayroll = (employee, record) => {
  const commission = (record.serviceRevenue * employee.commissionRate) / 100;
  const gross = employee.salary + commission + record.bonus;
  const net = Math.max(0, gross - record.deductions);

  return { commission, gross, net };
};

export default function EmployeePayroll() {
  const [month, setMonth] = useState(currentMonth());
  const [payroll, setPayroll] = useState(INITIAL_PAYROLL);
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState({
    serviceRevenue: "",
    bonus: "",
    deductions: "",
  });

  const rows = useMemo(() => {
    return EMPLOYEES.map((employee) => {
      const record = payroll.find((item) => item.employeeId === employee.id) || {
        serviceRevenue: 0,
        bonus: 0,
        deductions: 0,
        paid: false,
      };

      return {
        ...employee,
        ...record,
        ...calculatePayroll(employee, record),
      };
    });
  }, [payroll]);

  const filteredRows = rows.filter((row) => {
    const matchesSearch =
      row.name.toLowerCase().includes(search.toLowerCase()) ||
      row.role.toLowerCase().includes(search.toLowerCase());

    const matchesPayment =
      paymentFilter === "All" ||
      (paymentFilter === "Paid" && row.paid) ||
      (paymentFilter === "Pending" && !row.paid);

    return matchesSearch && matchesPayment;
  });

  const summary = useMemo(() => {
    return {
      total: rows.reduce((sum, row) => sum + row.net, 0),
      paid: rows.filter((row) => row.paid).reduce((sum, row) => sum + row.net, 0),
      pending: rows.filter((row) => !row.paid).reduce((sum, row) => sum + row.net, 0),
      commission: rows.reduce((sum, row) => sum + row.commission, 0),
    };
  }, [rows]);

  const openEdit = (employee) => {
    setEditingEmployee(employee);
    setForm({
      serviceRevenue: String(employee.serviceRevenue),
      bonus: String(employee.bonus),
      deductions: String(employee.deductions),
    });
  };

  const savePayroll = (event) => {
    event.preventDefault();

    const serviceRevenue = Number(form.serviceRevenue);
    const bonus = Number(form.bonus);
    const deductions = Number(form.deductions);

    if (
      ![serviceRevenue, bonus, deductions].every(Number.isFinite) ||
      serviceRevenue < 0 ||
      bonus < 0 ||
      deductions < 0
    ) {
      window.alert("Please enter valid non-negative amounts.");
      return;
    }

    setPayroll((previous) => {
      const exists = previous.some(
        (item) => item.employeeId === editingEmployee.id
      );

      if (exists) {
        return previous.map((item) =>
          item.employeeId === editingEmployee.id
            ? { ...item, serviceRevenue, bonus, deductions }
            : item
        );
      }

      return [
        ...previous,
        {
          employeeId: editingEmployee.id,
          serviceRevenue,
          bonus,
          deductions,
          paid: false,
        },
      ];
    });

    setEditingEmployee(null);
  };

  const togglePaid = (employeeId) => {
    setPayroll((previous) => {
      const exists = previous.some((item) => item.employeeId === employeeId);

      if (!exists) {
        return [
          ...previous,
          {
            employeeId,
            serviceRevenue: 0,
            bonus: 0,
            deductions: 0,
            paid: true,
          },
        ];
      }

      return previous.map((item) =>
        item.employeeId === employeeId ? { ...item, paid: !item.paid } : item
      );
    });
  };

  const exportCsv = () => {
    const headers = [
      "Employee",
      "Role",
      "Basic Salary",
      "Service Revenue",
      "Commission",
      "Bonus",
      "Deductions",
      "Net Salary",
      "Payment Status",
    ];

    const csvRows = filteredRows.map((row) => [
      row.name,
      row.role,
      row.salary,
      row.serviceRevenue,
      row.commission,
      row.bonus,
      row.deductions,
      row.net,
      row.paid ? "Paid" : "Pending",
    ]);

    const escapeCell = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = [headers, ...csvRows]
      .map((line) => line.map(escapeCell).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `salon-payroll-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="payroll-page">
      <div className="payroll-heading">
        <div>
          <span className="payroll-eyebrow">TEAM MANAGEMENT</span>
          <h1>Salary & Commission</h1>
          <p>Calculate employee earnings and manage monthly salary payments.</p>
        </div>

        <button className="payroll-export-btn" onClick={exportCsv}>
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="payroll-month-toolbar">
        <div>
          <CalendarDays size={18} />
          <strong>Payroll Period</strong>
        </div>
        <input
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
        />
      </div>

      <div className="payroll-stats">
        <div className="payroll-stat-card">
          <div className="payroll-stat-icon total">
            <Wallet size={20} />
          </div>
          <div>
            <span>Total Net Payroll</span>
            <strong>{formatCurrency(summary.total)}</strong>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon paid">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Paid Amount</span>
            <strong>{formatCurrency(summary.paid)}</strong>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon pending">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Pending Amount</span>
            <strong>{formatCurrency(summary.pending)}</strong>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon commission">
            <TrendingUp size={20} />
          </div>
          <div>
            <span>Total Commission</span>
            <strong>{formatCurrency(summary.commission)}</strong>
          </div>
        </div>
      </div>

      <section className="payroll-panel">
        <div className="payroll-panel-heading">
          <div>
            <h2>Employee Payroll</h2>
            <p>Salary breakdown for {formatMonth(month)}.</p>
          </div>
        </div>

        <div className="payroll-filters">
          <div className="payroll-search">
            <Search size={17} />
            <input
              placeholder="Search employees..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="payroll-table-wrap">
          <table className="payroll-table">
            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>BASIC SALARY</th>
                <th>SERVICE REVENUE</th>
                <th>COMMISSION</th>
                <th>BONUS</th>
                <th>DEDUCTIONS</th>
                <th>NET SALARY</th>
                <th>PAYMENT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="payroll-employee">
                      <div className="payroll-avatar">
                        {row.name
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <strong>{row.name}</strong>
                        <span>{row.role}</span>
                      </div>
                    </div>
                  </td>
                  <td>{formatCurrency(row.salary)}</td>
                  <td>{formatCurrency(row.serviceRevenue)}</td>
                  <td>{formatCurrency(row.commission)}</td>
                  <td>{formatCurrency(row.bonus)}</td>
                  <td>{formatCurrency(row.deductions)}</td>
                  <td className="payroll-net">{formatCurrency(row.net)}</td>
                  <td>
                    <span className={`payroll-payment ${row.paid ? "paid" : "pending"}`}>
                      {row.paid ? "Paid" : "Pending"}
                    </span>
                  </td>
                  <td>
                    <div className="payroll-actions">
                      <button
                        title="Edit payroll"
                        onClick={() => openEdit(row)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className={row.paid ? "is-paid" : "mark-paid"}
                        onClick={() => togglePaid(row.id)}
                      >
                        {row.paid ? "Undo" : "Mark Paid"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan="9" className="payroll-empty">
                    No payroll records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="payroll-table-footer">
          Showing <strong>{filteredRows.length}</strong> employees
          <span>All amounts are in Indian Rupees (₹).</span>
        </div>
      </section>

      {editingEmployee && (
        <div
          className="payroll-modal-overlay"
          onMouseDown={() => setEditingEmployee(null)}
        >
          <div
            className="payroll-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="payroll-modal-heading">
              <div>
                <span>PAYROLL ADJUSTMENT</span>
                <h2>{editingEmployee.name}</h2>
                <p>{editingEmployee.role} · {formatMonth(month)}</p>
              </div>
              <button onClick={() => setEditingEmployee(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="payroll-basic-info">
              <span>Monthly Basic Salary</span>
              <strong>{formatCurrency(editingEmployee.salary)}</strong>
              <span>Commission Rate: {editingEmployee.commissionRate}% of service revenue</span>
            </div>

            <form onSubmit={savePayroll}>
              <label>
                Service Revenue (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.serviceRevenue}
                  onChange={(event) =>
                    setForm({ ...form, serviceRevenue: event.target.value })
                  }
                  required
                />
              </label>

              <label>
                Bonus (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.bonus}
                  onChange={(event) =>
                    setForm({ ...form, bonus: event.target.value })
                  }
                  required
                />
              </label>

              <label>
                Deductions (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.deductions}
                  onChange={(event) =>
                    setForm({ ...form, deductions: event.target.value })
                  }
                  required
                />
              </label>

              <div className="payroll-preview">
                <span>Estimated Net Salary</span>
                <strong>
                  {formatCurrency(
                    Math.max(
                      0,
                      editingEmployee.salary +
                        (Number(form.serviceRevenue || 0) *
                          editingEmployee.commissionRate) /
                          100 +
                        Number(form.bonus || 0) -
                        Number(form.deductions || 0)
                    )
                  )}
                </strong>
              </div>

              <div className="payroll-modal-actions">
                <button
                  type="button"
                  className="payroll-cancel-btn"
                  onClick={() => setEditingEmployee(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="payroll-save-btn">
                  Save Payroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
