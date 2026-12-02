
import { useMemo, useState } from "react";
import {
  Plus, Search, Users, UserCheck, Star, Pencil, Eye, X,
  Phone, Mail, CalendarDays, Save, Trash2
} from "lucide-react";
import "../daily-operations.css";

const INITIAL_CUSTOMERS = [
  { id: 1, name: "Ananya Sharma", phone: "9876543210", email: "ananya@gmail.com", gender: "Female", birthday: "1998-05-12", city: "Bangalore", notes: "Prefers Priya", visits: 12, spent: 18500, status: "Active" },
  { id: 2, name: "Meera Nair", phone: "9876543211", email: "meera@gmail.com", gender: "Female", birthday: "1995-08-20", city: "Bangalore", notes: "", visits: 8, spent: 12400, status: "Active" },
  { id: 3, name: "Rahul Menon", phone: "9876543212", email: "rahul@gmail.com", gender: "Male", birthday: "1992-02-15", city: "Mangalore", notes: "Sensitive scalp", visits: 4, spent: 5600, status: "Active" },
  { id: 4, name: "Aisha Khan", phone: "9876543213", email: "aisha@gmail.com", gender: "Female", birthday: "2000-11-02", city: "Bangalore", notes: "", visits: 1, spent: 1800, status: "Inactive" },
];

