
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Users,
  UserCheck,
  Star,
  Pencil,
  Eye,
  X,
  CalendarDays,
  Save,
  Trash2,
} from "lucide-react";

import "../daily-operations.css";
import "./Customers.css";

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,
  getEmployeeCustomers,
  createEmployeeCustomer,
  updateEmployeeCustomer,
  updateEmployeeCustomerStatus,
  deleteEmployeeCustomer,
} from "../../services/customerService";

const EMPTY = {
  name: "",
  phone: "",
  email: "",
  gender: "Not specified",
  birthday: "",
  city: "",
  notes: "",
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getId = (customer) =>
  customer?._id || customer?.id || "";

const getCustomerList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.customers)) return response.customers;
  if (Array.isArray(response?.data?.customers)) {
    return response.data.customers;
  }
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

// Convert backend customer data to the existing UI format
const normalizeCustomer = (customer) => ({
  ...customer,
  id: getId(customer),
  name: customer.name || "",
  phone: customer.phone || "",
  email: customer.email || "",
  gender: customer.gender || "Not specified",
  birthday: customer.dateOfBirth
    ? String(customer.dateOfBirth).slice(0, 10)
    : "",
  city: customer.city || "",
  notes: customer.notes || "",
  visits: Number(customer.totalVisits) || 0,
  spent: Number(customer.totalSpent) || 0,
  status: customer.status || "Active",
});

