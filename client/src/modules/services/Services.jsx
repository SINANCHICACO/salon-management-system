
import { useMemo, useState } from "react";
import {
  Plus, Search, Scissors, Clock, IndianRupee, Pencil, Power, X, Save
} from "lucide-react";
import "../daily-operations.css";

const INITIAL_SERVICES = [
  { id: 1, name: "Haircut", category: "Hair", duration: 30, price: 500, description: "Professional haircut and styling.", status: "Active" },
  { id: 2, name: "Hair Styling", category: "Hair", duration: 45, price: 1000, description: "Hair styling for special occasions.", status: "Active" },
  { id: 3, name: "Hair Coloring", category: "Hair", duration: 90, price: 2500, description: "Professional hair colouring.", status: "Active" },
  { id: 4, name: "Facial Treatment", category: "Skin Care", duration: 60, price: 1800, description: "Deep cleansing facial treatment.", status: "Active" },
  { id: 5, name: "Hair Spa", category: "Hair", duration: 60, price: 1500, description: "Nourishing hair spa treatment.", status: "Active" },
  { id: 6, name: "Manicure", category: "Nail Care", duration: 40, price: 700, description: "Nail care and manicure.", status: "Inactive" },
  { id: 7, name: "Pedicure", category: "Nail Care", duration: 45, price: 900, description: "Foot care and pedicure.", status: "Active" },
  { id: 8, name: "Beard Grooming", category: "Grooming", duration: 25, price: 350, description: "Beard trimming and shaping.", status: "Active" },
];

const EMPTY = { name: "", category: "Hair", duration: "30", price: "", description: "" };
const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function loadServices() {
  try {
    const saved = localStorage.getItem("salonServices");
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  } catch {
    return INITIAL_SERVICES;
  }
}

export default function Services() {
  const [services, setServices] = useState(loadServices);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const persist = (next) => {
    setServices(next);
    localStorage.setItem("salonServices", JSON.stringify(next));
  };

  const filtered = useMemo(() => services.filter((s) => {
    const term = search.toLowerCase().trim();
    return (!term || s.name.toLowerCase().includes(term) || s.description.toLowerCase().includes(term)) &&
      (category === "All" || s.category === category) &&
      (status === "All" || s.status === status);
  }), [services, search, category, status]);

  const activeCount = services.filter((s) => s.status === "Active").length;
  const totalValue = services.filter((s) => s.status === "Active").reduce((sum, s) => sum + Number(s.price), 0);
  const categories = [...new Set(services.map((s) => s.category))];

  const openNew = () => {
    setEditing(null); setForm(EMPTY); setError(""); setShowForm(true);
  };

  const openEdit = (service) => {
    setEditing(service);
    setForm({
      name: service.name, category: service.category,
      duration: String(service.duration), price: String(service.price),
      description: service.description
    });
    setError(""); setShowForm(true);
  };

  const saveService = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price || Number(form.price) <= 0 || Number(form.duration) <= 0) {
      setError("Enter a service name, valid duration and price.");
      return;
    }

    const duplicate = services.some((s) =>
      s.name.toLowerCase() === form.name.trim().toLowerCase() && s.id !== editing?.id
    );
    if (duplicate) {
      setError("A service with this name already exists.");
      return;
    }

    const data = {
      ...form, name: form.name.trim(),
      duration: Number(form.duration), price: Number(form.price)
    };

    const next = editing
      ? services.map((s) => s.id === editing.id ? { ...s, ...data } : s)
      : [{ id: Date.now(), ...data, status: "Active" }, ...services];

    persist(next);
    setShowForm(false);
  };

  const toggleStatus = (service) => {
    persist(services.map((s) => s.id === service.id
      ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
      : s
    ));
  };

  return (
    <div className="daily-page">
      <div className="daily-header">
        <div><h1>Services</h1><p>Manage salon services, prices and durations.</p></div>
        <button className="daily-btn primary" onClick={openNew}><Plus size={17} /> Add Service</button>
      </div>

      <div className="daily-stats">
        <div className="daily-stat"><Scissors /><span>Total Services</span><strong>{services.length}</strong></div>
        <div className="daily-stat"><Power /><span>Active Services</span><strong>{activeCount}</strong></div>
        <div className="daily-stat"><Clock /><span>Categories</span><strong>{categories.length}</strong></div>
        <div className="daily-stat"><IndianRupee /><span>Active Price Total</span><strong>{money(totalValue)}</strong></div>
      </div>

      <div className="daily-toolbar">
        <div className="daily-search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services..." /></div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>All</option>{categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>All</option><option>Active</option><option>Inactive</option>
        </select>
      </div>

      <div className="daily-card">
        <div className="daily-card-heading"><div><h3>Service Catalogue</h3><p>{filtered.length} services found</p></div></div>
        <div className="daily-table-wrap">
          <table className="daily-table">
            <thead><tr><th>Service</th><th>Category</th><th>Duration</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong><small className="daily-subtext">{s.description}</small></td>
                  <td>{s.category}</td><td>{s.duration} min</td><td><strong>{money(s.price)}</strong></td>
                  <td><span className={`daily-status ${s.status.toLowerCase()}`}>{s.status}</span></td>
                  <td><div className="daily-actions">
                    <button title="Edit" onClick={() => openEdit(s)}><Pencil size={16} /></button>
                    <button title={s.status === "Active" ? "Deactivate" : "Activate"} onClick={() => toggleStatus(s)}><Power size={16} /></button>
                  </div></td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="6" className="daily-empty">No services found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="daily-overlay" onClick={() => setShowForm(false)}>
          <form className="daily-modal compact" onClick={(e) => e.stopPropagation()} onSubmit={saveService}>
            <div className="daily-modal-head">
              <div><h2>{editing ? "Edit Service" : "Add Service"}</h2><p>Enter service details.</p></div>
              <button type="button" className="daily-icon-btn" onClick={() => setShowForm(false)}><X /></button>
            </div>
            <div className="daily-modal-body">
              {error && <div className="daily-error">{error}</div>}
              <div className="daily-form-grid">
                <label className="full">Service Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Hair</option><option>Skin Care</option><option>Nail Care</option><option>Grooming</option><option>Spa</option><option>Other</option></select></label>
                <label>Duration (minutes) *<input type="number" min="1" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></label>
                <label>Price (₹) *<input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
                <label className="full">Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              </div>
            </div>
            <div className="daily-modal-foot">
              <button type="button" className="daily-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="daily-btn primary"><Save size={16} /> Save Service</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
