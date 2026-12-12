
import { useEffect, useMemo, useState } from "react";

import {
  Users,
  Plus,
  Search,
  Pencil,
  Power,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  X,
  Loader2,
  Phone,
} from "lucide-react";

import {
  getAllOwners,
  createOwner,
  updateOwner,
  updateOwnerStatus,
  deleteOwner as deleteOwnerApi,
} from "../../../services/adminService";

import "./Admins.css";

function StatusBadge({ status }) {
  const normalizedStatus = String(status || "unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`admins-status ${normalizedStatus}`}>
      {status || "Unknown"}
    </span>
  );
}

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

export default function Admins() {
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // =====================================
  // FETCH OWNERS
  // =====================================

  const fetchOwners = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllOwners();

      setOwners(response.owners || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load owners."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  // =====================================
  // SEARCH AND COUNTS
  // =====================================

  const filteredOwners = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return owners;

    return owners.filter((owner) =>
      [
        owner.name,
        owner.email,
        owner.phone,
        owner.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchValue)
      )
    );
  }, [owners, search]);

  const activeOwners = owners.filter(
    (owner) => owner.status === "active"
  ).length;

  const inactiveOwners = owners.filter(
    (owner) => owner.status === "inactive"
  ).length;

  // =====================================
  // MODAL
  // =====================================

  const openCreateModal = () => {
    setEditingOwner(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (owner) => {
    setEditingOwner(owner);

    setForm({
      name: owner.name || "",
      email: owner.email || "",
      phone: owner.phone || "",
      password: "",
    });

    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingOwner(null);
    setForm(emptyForm);
    setError("");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================
  // CREATE / UPDATE OWNER
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const ownerData = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      };

      if (!editingOwner && !form.password) {
        setError("Password is required for a new owner.");
        return;
      }

      if (form.password) {
        ownerData.password = form.password;
      }

      if (editingOwner) {
        await updateOwner(editingOwner._id, ownerData);
      } else {
        await createOwner(ownerData);
      }

      setModalOpen(false);
      setEditingOwner(null);
      setForm(emptyForm);

      await fetchOwners();
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // ACTIVATE / DEACTIVATE
  // =====================================

  const handleStatus = async (owner) => {
    const nextStatus =
      owner.status === "active" ? "inactive" : "active";

    const action =
      nextStatus === "inactive" ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${owner.name}'s account?`
    );

    if (!confirmed) return;

    try {
      await updateOwnerStatus(owner._id, nextStatus);
      await fetchOwners();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to update owner status."
      );
    }
  };

  // =====================================
  // DELETE OWNER
  // =====================================

  const handleDelete = async (owner) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${owner.name}'s owner account?`
    );

    if (!confirmed) return;

    try {
      await deleteOwnerApi(owner._id);
      await fetchOwners();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete owner."
      );
    }
  };

  return (
    <div className="admins-page">
      {/* PAGE HEADING */}

      <div className="admins-page-heading">
        <div>
          <span className="admins-eyebrow">
            OWNER MANAGEMENT
          </span>

          <h2>Owner Management</h2>

          <p>Create and manage salon owner accounts.</p>
        </div>

        <button
          className="admins-primary-btn"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Create Owner
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="admins-summary-grid">
        <div className="admins-summary-card">
          <div className="admins-summary-icon">
            <Users size={20} />
          </div>

          <div>
            <span>Total Owners</span>
            <strong>{owners.length}</strong>
          </div>
        </div>

        <div className="admins-summary-card">
          <div className="admins-summary-icon success">
            <UserCheck size={20} />
          </div>

          <div>
            <span>Active Owners</span>
            <strong>{activeOwners}</strong>
          </div>
        </div>

        <div className="admins-summary-card">
          <div className="admins-summary-icon danger">
            <UserX size={20} />
          </div>

          <div>
            <span>Inactive Owners</span>
            <strong>{inactiveOwners}</strong>
          </div>
        </div>
      </div>

      {/* OWNER TABLE */}

      <section className="admins-panel">
        <div className="admins-panel-heading">
          <div>
            <h3>Registered Owners</h3>
            <p>
              All salon owner accounts registered on the platform
            </p>
          </div>

          <span className="admins-record-count">
            {filteredOwners.length} records
          </span>
        </div>

        <div className="admins-toolbar">
          <div className="admins-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by owner name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="admins-table-wrap">
          <table className="admins-table">
            <thead>
              <tr>
                <th>OWNER</th>
                <th>EMAIL ADDRESS</th>
                <th>BUSINESSES</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">
                    <div className="admins-empty">
                      <Loader2 size={26} className="animate-spin" />
                      <span>Loading owners...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredOwners.length > 0 ? (
                filteredOwners.map((owner) => (
                  <tr key={owner._id}>
                    <td>
                      <div className="admins-name-cell">
                        <div className="admins-avatar">
                          {owner.name
                            ? owner.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "OW"}
                        </div>

                        <div>
                          <strong>
                            {owner.name || "Unnamed owner"}
                          </strong>

                          <small>
                            {owner.phone || "No phone number"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="admins-email">
                        <Mail size={14} />
                        <span>{owner.email || "—"}</span>
                      </div>
                    </td>

                    <td>
                      <strong>{owner.businessCount || 0}</strong>
                    </td>

                    <td>
                      <StatusBadge status={owner.status} />
                    </td>

                    <td>
                      <div className="admins-actions">
                        <button
                          type="button"
                          className="admins-action-btn edit"
                          title="Edit owner"
                          onClick={() => openEditModal(owner)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className={`admins-action-btn ${
                            owner.status === "active"
                              ? "deactivate"
                              : "activate"
                          }`}
                          title={
                            owner.status === "active"
                              ? "Deactivate owner"
                              : "Activate owner"
                          }
                          onClick={() => handleStatus(owner)}
                        >
                          <Power size={16} />
                        </button>

                        <button
                          type="button"
                          className="admins-action-btn delete"
                          title="Delete owner"
                          onClick={() => handleDelete(owner)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    <div className="admins-empty">
                      <Users size={30} />

                      <strong>No owners found</strong>

                      <span>
                        {search
                          ? "Try another search term."
                          : "Create an owner account to get started."}
                      </span>

                      {!search && (
                        <button
                          className="admins-primary-btn"
                          onClick={openCreateModal}
                        >
                          <Plus size={16} />
                          Create Owner
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!loading && error && !modalOpen && (
          <p className="admins-error">{error}</p>
        )}
      </section>

      {/* CREATE / EDIT MODAL */}

      {modalOpen && (
        <div
          className="owner-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="owner-modal">
            <div className="owner-modal-header">
              <div>
                <span className="admins-eyebrow">
                  OWNER MANAGEMENT
                </span>

                <h3>
                  {editingOwner ? "Edit Owner" : "Create Owner"}
                </h3>

                <p>
                  {editingOwner
                    ? "Update the owner's account information."
                    : "Add a new salon owner to your platform."}
                </p>
              </div>

              <button
                type="button"
                className="owner-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="owner-form-group">
                <label>Owner Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleInputChange}
                  placeholder="Enter owner name"
                  required
                />
              </div>

              <div className="owner-form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="owner-form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="owner-form-group">
                <label>
                  Password {editingOwner ? "(Optional)" : "*"}
                </label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleInputChange}
                  placeholder={
                    editingOwner
                      ? "Leave blank to keep current password"
                      : "Enter password (minimum 8 characters)"
                  }
                  minLength={8}
                  required={!editingOwner}
                />
              </div>

              {error && (
                <p className="admins-error">{error}</p>
              )}

              <div className="owner-modal-actions">
                <button
                  type="button"
                  className="owner-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admins-primary-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    editingOwner ? "Save Changes" : "Create Owner"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