export default function Customers({ mode = "owner" }) {
  const isEmployee = mode === "employee";

  const [customers, setCustomers] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);

  const [form, setForm] = useState(EMPTY);

  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  // Fetch customers from MongoDB
  const loadCustomers = useCallback(async () => {
    try {
      setPageError("");

      const response = isEmployee
        ? await getEmployeeCustomers()
        : await getCustomers();

      const list = getCustomerList(response).map(
        normalizeCustomer
      );

      setCustomers(list);

      // Keep open customer details in sync after refresh
      setViewing((current) => {
        if (!current) return null;

        return (
          list.find(
            (customer) =>
              String(customer.id) === String(current.id)
          ) || null
        );
      });

      setEditing((current) => {
        if (!current) return null;

        return (
          list.find(
            (customer) =>
              String(customer.id) === String(current.id)
          ) || null
        );
      });
    } catch (err) {
      console.error("Load customers error:", err);

      setPageError(
        err.response?.data?.message ||
          "Unable to load customers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  // Customer statistics
  const stats = useMemo(
    () => ({
      total: customers.length,

      active: customers.filter(
        (customer) => customer.status === "Active"
      ).length,

      visits: customers.reduce(
        (sum, customer) =>
          sum + Number(customer.visits || 0),
        0
      ),

      
    }),
    [customers]
  );

  // Search and status filters
  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();

    return customers.filter((customer) => {
      const matchesSearch =
        !term ||
        customer.name.toLowerCase().includes(term) ||
        customer.phone.includes(term) ||
        customer.email.toLowerCase().includes(term);

      const matchesStatus =
        status === "All" || customer.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, status]);

  // Open new customer form
  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY });
    setError("");
    setShowForm(true);
  };

  // Open edit customer form
  const openEdit = (customer) => {
    setEditing(customer);

    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      gender: customer.gender || "Not specified",
      birthday: customer.birthday || "",
      city: customer.city || "",
      notes: customer.notes || "",
    });

    setError("");
    setShowForm(true);
  };

  // Save customer to MongoDB
  const saveCustomer = async (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !/^\d{10}$/.test(form.phone)
    ) {
      setError(
        "Enter a customer name and a valid 10-digit phone number."
      );
      return;
    }

    if (
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    setSaving(true);
    setError("");

    const customerData = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      gender: form.gender,
      dateOfBirth: form.birthday || null,
      city: form.city.trim(),
      notes: form.notes.trim(),
    };

    try {
      if (editing) {
        if (isEmployee) {
          await updateEmployeeCustomer(
            editing.id,
            customerData
          );
        } else {
          await updateCustomer(
            editing.id,
            customerData
          );
        }
      } else {
        if (isEmployee) {
          await createEmployeeCustomer(customerData);
        } else {
          await createCustomer(customerData);
        }
      }

      setShowForm(false);
      setEditing(null);
      setForm({ ...EMPTY });

      await loadCustomers();
    } catch (err) {
      console.error("Save customer error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save customer. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate customer
  const toggleStatus = async (customer) => {
    const nextStatus =
      customer.status === "Active" ? "Inactive" : "Active";

    try {
      setPageError("");

      if (isEmployee) {
        await updateEmployeeCustomerStatus(
          customer.id,
          nextStatus
        );
      } else {
        await updateCustomerStatus(
          customer.id,
          nextStatus
        );
      }

      await loadCustomers();
    } catch (err) {
      console.error("Update customer status error:", err);

      setPageError(
        err.response?.data?.message ||
          "Unable to update customer status."
      );
    }
  };

  // Delete customer
  const handleDeleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setPageError("");
      setDeletingId(customer.id);

      if (isEmployee) {
        await deleteEmployeeCustomer(customer.id);
      } else {
        await deleteCustomer(customer.id);
      }

      if (String(viewing?.id) === String(customer.id)) {
        setViewing(null);
      }

      if (String(editing?.id) === String(customer.id)) {
        setEditing(null);
        setShowForm(false);
      }

      await loadCustomers();
    } catch (err) {
      console.error("Delete customer error:", err);

      setPageError(
        err.response?.data?.message ||
          "Unable to delete customer. Please try again."
      );
    } finally {
      setDeletingId("");
    }
  };

  // Export filtered customers
  const exportCSV = () => {
    const headers = [
      "Name",
      "Phone",
      "Email",
      "Gender",
      "Birthday",
      "City",
      "Visits",
      ...(!isEmployee ? ["Total Spent"] : []),
      "Last Visit",
      "Status",
    ];

    const rows = filtered.map((customer) => [
      customer.name,
      customer.phone,
      customer.email,
      customer.gender,
      customer.birthday,
      customer.city,
      customer.visits,
      ...(!isEmployee ? [customer.spent] : []),
      customer.lastVisit || "",
      customer.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      })
    );

    const a = document.createElement("a");
    a.href = url;
    a.download = "salon-customers.csv";
    a.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="daily-page customers-page">
      <div className="daily-header">
        <div className="customers-heading">
          <div className="page-breadcrumb">
            <span>Overview</span>
            <span>/</span>
            <span>Customers</span>
          </div>

          <h1>Customers</h1>
          <p>Manage customer profiles and relationships.</p>
        </div>

        <div className="daily-header-actions">
          <button
            className="daily-btn secondary"
            onClick={exportCSV}
            disabled={!customers.length}
          >
            Export CSV
          </button>

          <button
            className="daily-btn primary"
            onClick={openNew}
          >
            <Plus size={17} /> Add Customer
          </button>
        </div>
      </div>

      {pageError && (
        <div className="daily-error">{pageError}</div>
      )}

      <div className="daily-stats">
        <div className="daily-stat">
          <Users />
          <span>Total Customers</span>
          <strong>{stats.total}</strong>
        </div>

        <div className="daily-stat">
          <UserCheck />
          <span>Active Customers</span>
          <strong>{stats.active}</strong>
        </div>

        <div className="daily-stat">
          <CalendarDays />
          <span>Total Visits</span>
          <strong>{stats.visits}</strong>
        </div>

      </div>

      <div className="daily-toolbar">
        <div className="daily-search">
          <Search size={17} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone or email..."
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>All</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>

      <div className="daily-card">
        <div className="daily-card-heading">
          <div>
            <h3>Customer Directory</h3>
            <p>{filtered.length} customers found</p>
          </div>
        </div>

        <div className="daily-table-wrap">
          <table className="daily-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>City</th>
                <th>Total Visits</th>

                {!isEmployee && <th>Total Spent</th>}

                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isEmployee ? 6 : 7}
                    className="daily-empty"
                  >
                    Loading customers...
                  </td>
                </tr>
              ) : (
                <>
                  {filtered.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="daily-person">
                          <span className="daily-avatar">
                            {customer.name?.[0] || "C"}
                          </span>

                          <div>
                            <strong>{customer.name}</strong>
                            <small>
                              {customer.email || "No email"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{customer.phone}</td>

                      <td>{customer.city || "—"}</td>

                      <td>{customer.visits}</td>

                      {!isEmployee && (
                        <td>{money(customer.spent)}</td>
                      )}

                      <td>
                        <span
                          className={`daily-status ${customer.status.toLowerCase()}`}
                        >
                          {customer.status}
                        </span>
                      </td>

                      <td>
                        <div className="daily-actions">
                          <button
                            type="button"
                            title="View"
                            onClick={() => setViewing(customer)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            onClick={() => openEdit(customer)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="daily-delete-action"
                            title="Delete"
                            aria-label={`Delete ${customer.name}`}
                            onClick={() =>
                              handleDeleteCustomer(customer)
                            }
                            disabled={deletingId === customer.id}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {!filtered.length && (
                    <tr>
                      <td
                        colSpan={isEmployee ? 6 : 7}
                        className="daily-empty"
                      >
                        No customers found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT CUSTOMER MODAL */}
      {showForm && (
        <div
          className="daily-overlay"
          onClick={() => !saving && setShowForm(false)}
        >
          <form
            className="daily-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveCustomer}
          >
            <div className="daily-modal-head">
              <div>
                <h2>
                  {editing ? "Edit Customer" : "Add Customer"}
                </h2>
                <p>Enter customer information.</p>
              </div>

              <button
                type="button"
                className="daily-icon-btn"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X />
              </button>
            </div>

            <div className="daily-modal-body">
              {error && (
                <div className="daily-error">{error}</div>
              )}

              <div className="daily-form-grid">
                <label>
                  Full Name *
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    inputMode="numeric"
                    maxLength="10"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10),
                      })
                    }
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        email: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Gender
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        gender: e.target.value,
                      })
                    }
                  >
                    <option>Not specified</option>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Date of Birth
                  <input
                    type="date"
                    value={form.birthday}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        birthday: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  City
                  <input
                    value={form.city}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        city: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="full">
                  Notes
                  <textarea
                    rows="3"
                    value={form.notes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        notes: e.target.value,
                      })
                    }
                    placeholder="Preferences, allergies or other notes..."
                  />
                </label>
              </div>
            </div>

            <div className="daily-modal-foot">
              <button
                type="button"
                className="daily-btn secondary"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="daily-btn primary"
                disabled={saving}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Customer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CUSTOMER DETAILS MODAL */}
      {viewing && (
        <div
          className="daily-overlay"
          onClick={() => setViewing(null)}
        >
          <div
            className="daily-modal compact"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="daily-modal-head">
              <div>
                <h2>Customer Details</h2>
                <p>Customer profile and activity summary.</p>
              </div>

              <button
                className="daily-icon-btn"
                onClick={() => setViewing(null)}
              >
                <X />
              </button>
            </div>

            <div className="daily-modal-body">
              <div className="daily-detail-person">
                <span className="daily-avatar large">
                  {viewing.name?.[0] || "C"}
                </span>

                <div>
                  <h3>{viewing.name}</h3>
                  <span>{viewing.status}</span>
                </div>
              </div>

              <div className="daily-detail-grid">
                <div>
                  <small>Phone</small>
                  <strong>{viewing.phone}</strong>
                </div>

                <div>
                  <small>Email</small>
                  <strong>{viewing.email || "—"}</strong>
                </div>

                <div>
                  <small>Gender</small>
                  <strong>{viewing.gender}</strong>
                </div>

                <div>
                  <small>Birthday</small>
                  <strong>{viewing.birthday || "—"}</strong>
                </div>

                <div>
                  <small>City</small>
                  <strong>{viewing.city || "—"}</strong>
                </div>

                <div>
                  <small>Total Visits</small>
                  <strong>{viewing.visits}</strong>
                </div>

                {!isEmployee && (
                  <div>
                    <small>Total Spent</small>
                    <strong>{money(viewing.spent)}</strong>
                  </div>
                )}

                <div>
                  <small>Last Visit</small>
                  <strong>
                    {viewing.lastVisit
                      ? new Date(
                          viewing.lastVisit
                        ).toLocaleDateString("en-IN")
                      : "No visits yet"}
                  </strong>
                </div>

                <div className="full">
                  <small>Notes</small>
                  <strong>
                    {viewing.notes || "No notes"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="daily-modal-foot">
              <button
                className="daily-btn secondary"
                onClick={() => toggleStatus(viewing)}
              >
                {viewing.status === "Active"
                  ? "Deactivate"
                  : "Activate"}
              </button>

              <button
                className="daily-btn primary"
                onClick={() => {
                  const customer = viewing;
                  setViewing(null);
                  openEdit(customer);
                }}
              >
                <Pencil size={15} /> Edit Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
