import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Receipt,
  Clock,
  Repeat,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  CalendarDays,
  Filter,
} from "lucide-react";
import {
  getExpenses,
  createExpense as createExpenseApi,
  updateExpense as updateExpenseApi,
  deleteExpense as deleteExpenseApi,
} from "../../services/expenseService";
import "./Expenses.css";

const CATEGORIES = [
  "Rent",
  "Utilities",
  "Salaries",
  "Products & Supplies",
  "Maintenance",
  "Marketing",
  "Travel",
  "Software & Subscriptions",
  "Other",
];

const PAYMENT_METHODS = ["Cash", "UPI", "Bank Transfer", "Card", "Other"];

const today = new Date().toLocaleDateString("en-CA");
const currentMonth = today.slice(0, 7);

const EMPTY_FORM = {
  title: "",
  category: "Other",
  vendor: "",
  amount: "",
  date: today,
  paymentMethod: "UPI",
  status: "Paid",
  recurring: false,
  frequency: "Monthly",
  notes: "",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatDate(value) {
  const date = toDateInput(value);
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function downloadCSV(expenses) {
  const headers = [
    "Title",
    "Category",
    "Vendor",
    "Amount",
    "Date",
    "Payment Method",
    "Status",
    "Recurring",
    "Frequency",
    "Notes",
  ];

  const rows = expenses.map((expense) => [
    expense.title,
    expense.category,
    expense.vendor,
    expense.amount,
    toDateInput(expense.date),
    expense.paymentMethod,
    expense.status,
    expense.recurring ? "Yes" : "No",
    expense.recurring ? expense.frequency : "",
    expense.notes,
  ]);

  const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `salon-expenses-${today}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState(currentMonth);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [recurringOnly, setRecurringOnly] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setPageError("");
    try {
      const response = await getExpenses();
      setExpenses(Array.isArray(response?.expenses) ? response.expenses : []);
    } catch (error) {
      setPageError(getErrorMessage(error, "Unable to load expenses."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((expense) => {
        const expenseDate = toDateInput(expense.date);
        const matchesSearch = [expense.title, expense.vendor, expense.category]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase());
        const matchesMonth = !monthFilter || expenseDate.startsWith(monthFilter);
        const matchesCategory =
          categoryFilter === "All" || expense.category === categoryFilter;
        const matchesStatus =
          statusFilter === "All" || expense.status === statusFilter;
        const matchesRecurring = !recurringOnly || expense.recurring;
        return (
          matchesSearch &&
          matchesMonth &&
          matchesCategory &&
          matchesStatus &&
          matchesRecurring
        );
      })
      .sort((a, b) => toDateInput(b.date).localeCompare(toDateInput(a.date)));
  }, [expenses, search, monthFilter, categoryFilter, statusFilter, recurringOnly]);

  const summary = useMemo(() => {
    const monthExpenses = expenses.filter((expense) =>
      toDateInput(expense.date).startsWith(currentMonth)
    );
    const total = monthExpenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0),
      0
    );
    const paid = monthExpenses
      .filter((expense) => expense.status === "Paid")
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const pending = monthExpenses
      .filter((expense) => expense.status === "Pending")
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const recurring = monthExpenses.filter((expense) => expense.recurring).length;
    return { total, paid, pending, recurring, count: monthExpenses.length };
  }, [expenses]);

  const openAddModal = () => {
    setEditingExpense(null);
    setForm({ ...EMPTY_FORM, date: today });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setForm({
      ...EMPTY_FORM,
      ...expense,
      date: toDateInput(expense.date),
      amount: String(expense.amount),
      recurring: Boolean(expense.recurring),
      frequency: expense.frequency || "Monthly",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingExpense(null);
    setFormError("");
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError("");

    const amount = Number(form.amount);
    if (!form.title.trim()) {
      setFormError("Please enter an expense title.");
      return;
    }
    if (!form.date) {
      setFormError("Please select an expense date.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Please enter a valid amount greater than zero.");
      return;
    }
    if (form.recurring && !form.frequency) {
      setFormError("Please select a recurring frequency.");
      return;
    }

    const expenseData = {
      title: form.title.trim(),
      category: form.category,
      vendor: form.vendor.trim(),
      amount,
      date: form.date,
      paymentMethod: form.paymentMethod,
      status: form.status,
      recurring: Boolean(form.recurring),
      frequency: form.recurring ? form.frequency : "",
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (editingExpense) {
        await updateExpenseApi(editingExpense._id, expenseData);
      } else {
        await createExpenseApi(expenseData);
      }
      setShowModal(false);
      setEditingExpense(null);
      await loadExpenses();
    } catch (error) {
      setFormError(
        getErrorMessage(error, "Unable to save expense. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePaymentStatus = async (expense) => {
    const nextStatus = expense.status === "Paid" ? "Pending" : "Paid";
    try {
      setPageError("");
      await updateExpenseApi(expense._id, { status: nextStatus });
      await loadExpenses();
    } catch (error) {
      setPageError(getErrorMessage(error, "Unable to update payment status."));
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    const confirmed = window.confirm("Are you sure you want to delete this expense?");
    if (!confirmed) return;

    try {
      setPageError("");
      await deleteExpenseApi(expenseId);
      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== expenseId)
      );
    } catch (error) {
      setPageError(getErrorMessage(error, "Unable to delete expense."));
    }
  };

  const resetFilters = () => {
    setSearch("");
    setMonthFilter(currentMonth);
    setCategoryFilter("All");
    setStatusFilter("All");
    setRecurringOnly(false);
  };

  return (
    <div className="expenses-page">
  <div className="expenses-breadcrumb">
    <span>Business Management</span>
    <span className="breadcrumb-separator">/</span>
    <span className="current">Expenses</span>
  </div>

  <div className="expenses-page-header">
    <div className="expenses-title-group">
      <h1>Expenses</h1>
      <p>Track salon spending, payments and recurring expenses.</p>
    </div>

    {/* Keep your existing Export CSV and Add Expense buttons here */}
        <div className="expenses-header-actions">
          <button
            className="expenses-export-btn"
            type="button"
            onClick={() => downloadCSV(filteredExpenses)}
            disabled={loading || filteredExpenses.length === 0}
          >
            <Download size={17} />
            Export CSV
          </button>
          <button className="expenses-add-btn" type="button" onClick={openAddModal}>
            <Plus size={18} />
            Add Expense
          </button>
        </div>
      </div>

      {pageError && (
        <div className="expense-form-error" role="alert">
          {pageError}
          <button type="button" onClick={loadExpenses} style={{ marginLeft: 12 }}>
            Retry
          </button>
        </div>
      )}

      <div className="expenses-summary-grid">
        <div className="expense-summary-card">
          <div className="expense-summary-top">
            <span>Total Expenses</span>
            <div className="expense-summary-icon maroon"><Receipt size={19} /></div>
          </div>
          <h2>{formatCurrency(summary.total)}</h2>
          <p>{summary.count} records this month</p>
        </div>
        <div className="expense-summary-card">
          <div className="expense-summary-top">
            <span>Paid Expenses</span>
            <div className="expense-summary-icon green"><CheckCircle2 size={19} /></div>
          </div>
          <h2>{formatCurrency(summary.paid)}</h2>
          <p>Successfully paid</p>
        </div>
        <div className="expense-summary-card">
          <div className="expense-summary-top">
            <span>Pending Payments</span>
            <div className="expense-summary-icon orange"><Clock size={19} /></div>
          </div>
          <h2>{formatCurrency(summary.pending)}</h2>
          <p>Awaiting payment</p>
        </div>
        <div className="expense-summary-card">
          <div className="expense-summary-top">
            <span>Recurring Expenses</span>
            <div className="expense-summary-icon purple"><Repeat size={19} /></div>
          </div>
          <h2>{summary.recurring}</h2>
          <p>Recurring records this month</p>
        </div>
      </div>

      <div className="expenses-content-card">
        <div className="expenses-section-heading">
          <div>
            <h2>Expense Records</h2>
            <p>View and manage your salon expenses.</p>
          </div>
          <span className="expenses-record-count">{filteredExpenses.length} records</span>
        </div>

        <div className="expenses-filter-bar">
          <div className="expenses-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search title, vendor or category..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="expenses-filter-control">
            <CalendarDays size={16} />
            <input
              aria-label="Filter by month"
              type="month"
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
            />
          </div>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <select
            aria-label="Filter by payment status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
          <button
            className={`expenses-recurring-filter ${recurringOnly ? "active" : ""}`}
            type="button"
            onClick={() => setRecurringOnly((value) => !value)}
          >
            <Repeat size={15} />
            Recurring
          </button>
          <button className="expenses-reset-btn" type="button" onClick={resetFilters} title="Reset filters">
            <Filter size={16} />
            Reset
          </button>
        </div>

        <div className="expenses-table-wrap">
          <table className="expenses-table">
            <thead>
              <tr>
                <th>Expense</th>
                <th>Category</th>
                <th>Date</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="expenses-empty-state">Loading expenses...</td></tr>
              ) : filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>
                      <div className="expense-name-cell">
                        <strong>{expense.title}</strong>
                        {expense.recurring && (
                          <span className="expense-recurring-label">
                            <Repeat size={11} />
                            {expense.frequency}
                          </span>
                        )}
                      </div>
                    </td>
                    <td><span className="expense-category">{expense.category}</span></td>
                    <td>{formatDate(expense.date)}</td>
                    <td>{expense.vendor || "—"}</td>
                    <td className="expense-amount">{formatCurrency(expense.amount)}</td>
                    <td>{expense.paymentMethod}</td>
                    <td>
                      <span className={`expense-status ${expense.status === "Paid" ? "paid" : "pending"}`}>
                        {expense.status}
                      </span>
                    </td>
                    <td>
                      <div className="expense-row-actions">
                        <button
                          type="button"
                          title={expense.status === "Paid" ? "Mark as pending" : "Mark as paid"}
                          onClick={() => togglePaymentStatus(expense)}
                        >
                          <CheckCircle2 size={16} />
                        </button>
                        <button type="button" title="Edit expense" onClick={() => openEditModal(expense)}>
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="delete"
                          title="Delete expense"
                          onClick={() => handleDeleteExpense(expense._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="expenses-empty-state">
                      <Receipt size={32} />
                      <strong>No expenses found</strong>
                      <span>Try changing your filters or add a new expense.</span>
                      <button type="button" onClick={openAddModal}>
                        <Plus size={16} />
                        Add Expense
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="expenses-table-footer">
          Showing {filteredExpenses.length} of {expenses.length} expenses
        </div>
      </div>

      {showModal && (
        <div
          className="expense-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="expense-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
            <div className="expense-modal-header">
              <div>
                <span className="expenses-eyebrow">FINANCE MANAGEMENT</span>
                <h2 id="expense-modal-title">{editingExpense ? "Edit Expense" : "Add New Expense"}</h2>
                <p>Enter the expense details below.</p>
              </div>
              <button className="expense-modal-close" type="button" onClick={closeModal} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="expense-form-grid">
                <label className="expense-form-field full">
                  <span>Expense Title *</span>
                  <input
                    type="text"
                    placeholder="e.g. Monthly shop rent"
                    value={form.title}
                    onChange={(event) => updateForm("title", event.target.value)}
                    required
                  />
                </label>
                <label className="expense-form-field">
                  <span>Category *</span>
                  <select value={form.category} onChange={(event) => updateForm("category", event.target.value)}>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label className="expense-form-field">
                  <span>Amount (₹) *</span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount"
                    value={form.amount}
                    onChange={(event) => updateForm("amount", event.target.value)}
                    required
                  />
                </label>
                <label className="expense-form-field">
                  <span>Expense Date *</span>
                  <input type="date" value={form.date} onChange={(event) => updateForm("date", event.target.value)} required />
                </label>
                <label className="expense-form-field">
                  <span>Vendor / Paid To</span>
                  <input
                    type="text"
                    placeholder="Vendor or recipient name"
                    value={form.vendor}
                    onChange={(event) => updateForm("vendor", event.target.value)}
                  />
                </label>
                <label className="expense-form-field">
                  <span>Payment Method</span>
                  <select value={form.paymentMethod} onChange={(event) => updateForm("paymentMethod", event.target.value)}>
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </label>
                <label className="expense-form-field">
                  <span>Payment Status</span>
                  <select value={form.status} onChange={(event) => updateForm("status", event.target.value)}>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </label>
                <div className="expense-form-field full">
                  <label className="expense-checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.recurring}
                      onChange={(event) => updateForm("recurring", event.target.checked)}
                    />
                    <span>
                      <strong>Recurring Expense</strong>
                      <small>This expense repeats on a regular schedule.</small>
                    </span>
                  </label>
                </div>
                {form.recurring && (
                  <label className="expense-form-field full">
                    <span>Recurring Frequency</span>
                    <select value={form.frequency} onChange={(event) => updateForm("frequency", event.target.value)}>
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                  </label>
                )}
                <label className="expense-form-field full">
                  <span>Notes</span>
                  <textarea
                    rows="3"
                    placeholder="Additional details (optional)"
                    value={form.notes}
                    onChange={(event) => updateForm("notes", event.target.value)}
                  />
                </label>
              </div>

              {formError && <div className="expense-form-error">{formError}</div>}

              <div className="expense-modal-footer">
                <button type="button" className="expense-cancel-btn" onClick={closeModal} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="expenses-add-btn" disabled={saving}>
                  {saving ? "Saving..." : editingExpense ? "Save Changes" : "Add Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
