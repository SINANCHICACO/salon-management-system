
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Scissors,
  Clock,
  IndianRupee,
  Pencil,
  Power,
  X,
  Save,
} from "lucide-react";

import "../daily-operations.css";
import "./Services.css";

import {
  getServices,
  createService,
  updateService,
  updateServiceStatus,
} from "../../services/serviceService";

const EMPTY = {
  name: "",
  category: "Hair",
  duration: "30",
  price: "",
  description: "",
};

const DEFAULT_CATEGORIES = [
  "Hair",
  "Skin Care",
  "Nail Care",
  "Grooming",
  "Spa",
  "Other",
];

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

// Normalize backend data for the existing frontend
const normalizeService = (service) => ({
  ...service,
  id: service._id || service.id,
  name: service.name || "",
  category: service.category || "Other",
  duration: Number(service.duration) || 0,
  price: Number(service.price) || 0,
  description: service.description || "",
  status: service.status || "Active",
});

export default function Services() {
  const [services, setServices] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  // Fetch services from backend
  const loadServices = async () => {
    try {
      setPageError("");

      const response = await getServices();

      const serviceList =
        response.services ||
        response.data?.services ||
        [];

      setServices(serviceList.map(normalizeService));
    } catch (err) {
      console.error("Failed to load services:", err);

      setPageError(
        err.response?.data?.message ||
          "Unable to load services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  // Filter services
  const filtered = useMemo(
    () =>
      services.filter((s) => {
        const term = search.toLowerCase().trim();

        return (
          (!term ||
            s.name.toLowerCase().includes(term) ||
            s.description.toLowerCase().includes(term)) &&
          (category === "All" || s.category === category) &&
          (status === "All" || s.status === status)
        );
      }),
    [services, search, category, status]
  );

  // Statistics
  const activeCount = services.filter(
    (s) => s.status === "Active"
  ).length;

  const totalValue = services
    .filter((s) => s.status === "Active")
    .reduce((sum, s) => sum + Number(s.price), 0);

  const categories = [
    ...new Set(services.map((s) => s.category).filter(Boolean)),
  ];

  // Include custom categories already saved in the database
  const categoryOptions = [
    ...new Set([...DEFAULT_CATEGORIES, ...categories]),
  ];

  // Open add service modal
  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setShowForm(true);
  };

  // Open edit service modal
  const openEdit = (service) => {
    setEditing(service);

    setForm({
      name: service.name,
      category: service.category,
      duration: String(service.duration),
      price: String(service.price),
      description: service.description,
    });

    setError("");
    setShowForm(true);
  };

  // Save service through backend
  const saveService = async (event) => {
    event.preventDefault();

    setError("");

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      !form.duration ||
      !form.price ||
      Number(form.duration) <= 0 ||
      Number(form.price) <= 0 ||
      !Number.isInteger(Number(form.duration)) ||
      !Number.isFinite(Number(form.price))
    ) {
      setError(
        "Enter a service name, valid duration and price."
      );
      return;
    }

    const duplicate = services.some(
      (s) =>
        s.name.toLowerCase() ===
          form.name.trim().toLowerCase() &&
        s.id !== editing?.id
    );

    if (duplicate) {
      setError("A service with this name already exists.");
      return;
    }

    const data = {
      name: form.name.trim(),
      category: form.category.trim(),
      duration: Number(form.duration),
      price: Number(form.price),
      description: form.description.trim(),
    };

    try {
      setSaving(true);

      if (editing) {
        await updateService(editing.id, data);
      } else {
        await createService(data);
      }

      await loadServices();

      setShowForm(false);
      setEditing(null);
      setForm(EMPTY);
      setError("");
    } catch (err) {
      console.error("Save service error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save service. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate service through backend
  const toggleStatus = async (service) => {
    const newStatus =
      service.status === "Active" ? "Inactive" : "Active";

    try {
      setUpdatingStatus(service.id);

      const response = await updateServiceStatus(
        service.id,
        newStatus
      );

      const updatedService = response.service;

      if (updatedService) {
        setServices((previous) =>
          previous.map((s) =>
            s.id === service.id
              ? normalizeService(updatedService)
              : s
          )
        );
      } else {
        await loadServices();
      }
    } catch (err) {
      console.error("Update service status error:", err);

      setPageError(
        err.response?.data?.message ||
          "Unable to update service status."
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
<div className="daily-page services-page">
    <div className="daily-header">
      <div className="services-heading">
        <div className="page-breadcrumb">
          <span>Overview</span>
          <span>/</span>
          <span>Services</span>
        </div>

        <h1>Services</h1>
        <p>Manage salon services, prices and durations.</p>
      </div>

      <button
        className="daily-btn primary"
        onClick={openNew}
      >
        <Plus size={17} /> Add Service
      </button>
    </div>
      {/* Statistics */}
      <div className="daily-stats">
        <div className="daily-stat">
          <Scissors />
          <span>Total Services</span>
          <strong>{services.length}</strong>
        </div>

        <div className="daily-stat">
          <Power />
          <span>Active Services</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="daily-stat">
          <Clock />
          <span>Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div className="daily-stat">
          <IndianRupee />
          <span>Active Price Total</span>
          <strong>{money(totalValue)}</strong>
        </div>
      </div>

      {/* Search and filters */}
      <div className="daily-toolbar">
        <div className="daily-search">
          <Search size={17} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All</option>

          {categoryOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Backend error */}
      {pageError && (
        <div className="daily-error">
          {pageError}
        </div>
      )}

      {/* Services table */}
      <div className="daily-card">
        <div className="daily-card-heading">
          <div>
            <h3>Service Catalogue</h3>
            <p>
              {loading
                ? "Loading services..."
                : `${filtered.length} services found`}
            </p>
          </div>
        </div>

        <div className="daily-table-wrap">
          <table className="daily-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="daily-empty">
                    Loading services...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <small className="daily-subtext">
                        {s.description}
                      </small>
                    </td>

                    <td>{s.category}</td>

                    <td>{s.duration} min</td>

                    <td>
                      <strong>{money(s.price)}</strong>
                    </td>

                    <td>
                      <span
                        className={`daily-status ${s.status.toLowerCase()}`}
                      >
                        {s.status}
                      </span>
                    </td>

                    <td>
                      <div className="daily-actions">
                        <button
                          title="Edit"
                          onClick={() => openEdit(s)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title={
                            s.status === "Active"
                              ? "Deactivate"
                              : "Activate"
                          }
                          onClick={() => toggleStatus(s)}
                          disabled={updatingStatus === s.id}
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="daily-empty">
                    No services found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div
          className="daily-overlay"
          onClick={() => !saving && setShowForm(false)}
        >
          <form
            className="daily-modal compact"
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveService}
          >
            <div className="daily-modal-head">
              <div>
                <h2>
                  {editing ? "Edit Service" : "Add Service"}
                </h2>
                <p>Enter service details.</p>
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
                <div className="daily-error">
                  {error}
                </div>
              )}

              <div className="daily-form-grid">
                <label className="full">
                  Service Name *
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                    placeholder="Enter service name"
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                      })
                    }
                  >
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Duration (minutes) *
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        duration: e.target.value,
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Price (₹) *
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        price: e.target.value,
                      })
                    }
                    required
                  />
                </label>

                <label className="full">
                  Description
                  <textarea
                    rows="3"
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                    placeholder="Enter service description"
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
                {saving ? "Saving..." : "Save Service"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
