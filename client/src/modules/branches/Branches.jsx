import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  MapPin,
  Phone,
  Mail,
  Clock,
  Building2,
  Users,
  Scissors,
  Pencil,
  Eye,
  X,
  CheckCircle,
  Power,
  Save,
} from "lucide-react";
import {
  getBranches,
  createBranch,
  updateBranch,
  updateBranchStatus,
} from "../../services/branchService";
import "./Branches.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const EMPTY_FORM = {
  name: "",
  code: "",
  type: "Unisex",
  manager: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pinCode: "",
  openingTime: "09:00",
  closingTime: "20:00",
  workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

const formatTime = (time) => {
  if (!time) return "—";

  const [hour, minute] = time.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`;
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [viewingBranch, setViewingBranch] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const loadBranches = async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await getBranches();

      setBranches(response.branches || []);
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to load branches. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const stats = useMemo(() => {
    const active = branches.filter((item) => item.status === "Active");
    const inactive = branches.filter((item) => item.status === "Inactive");

    return {
      total: branches.length,
      active: active.length,
      inactive: inactive.length,
      employees: active.reduce(
        (sum, item) => sum + (Number(item.employees) || 0),
        0
      ),
    };
  }, [branches]);

  const filteredBranches = useMemo(() => {
    const term = search.trim().toLowerCase();

    return branches.filter((branch) => {
      const matchesSearch =
        !term ||
        branch.name?.toLowerCase().includes(term) ||
        branch.code?.toLowerCase().includes(term) ||
        branch.city?.toLowerCase().includes(term) ||
        branch.manager?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || branch.status === statusFilter;

      const matchesType =
        typeFilter === "All" || branch.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [branches, search, statusFilter, typeFilter]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openNewBranch = () => {
    setEditingBranch(null);
    setForm({
      ...EMPTY_FORM,
      workingDays: [...EMPTY_FORM.workingDays],
    });
    setFormError("");
    setShowForm(true);
  };

  const openEditBranch = (branch) => {
    setEditingBranch(branch);

    setForm({
      name: branch.name || "",
      code: branch.code || "",
      type: branch.type || "Unisex",
      manager: branch.manager || "",
      phone: branch.phone || "",
      email: branch.email || "",
      address: branch.address || "",
      city: branch.city || "",
      state: branch.state || "",
      pinCode: branch.pinCode || "",
      openingTime: branch.openingTime || "09:00",
      closingTime: branch.closingTime || "20:00",
      workingDays: [...(branch.workingDays || [])],
    });

    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingBranch(null);
    setFormError("");
  };

  const toggleWorkingDay = (day) => {
    setForm((current) => {
      const exists = current.workingDays.includes(day);

      return {
        ...current,
        workingDays: exists
          ? current.workingDays.filter((item) => item !== day)
          : [...current.workingDays, day],
      };
    });
  };

  const validateForm = () => {
    if (
      !form.name.trim() ||
      !form.code.trim() ||
      !form.manager.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pinCode.trim()
    ) {
      return "Please fill in all required fields.";
    }

    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      return "Enter a valid 10-digit phone number.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return "Enter a valid email address.";
    }

    if (!/^[0-9]{6}$/.test(form.pinCode.trim())) {
      return "Enter a valid 6-digit PIN code.";
    }

    if (form.workingDays.length === 0) {
      return "Select at least one working day.";
    }

    if (form.openingTime >= form.closingTime) {
      return "Closing time must be later than opening time.";
    }

    const duplicateCode = branches.some(
      (branch) =>
        branch.code?.toLowerCase() === form.code.trim().toLowerCase() &&
        branch._id !== editingBranch?._id
    );

    if (duplicateCode) {
      return "This branch code is already being used.";
    }

    const duplicatePhone = branches.some(
      (branch) =>
        branch.phone === form.phone.trim() &&
        branch._id !== editingBranch?._id
    );

    if (duplicatePhone) {
      return "This phone number is already assigned to another branch.";
    }

    return "";
  };

  const saveBranch = async (event) => {
    event.preventDefault();

    const error = validateForm();

    if (error) {
      setFormError(error);
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      manager: form.manager.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
    };

    try {
      setSaving(true);
      setFormError("");

      if (editingBranch) {
        await updateBranch(editingBranch._id, payload);
      } else {
        await createBranch(payload);
      }

      await loadBranches();

      setShowForm(false);
      setEditingBranch(null);
      setForm(EMPTY_FORM);
    } catch (error) {
      setFormError(
        getErrorMessage(error, "Unable to save branch. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleBranchStatus = async (branch) => {
    const newStatus =
      branch.status === "Active" ? "Inactive" : "Active";

    try {
      setStatusUpdating(branch._id);
      setPageError("");

      const response = await updateBranchStatus(branch._id, newStatus);

      const updatedBranch = response.branch;

      setBranches((current) =>
        current.map((item) =>
          item._id === branch._id
            ? { ...item, ...updatedBranch }
            : item
        )
      );

      setViewingBranch((current) =>
        current?._id === branch._id
          ? { ...current, ...updatedBranch }
          : current
      );
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Unable to update branch status.")
      );
    } finally {
      setStatusUpdating(null);
    }
  };

  const exportCSV = () => {
    const headers = [
      "Branch Name",
      "Branch Code",
      "Type",
      "Manager",
      "Phone",
      "Email",
      "Address",
      "City",
      "State",
      "PIN Code",
      "Opening Time",
      "Closing Time",
      "Working Days",
      "Employees",
      "Status",
    ];

    const rows = filteredBranches.map((branch) => [
      branch.name,
      branch.code,
      branch.type,
      branch.manager,
      branch.phone,
      branch.email,
      branch.address,
      branch.city,
      branch.state,
      branch.pinCode,
      branch.openingTime,
      branch.closingTime,
      (branch.workingDays || []).join(" "),
      branch.employees || 0,
      branch.status,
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
    link.download = "salon-branches.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
  <div className="branches-page">
    <div className="page-breadcrumb">
      <span>Configuration</span>
      <span className="breadcrumb-separator">/</span>
      <span className="current">Branch Management</span>
    </div>

    <div className="branches-header">
        <div>
          <h1>Branch Management</h1>
          <p>Manage your salon locations and branch operations.</p>
        </div>

        <div className="branches-header-actions">
          <button className="branches-export-btn" onClick={exportCSV}>
            Export CSV
          </button>

          <button className="branches-add-btn" onClick={openNewBranch}>
            <Plus size={17} />
            Add Branch
          </button>
        </div>
      </div>

      {pageError && (
        <div className="branches-form-error">
          {pageError}
          <button onClick={loadBranches}>Retry</button>
        </div>
      )}

      <div className="branches-stats-grid">
        <div className="branches-stat-card">
          <div className="branches-stat-icon maroon">
            <Building2 size={21} />
          </div>
          <div>
            <span>Total Branches</span>
            <h2>{stats.total}</h2>
            <small>Registered locations</small>
          </div>
        </div>

        <div className="branches-stat-card">
          <div className="branches-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Active Branches</span>
            <h2>{stats.active}</h2>
            <small>Currently operational</small>
          </div>
        </div>

        <div className="branches-stat-card">
          <div className="branches-stat-icon red">
            <Power size={21} />
          </div>
          <div>
            <span>Inactive Branches</span>
            <h2>{stats.inactive}</h2>
            <small>Currently disabled</small>
          </div>
        </div>

        <div className="branches-stat-card">
          <div className="branches-stat-icon gold">
            <Users size={21} />
          </div>
          <div>
            <span>Branch Employees</span>
            <h2>{stats.employees}</h2>
            <small>Across active branches</small>
          </div>
        </div>
      </div>

      <div className="branches-toolbar">
        <div className="branches-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search branch, code, city or manager..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
        >
          <option value="All">All Branch Types</option>
          <option value="Hair">Hair</option>
          <option value="Beauty">Beauty</option>
          <option value="Spa">Spa</option>
          <option value="Unisex">Unisex</option>
        </select>
      </div>

      <div className="branches-grid">
        {loading ? (
          <div className="branches-empty">
            <Building2 size={35} />
            <strong>Loading branches...</strong>
          </div>
        ) : (
          <>
            {filteredBranches.map((branch) => (
              <div className="branch-card" key={branch._id}>
                <div className="branch-card-top">
                  <div className="branch-card-icon">
                    <Building2 size={22} />
                  </div>

                  <span
                    className={`branch-status ${
                      branch.status === "Active" ? "active" : "inactive"
                    }`}
                  >
                    {branch.status}
                  </span>
                </div>

                <div className="branch-card-title">
                  <h3>{branch.name}</h3>
                  <span>{branch.code}</span>
                </div>

                <div className="branch-type">
                  <Scissors size={14} />
                  {branch.type} Salon
                </div>

                <div className="branch-info-list">
                  <div>
                    <MapPin size={16} />
                    <span>
                      {branch.address}, {branch.city}
                    </span>
                  </div>

                  <div>
                    <Phone size={16} />
                    <span>{branch.phone}</span>
                  </div>

                  <div>
                    <Users size={16} />
                    <span>Manager: {branch.manager}</span>
                  </div>

                  <div>
                    <Clock size={16} />
                    <span>
                      {formatTime(branch.openingTime)} –{" "}
                      {formatTime(branch.closingTime)}
                    </span>
                  </div>
                </div>

                <div className="branch-card-footer">
                  <div className="branch-employee-count">
                    <Users size={15} />
                    <strong>{branch.employees || 0}</strong>
                    <span>Employees</span>
                  </div>

                  <div className="branch-card-actions">
                    <button
                      title="View details"
                      onClick={() => setViewingBranch(branch)}
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      title="Edit branch"
                      onClick={() => openEditBranch(branch)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      title={
                        branch.status === "Active"
                          ? "Deactivate branch"
                          : "Activate branch"
                      }
                      disabled={statusUpdating === branch._id}
                      onClick={() => toggleBranchStatus(branch)}
                    >
                      <Power size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredBranches.length === 0 && (
              <div className="branches-empty">
                <Building2 size={35} />
                <strong>No branches found</strong>
                <span>Try changing your search or filters.</span>
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <div className="branches-modal-overlay" onClick={closeForm}>
          <div
            className="branches-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="branches-modal-header">
              <div>
                <h2>{editingBranch ? "Edit Branch" : "Add New Branch"}</h2>
                <p>
                  {editingBranch
                    ? "Update the branch information."
                    : "Enter the details of your new salon location."}
                </p>
              </div>

              <button onClick={closeForm} disabled={saving}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveBranch}>
              <div className="branches-modal-body">
                {formError && (
                  <div className="branches-form-error">{formError}</div>
                )}

                <h4>Basic Information</h4>

                <div className="branches-form-grid">
                  <label>
                    Branch Name *
                    <input
                      value={form.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      placeholder="e.g. Bangalore Main Branch"
                    />
                  </label>

                  <label>
                    Branch Code *
                    <input
                      value={form.code}
                      onChange={(event) =>
                        updateField("code", event.target.value)
                      }
                      placeholder="e.g. BLR-001"
                    />
                  </label>

                  <label>
                    Branch Type *
                    <select
                      value={form.type}
                      onChange={(event) =>
                        updateField("type", event.target.value)
                      }
                    >
                      <option>Unisex</option>
                      <option>Hair</option>
                      <option>Beauty</option>
                      <option>Spa</option>
                    </select>
                  </label>

                  <label>
                    Branch Manager *
                    <input
                      value={form.manager}
                      onChange={(event) =>
                        updateField("manager", event.target.value)
                      }
                      placeholder="Manager name"
                    />
                  </label>

                  <label>
                    Phone Number *
                    <input
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(event) =>
                        updateField(
                          "phone",
                          event.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      placeholder="10-digit phone number"
                    />
                  </label>

                  <label>
                    Email Address *
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      placeholder="branch@example.com"
                    />
                  </label>
                </div>

                <h4>Address Information</h4>

                <div className="branches-form-grid">
                  <label className="full">
                    Street Address *
                    <input
                      value={form.address}
                      onChange={(event) =>
                        updateField("address", event.target.value)
                      }
                      placeholder="Street, area or locality"
                    />
                  </label>

                  <label>
                    City *
                    <input
                      value={form.city}
                      onChange={(event) =>
                        updateField("city", event.target.value)
                      }
                      placeholder="City"
                    />
                  </label>

                  <label>
                    State *
                    <input
                      value={form.state}
                      onChange={(event) =>
                        updateField("state", event.target.value)
                      }
                      placeholder="State"
                    />
                  </label>

                  <label>
                    PIN Code *
                    <input
                      inputMode="numeric"
                      maxLength={6}
                      value={form.pinCode}
                      onChange={(event) =>
                        updateField(
                          "pinCode",
                          event.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder="6-digit PIN code"
                    />
                  </label>
                </div>

                <h4>Working Hours</h4>

                <div className="branches-form-grid">
                  <label>
                    Opening Time *
                    <input
                      type="time"
                      value={form.openingTime}
                      onChange={(event) =>
                        updateField("openingTime", event.target.value)
                      }
                    />
                  </label>

                  <label>
                    Closing Time *
                    <input
                      type="time"
                      value={form.closingTime}
                      onChange={(event) =>
                        updateField("closingTime", event.target.value)
                      }
                    />
                  </label>
                </div>

                <div className="branches-working-days">
                  <span>Working Days *</span>
                  <div>
                    {WEEKDAYS.map((day) => (
                      <button
                        type="button"
                        key={day}
                        className={
                          form.workingDays.includes(day) ? "selected" : ""
                        }
                        onClick={() => toggleWorkingDay(day)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="branches-modal-footer">
                <button
                  type="button"
                  className="branches-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="branches-save-btn"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving
                    ? "Saving..."
                    : editingBranch
                      ? "Save Changes"
                      : "Create Branch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingBranch && (
        <div
          className="branches-modal-overlay"
          onClick={() => setViewingBranch(null)}
        >
          <div
            className="branches-modal branches-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="branches-modal-header">
              <div>
                <h2>Branch Details</h2>
                <p>Complete information about this salon location.</p>
              </div>

              <button onClick={() => setViewingBranch(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="branches-modal-body">
              <div className="branch-details-title">
                <div className="branch-card-icon">
                  <Building2 size={24} />
                </div>

                <div>
                  <h3>{viewingBranch.name}</h3>
                  <span>{viewingBranch.code}</span>
                </div>

                <span
                  className={`branch-status ${
                    viewingBranch.status === "Active" ? "active" : "inactive"
                  }`}
                >
                  {viewingBranch.status}
                </span>
              </div>

              <div className="branch-details-grid">
                <div>
                  <span>Branch Type</span>
                  <strong>{viewingBranch.type}</strong>
                </div>

                <div>
                  <span>Branch Manager</span>
                  <strong>{viewingBranch.manager}</strong>
                </div>

                <div>
                  <span>Phone</span>
                  <strong>{viewingBranch.phone}</strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>{viewingBranch.email}</strong>
                </div>

                <div>
                  <span>City</span>
                  <strong>{viewingBranch.city}</strong>
                </div>

                <div>
                  <span>State</span>
                  <strong>{viewingBranch.state}</strong>
                </div>

                <div>
                  <span>PIN Code</span>
                  <strong>{viewingBranch.pinCode}</strong>
                </div>

                <div>
                  <span>Employees</span>
                  <strong>{viewingBranch.employees || 0}</strong>
                </div>

                <div>
                  <span>Opening Time</span>
                  <strong>{formatTime(viewingBranch.openingTime)}</strong>
                </div>

                <div>
                  <span>Closing Time</span>
                  <strong>{formatTime(viewingBranch.closingTime)}</strong>
                </div>

                <div className="full">
                  <span>Address</span>
                  <strong>{viewingBranch.address}</strong>
                </div>

                <div className="full">
                  <span>Working Days</span>
                  <strong>
                    {(viewingBranch.workingDays || []).join(", ")}
                  </strong>
                </div>

                <div className="full">
                  <span>Created On</span>
                  <strong>{formatDate(viewingBranch.createdAt)}</strong>
                </div>
              </div>

              <button
                className="branch-details-status-btn"
                disabled={statusUpdating === viewingBranch._id}
                onClick={() => toggleBranchStatus(viewingBranch)}
              >
                <Power size={16} />
                {statusUpdating === viewingBranch._id
                  ? "Updating..."
                  : viewingBranch.status === "Active"
                    ? "Deactivate Branch"
                    : "Activate Branch"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}