const EMPTY = {
  name: "", phone: "", email: "", gender: "Not specified",
  birthday: "", city: "", notes: ""
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(value);

function loadCustomers() {
  try {
    const saved = localStorage.getItem("salonCustomers");
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  } catch {
    return INITIAL_CUSTOMERS;
  }
}

export default function Customers() {
  const [customers, setCustomers] = useState(loadCustomers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const persist = (next) => {
    setCustomers(next);
    localStorage.setItem("salonCustomers", JSON.stringify(next));
  };

  const stats = useMemo(() => ({
    total: customers.length,
    active: customers.filter((c) => c.status === "Active").length,
    visits: customers.reduce((sum, c) => sum + Number(c.visits || 0), 0),
    revenue: customers.reduce((sum, c) => sum + Number(c.spent || 0), 0),
  }), [customers]);

  const filtered = customers.filter((c) => {
    const term = search.toLowerCase().trim();
    const matchesSearch = !term ||
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.email.toLowerCase().includes(term);
    return matchesSearch && (status === "All" || c.status === status);
  });

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setShowForm(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    setForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || "",
      gender: customer.gender || "Not specified",
      birthday: customer.birthday || "",
      city: customer.city || "",
      notes: customer.notes || "",
    });
    setError("");
    setShowForm(true);
  };

  const saveCustomer = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !/^\d{10}$/.test(form.phone)) {
      setError("Enter a customer name and a valid 10-digit phone number.");
      return;
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }

    const duplicate = customers.some(
      (c) => c.phone === form.phone && c.id !== editing?.id
    );
    if (duplicate) {
      setError("A customer with this phone number already exists.");
      return;
    }

    let next;
    if (editing) {
      next = customers.map((c) =>
        c.id === editing.id ? { ...c, ...form, name: form.name.trim() } : c
      );
    } else {
      next = [{
        id: Date.now(), ...form, name: form.name.trim(),
        visits: 0, spent: 0, status: "Active"
      }, ...customers];
    }

    persist(next);
    setShowForm(false);
  };

  const toggleStatus = (customer) => {
    const next = customers.map((c) =>
      c.id === customer.id
        ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" }
        : c
    );
    persist(next);
    setViewing(null);
  };

  const exportCSV = () => {
    const headers = ["Name", "Phone", "Email", "Gender", "Birthday", "City", "Visits", "Total Spent", "Status"];
    const rows = filtered.map((c) => [
      c.name, c.phone, c.email, c.gender, c.birthday, c.city, c.visits, c.spent, c.status
    ]);
    const csv = [headers, ...rows].map((row) =>
      row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "salon-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="daily-page">
      <div className="daily-header">
        <div>
          <h1>Customers</h1>
          <p>Manage customer profiles and relationships.</p>
        </div>
        <div className="daily-header-actions">
          <button className="daily-btn secondary" onClick={exportCSV}>Export CSV</button>
          <button className="daily-btn primary" onClick={openNew}><Plus size={17} /> Add Customer</button>
        </div>
      </div>

      <div className="daily-stats">
        <div className="daily-stat"><Users /><span>Total Customers</span><strong>{stats.total}</strong></div>
        <div className="daily-stat"><UserCheck /><span>Active Customers</span><strong>{stats.active}</strong></div>
        <div className="daily-stat"><CalendarDays /><span>Total Visits</span><strong>{stats.visits}</strong></div>
        <div className="daily-stat"><Star /><span>Customer Revenue</span><strong>{money(stats.revenue)}</strong></div>
      </div>

      <div className="daily-toolbar">
        <div className="daily-search">
          <Search size={17} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or email..." />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>All</option><option>Active</option><option>Inactive</option>
        </select>
      </div>

      <div className="daily-card">
        <div className="daily-card-heading">
          <div><h3>Customer Directory</h3><p>{filtered.length} customers found</p></div>
        </div>
        <div className="daily-table-wrap">
          <table className="daily-table">
            <thead><tr>
              <th>Customer</th><th>Phone</th><th>City</th><th>Total Visits</th>
              <th>Total Spent</th><th>Status</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td><div className="daily-person"><span className="daily-avatar">{c.name[0]}</span><div><strong>{c.name}</strong><small>{c.email || "No email"}</small></div></div></td>
                  <td>{c.phone}</td><td>{c.city || "—"}</td><td>{c.visits}</td>
                  <td>{money(c.spent)}</td>
                  <td><span className={`daily-status ${c.status.toLowerCase()}`}>{c.status}</span></td>
                  <td><div className="daily-actions">
                    <button title="View" onClick={() => setViewing(c)}><Eye size={16} /></button>
                    <button title="Edit" onClick={() => openEdit(c)}><Pencil size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="7" className="daily-empty">No customers found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="daily-overlay" onClick={() => setShowForm(false)}>
          <form className="daily-modal" onClick={(e) => e.stopPropagation()} onSubmit={saveCustomer}>
            <div className="daily-modal-head">
              <div><h2>{editing ? "Edit Customer" : "Add Customer"}</h2><p>Enter customer information.</p></div>
              <button type="button" className="daily-icon-btn" onClick={() => setShowForm(false)}><X /></button>
            </div>
            <div className="daily-modal-body">
              {error && <div className="daily-error">{error}</div>}
              <div className="daily-form-grid">
                <label>Full Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label>Phone Number *<input inputMode="numeric" maxLength="10" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} /></label>
                <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
                <label>Gender<select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option>Not specified</option><option>Female</option><option>Male</option><option>Other</option></select></label>
                <label>Date of Birth<input type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} /></label>
                <label>City<input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
                <label className="full">Notes<textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Preferences, allergies or other notes..." /></label>
              </div>
            </div>
            <div className="daily-modal-foot">
              <button type="button" className="daily-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="daily-btn primary"><Save size={16} /> Save Customer</button>
            </div>
          </form>
        </div>
      )}

      {viewing && (
        <div className="daily-overlay" onClick={() => setViewing(null)}>
          <div className="daily-modal compact" onClick={(e) => e.stopPropagation()}>
            <div className="daily-modal-head">
              <div><h2>Customer Details</h2><p>Customer profile and activity summary.</p></div>
              <button className="daily-icon-btn" onClick={() => setViewing(null)}><X /></button>
            </div>
            <div className="daily-modal-body">
              <div className="daily-detail-person"><span className="daily-avatar large">{viewing.name[0]}</span><div><h3>{viewing.name}</h3><span>{viewing.status}</span></div></div>
              <div className="daily-detail-grid">
                <div><small>Phone</small><strong>{viewing.phone}</strong></div>
                <div><small>Email</small><strong>{viewing.email || "—"}</strong></div>
                <div><small>Gender</small><strong>{viewing.gender}</strong></div>
                <div><small>Birthday</small><strong>{viewing.birthday || "—"}</strong></div>
                <div><small>City</small><strong>{viewing.city || "—"}</strong></div>
                <div><small>Total Visits</small><strong>{viewing.visits}</strong></div>
                <div><small>Total Spent</small><strong>{money(viewing.spent)}</strong></div>
                <div className="full"><small>Notes</small><strong>{viewing.notes || "No notes"}</strong></div>
              </div>
            </div>
            <div className="daily-modal-foot">
              <button className="daily-btn secondary" onClick={() => toggleStatus(viewing)}>
                {viewing.status === "Active" ? "Deactivate" : "Activate"}
              </button>
              <button className="daily-btn primary" onClick={() => { setViewing(null); openEdit(viewing); }}><Pencil size={15} /> Edit Customer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
