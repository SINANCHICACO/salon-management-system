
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
  ImagePlus,
  Upload,
} from "lucide-react";

import "../daily-operations.css";
import "./Services.css";
import api from "../../services/api";
import {
  getServices,
  getEmployeeServices,
  createService,
  updateService,
  updateServiceStatus,
  uploadServiceImage,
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

  const resolveServiceImageUrl = (imagePath) => {
    if (!imagePath || typeof imagePath !== "string") {
      return "";
    }
  
    if (/^https?:\/\//i.test(imagePath)) {
      return imagePath;
    }
  
    const apiBaseUrl =
      api.defaults.baseURL ||
      import.meta.env.VITE_API_URL ||
      "http://localhost:5000/api";
  
    const serverOrigin = apiBaseUrl
      .replace(/\/api\/?$/, "")
      .replace(/\/$/, "");
  
    const normalizedPath = imagePath.startsWith("/")
      ? imagePath
      : `/${imagePath}`;
  
    return `${serverOrigin}${normalizedPath}`;
  };

  const normalizeService = (service) => ({
    ...service,
    id: service._id || service.id,
    name: service.name || "",
    category: service.category || "Other",
    duration: Number(service.duration) || 0,
    price: Number(service.price) || 0,
    description: service.description || "",
    image: resolveServiceImageUrl(service.image),
    status: service.status || "Active",
  });

export default function Services({ mode = "owner" }) {
  const isEmployee = mode === "employee";

  const [services, setServices] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImage, setExistingImage] = useState("");

  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  // Load services
  const loadServices = async () => {
    try {
      setPageError("");

      const response = isEmployee
        ? await getEmployeeServices()
        : await getServices();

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
  }, [mode]);

  // Create and clean up local image preview
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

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

  const categoryOptions = [
    ...new Set([...DEFAULT_CATEGORIES, ...categories]),
  ];

  // Reset image selection
  const resetImage = () => {
    setSelectedImage(null);
    setExistingImage("");
  };

  // Close modal
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditing(null);
    setForm(EMPTY);
    setSelectedImage(null);
    setExistingImage("");
    setError("");
  };

  // Open add service modal
  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setSelectedImage(null);
    setExistingImage("");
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

    setSelectedImage(null);
    setExistingImage(service.image || "");
    setError("");
    setShowForm(true);
  };

  // Handle image selection
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
  };

  // Save service and upload image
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

      let response;

      if (editing) {
        response = await updateService(
          editing.id,
          data,
          mode
        );
      } else {
        response = await createService(data, mode);
      }

      let savedService =
        response?.service ||
        response?.data?.service ||
        response?.data ||
        response;

      let serviceId =
        savedService?._id ||
        savedService?.id ||
        editing?.id;

      if (selectedImage && !serviceId) {
        const refreshed = isEmployee
          ? await getEmployeeServices()
          : await getServices();

        const serviceList =
          refreshed.services ||
          refreshed.data?.services ||
          [];

        const matchingService = serviceList.find(
          (item) =>
            item.name?.toLowerCase() ===
            form.name.trim().toLowerCase()
        );

        serviceId = matchingService?._id || matchingService?.id;
      }

      if (selectedImage) {
        if (!serviceId) {
          throw new Error(
            "Service was saved, but its ID could not be found. Please edit the service and upload the image again."
          );
        }

        await uploadServiceImage(
          serviceId,
          selectedImage,
          mode
        );
      }

      await loadServices();

      setShowForm(false);
      setEditing(null);
      setForm(EMPTY);
      setSelectedImage(null);
      setExistingImage("");
      setError("");
    } catch (err) {
      console.error("Save service error:", err);
      console.error("Backend response:", err.response?.data);
      console.error("HTTP status:", err.response?.status);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save service. Please try again."
      );

      await loadServices();
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate service
  const toggleStatus = async (service) => {
    const newStatus =
      service.status === "Active" ? "Inactive" : "Active";

    try {
      setUpdatingStatus(service.id);

      const response = await updateServiceStatus(
        service.id,
        newStatus,
        mode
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
          <p>Manage salon services, prices, images and durations.</p>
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
                      <div className="service-table-info">
                        {s.image ? (
                          <img
                            src={s.image}
                            alt={s.name}
                            className="service-table-image"
                          />
                        ) : (
                          <div className="service-table-placeholder">
                            <Scissors size={18} />
                          </div>
                        )}

                        <div>
                          <strong>{s.name}</strong>
                          <small className="daily-subtext">
                            {s.description}
                          </small>
                        </div>
                      </div>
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
          onClick={closeForm}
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
                <p>Enter service details and upload an image.</p>
              </div>

              <button
                type="button"
                className="daily-icon-btn"
                onClick={closeForm}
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

                {/* Service image upload */}
                <div className="service-image-upload full">
                  <span className="service-image-label">
                    Service Image
                  </span>

                  <label
                    className="service-image-dropzone"
                    htmlFor="service-image-input"
                  >
                    {imagePreview || existingImage ? (
                      <img
                      src={imagePreview || resolveServiceImageUrl(existingImage)}
                        alt="Service preview"
                        className="service-image-preview"
                      />
                    ) : (
                      <div className="service-image-empty">
                        <ImagePlus size={34} />
                        <strong>Upload service image</strong>
                        <span>JPG, PNG or WEBP · Maximum 5 MB</span>
                      </div>
                    )}

                    <span className="service-image-change">
                      <Upload size={15} />
                      {imagePreview || existingImage
                        ? "Change image"
                        : "Choose image"}
                    </span>
                  </label>

                  <input
                    id="service-image-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    disabled={saving}
                    hidden
                  />

                  {(selectedImage || existingImage) && (
                    <button
                      type="button"
                      className="service-image-remove"
                      onClick={resetImage}
                      disabled={saving}
                    >
                      Remove selected image
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="daily-modal-foot">
              <button
                type="button"
                className="daily-btn secondary"
                onClick={closeForm}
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
                {saving
                  ? selectedImage
                    ? "Saving & Uploading..."
                    : "Saving..."
                  : "Save Service"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
