
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Wallet,
  TrendingUp,
  Clock3,
  X,
  Download,
  CheckCircle2,
  CalendarDays,
  Pencil,
} from "lucide-react";

import api from "../../services/api";

import {
  getPayrolls,
  createPayroll,
  updatePayroll,
  markPayrollPaid,
} from "../../services/employeePayrollService";

import "./EmployeePayroll.css";

// Current month in YYYY-MM format
const currentMonth = () => {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
};

// Currency formatting
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

// Month formatting
const formatMonth = (value) => {
  if (!value) return "";

  const [year, month] = value.split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

// Calculate salary values
const calculatePayroll = (employee, record) => {
  const commission =
    (Number(record.serviceRevenue || 0) *
      Number(record.commissionRate || 0)) /
    100;

  const gross =
    Number(record.basicSalary ?? employee.salary ?? 0) +
    commission +
    Number(record.bonus || 0);

  const net = Math.max(
    0,
    gross - Number(record.deductions || 0)
  );

  return {
    commission,
    gross,
    net,
  };
};

export default function EmployeePayroll() {
  const [month, setMonth] = useState(currentMonth());

  const [employees, setEmployees] = useState([]);
  const [payroll, setPayroll] = useState([]);

  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const [editingEmployee, setEditingEmployee] = useState(null);

  const [form, setForm] = useState({
    serviceRevenue: "",
    bonus: "",
    deductions: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load employees and payroll for selected month
  const loadPayrollData = async () => {
    try {
      setLoading(true);
      setError("");

      const [employeeResponse, payrollResponse] =
        await Promise.all([
          api.get("/employees"),
          getPayrolls(month),
        ]);

      const employeeData =
        employeeResponse.data?.employees ||
        employeeResponse.data?.data ||
        employeeResponse.data;

      const payrollData =
        payrollResponse?.payrolls || [];

      if (!Array.isArray(employeeData)) {
        throw new Error("Invalid employee response from server");
      }

      if (!Array.isArray(payrollData)) {
        throw new Error("Invalid payroll response from server");
      }

      setEmployees(
        employeeData.filter(
          (employee) => employee.status === "Active"
        )
      );

      setPayroll(payrollData);
    } catch (err) {
      console.error("Payroll loading error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load payroll information."
      );

      setEmployees([]);
      setPayroll([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayrollData();
  }, [month]);

  // Merge employees with their monthly payroll records
  const rows = useMemo(() => {
    return employees.map((employee) => {
      const employeeId = employee._id;

      const record = payroll.find(
        (item) =>
          String(item.employeeId?._id || item.employeeId) ===
          String(employeeId)
      );

      const payrollRecord = {
        _id: record?._id || null,
        employeeId,
        name: employee.name,
        role: employee.role || employee.department || "",
        salary: Number(
          record?.basicSalary ?? employee.salary ?? 0
        ),
        basicSalary: Number(
          record?.basicSalary ?? employee.salary ?? 0
        ),
        commissionRate: Number(
          record?.commissionRate ??
            employee.commissionRate ??
            0
        ),
        serviceRevenue: Number(record?.serviceRevenue || 0),
        bonus: Number(record?.bonus || 0),
        deductions: Number(record?.deductions || 0),
        paid: record?.paymentStatus === "Paid",
        paymentStatus: record?.paymentStatus || "Pending",
      };

      return {
        ...payrollRecord,
        ...calculatePayroll(employee, payrollRecord),
      };
    });
  }, [employees, payroll]);

  // Search and payment filtering
  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        row.name.toLowerCase().includes(search.toLowerCase()) ||
        row.role.toLowerCase().includes(search.toLowerCase());

      const matchesPayment =
        paymentFilter === "All" ||
        (paymentFilter === "Paid" && row.paid) ||
        (paymentFilter === "Pending" && !row.paid);

      return matchesSearch && matchesPayment;
    });
  }, [rows, search, paymentFilter]);

  // Payroll summary
  const summary = useMemo(() => {
    return {
      total: rows.reduce((sum, row) => sum + row.net, 0),

      paid: rows
        .filter((row) => row.paid)
        .reduce((sum, row) => sum + row.net, 0),

      pending: rows
        .filter((row) => !row.paid)
        .reduce((sum, row) => sum + row.net, 0),

      commission: rows.reduce(
        (sum, row) => sum + row.commission,
        0
      ),
    };
  }, [rows]);

  // Open payroll edit modal
  const openEdit = (employee) => {
    if (employee.paid) {
      window.alert(
        "Paid payroll records cannot be edited."
      );
      return;
    }

    setEditingEmployee(employee);

    setForm({
      serviceRevenue: String(employee.serviceRevenue),
      bonus: String(employee.bonus),
      deductions: String(employee.deductions),
    });
  };

  // Save payroll
  const savePayroll = async (event) => {
    event.preventDefault();

    if (!editingEmployee) return;

    const serviceRevenue = Number(form.serviceRevenue);
    const bonus = Number(form.bonus);
    const deductions = Number(form.deductions);

    if (
      ![serviceRevenue, bonus, deductions].every(
        Number.isFinite
      ) ||
      serviceRevenue < 0 ||
      bonus < 0 ||
      deductions < 0
    ) {
      window.alert(
        "Please enter valid non-negative amounts."
      );
      return;
    }

    const payrollData = {
      employeeId: editingEmployee.employeeId,
      month,
      basicSalary: editingEmployee.basicSalary,
      commissionRate: editingEmployee.commissionRate,
      serviceRevenue,
      bonus,
      deductions,
    };

    try {
      setSaving(true);

      if (editingEmployee._id) {
        await updatePayroll(
          editingEmployee._id,
          {
            basicSalary: payrollData.basicSalary,
            commissionRate: payrollData.commissionRate,
            serviceRevenue,
            bonus,
            deductions,
          }
        );
      } else {
        await createPayroll(payrollData);
      }

      setEditingEmployee(null);

      await loadPayrollData();
    } catch (err) {
      console.error("Save payroll error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to save payroll."
      );
    } finally {
      setSaving(false);
    }
  };

  // Mark employee payroll as paid
  const togglePaid = async (employee) => {
    if (employee.paid) {
      window.alert(
        "This payroll is already paid. Payment status cannot be undone here."
      );
      return;
    }

    const confirmed = window.confirm(
      `Mark ${employee.name}'s salary of ${formatCurrency(
        employee.net
      )} as paid for ${formatMonth(month)}?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      let payrollId = employee._id;

      // Create a payroll record first if one does not exist
      if (!payrollId) {
        const response = await createPayroll({
          employeeId: employee.employeeId,
          month,
          basicSalary: employee.basicSalary,
          commissionRate: employee.commissionRate,
          serviceRevenue: employee.serviceRevenue,
          bonus: employee.bonus,
          deductions: employee.deductions,
        });

        payrollId = response.payroll?._id;
      }

      if (!payrollId) {
        throw new Error(
          "Could not identify the payroll record."
        );
      }

      await markPayrollPaid(payrollId);

      await loadPayrollData();
    } catch (err) {
      console.error("Mark paid error:", err);

      window.alert(
        err.response?.data?.message ||
          err.message ||
          "Unable to update payment status."
      );
    } finally {
      setSaving(false);
    }
  };

  // Export filtered payroll as CSV
  const exportCsv = () => {
    const headers = [
      "Employee",
      "Role",
      "Basic Salary",
      "Service Revenue",
      "Commission Rate",
      "Commission",
      "Bonus",
      "Deductions",
      "Net Salary",
      "Payment Status",
    ];

    const csvRows = filteredRows.map((row) => [
      row.name,
      row.role,
      row.basicSalary,
      row.serviceRevenue,
      row.commissionRate,
      row.commission,
      row.bonus,
      row.deductions,
      row.net,
      row.paid ? "Paid" : "Pending",
    ]);

    const escapeCell = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = [headers, ...csvRows]
      .map((line) =>
        line.map(escapeCell).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `salon-payroll-${month}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="payroll-page">
      {/* PAGE HEADER — MATCHES EMPLOYEE SCHEDULE */}
      <div className="payroll-heading">
        <div className="payroll-heading-content">
          <div className="page-breadcrumb">
            Employees <span>/</span> Salary & Commission
          </div>

         

          <h1>Salary & Commission</h1>

          <p>
            Calculate employee earnings and manage monthly salary
            payments.
          </p>
        </div>

        <button
          className="payroll-export-btn"
          onClick={exportCsv}
          disabled={loading || filteredRows.length === 0}
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="payroll-error">
          <span>{error}</span>

          <button
            type="button"
            onClick={loadPayrollData}
          >
            Retry
          </button>
        </div>
      )}

      {/* PAYROLL MONTH */}
      <div className="payroll-month-toolbar">
        <div>
          <CalendarDays size={18} />
          <strong>Payroll Period</strong>
        </div>

        <input
          type="month"
          value={month}
          onChange={(event) =>
            setMonth(event.target.value)
          }
        />
      </div>

      {/* PAYROLL STATISTICS */}
      <div className="payroll-stats">
        <div className="payroll-stat-card">
          <div className="payroll-stat-icon total">
            <Wallet size={20} />
          </div>

          <div>
            <span>Total Net Payroll</span>
            <strong>
              {formatCurrency(summary.total)}
            </strong>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon paid">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Paid Amount</span>
            <strong>
              {formatCurrency(summary.paid)}
            </strong>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon pending">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Pending Amount</span>
            <strong>
              {formatCurrency(summary.pending)}
            </strong>
          </div>
        </div>

        <div className="payroll-stat-card">
          <div className="payroll-stat-icon commission">
            <TrendingUp size={20} />
          </div>

          <div>
            <span>Total Commission</span>
            <strong>
              {formatCurrency(summary.commission)}
            </strong>
          </div>
        </div>
      </div>

      {/* EMPLOYEE PAYROLL */}
      <section className="payroll-panel">
        <div className="payroll-panel-heading">
          <div>
            <h2>Employee Payroll</h2>

            <p>
              Salary breakdown for {formatMonth(month)}.
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="payroll-filters">
          <div className="payroll-search">
            <Search size={17} />

            <input
              placeholder="Search employees..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(event) =>
              setPaymentFilter(event.target.value)
            }
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        {/* PAYROLL TABLE */}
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
              {loading ? (
                <tr>
                  <td
                    colSpan="9"
                    className="payroll-empty"
                  >
                    Loading payroll...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredRows.map((row) => (
                    <tr key={row.employeeId}>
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

                      <td>
                        {formatCurrency(row.basicSalary)}
                      </td>

                      <td>
                        {formatCurrency(row.serviceRevenue)}
                      </td>

                      <td>
                        {formatCurrency(row.commission)}
                      </td>

                      <td>
                        {formatCurrency(row.bonus)}
                      </td>

                      <td>
                        {formatCurrency(row.deductions)}
                      </td>

                      <td className="payroll-net">
                        {formatCurrency(row.net)}
                      </td>

                      <td>
                        <span
                          className={`payroll-payment ${
                            row.paid ? "paid" : "pending"
                          }`}
                        >
                          {row.paid ? "Paid" : "Pending"}
                        </span>
                      </td>

                      <td>
                        <div className="payroll-actions">
                          <button
                            title="Edit payroll"
                            disabled={saving || row.paid}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            className={
                              row.paid
                                ? "is-paid"
                                : "mark-paid"
                            }
                            disabled={saving || row.paid}
                            onClick={() => togglePaid(row)}
                          >
                            {row.paid ? "Paid" : "Mark Paid"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredRows.length === 0 && (
                    <tr>
                      <td
                        colSpan="9"
                        className="payroll-empty"
                      >
                        {employees.length === 0
                          ? "No active employees found."
                          : "No payroll records found."}
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="payroll-table-footer">
          <div>
            Showing <strong>{filteredRows.length}</strong>{" "}
            employees
          </div>

          <span>
            All amounts are in Indian Rupees (₹).
          </span>
        </div>
      </section>

      {/* EDIT PAYROLL MODAL */}
      {editingEmployee && (
        <div
          className="payroll-modal-overlay"
          onMouseDown={() => {
            if (!saving) setEditingEmployee(null);
          }}
        >
          <div
            className="payroll-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="payroll-modal-heading">
              <div>
                <span>PAYROLL ADJUSTMENT</span>

                <h2>{editingEmployee.name}</h2>

                <p>
                  {editingEmployee.role} ·{" "}
                  {formatMonth(month)}
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingEmployee(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="payroll-basic-info">
              <span>Monthly Basic Salary</span>

              <strong>
                {formatCurrency(
                  editingEmployee.basicSalary
                )}
              </strong>

              <span>
                Commission Rate:{" "}
                {editingEmployee.commissionRate}% of service
                revenue
              </span>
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
                    setForm({
                      ...form,
                      serviceRevenue: event.target.value,
                    })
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
                    setForm({
                      ...form,
                      bonus: event.target.value,
                    })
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
                    setForm({
                      ...form,
                      deductions: event.target.value,
                    })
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
                      editingEmployee.basicSalary +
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
                  disabled={saving}
                  onClick={() => setEditingEmployee(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="payroll-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Payroll"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
