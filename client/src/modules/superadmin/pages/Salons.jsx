
import { useEffect, useState } from "react";
import {
  Store,
  Search,
  Eye,
  Power,
  MapPin,
  Users,
  Building2,
  RefreshCw,
  X,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  getAllBusinesses,
  getBusinessDetails,
  suspendBusiness,
  reactivateBusiness,
  updateBusiness,
  deleteBusiness,
} from "../../../services/adminService";

import "./Salons.css";

// =====================================
// STATUS BADGE
// =====================================

function StatusBadge({ status }) {
  const labels = {
    active: "Active",
    pending: "Pending",
    rejected: "Rejected",
    suspended: "Suspended",
  };

  const value = String(status || "unknown").toLowerCase();
  const className = value.replaceAll(" ", "-");

  return (
    <span className={`salons-status ${className}`}>
      {labels[value] || status || "Unknown"}
    </span>
  );
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function Salons({ search = "", setSearch }) {
  const [salons, setSalons] = useState([]);

  const [counts, setCounts] = useState({
    total: 0,
    active: 0,
    pending: 0,
    rejected: 0,
    suspended: 0,
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [deleteLoading, setDeleteLoading] = useState("");
  const [error, setError] = useState("");

  // View modal
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Edit modal
  const [editingSalon, setEditingSalon] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editSaving, setEditSaving] = useState(false);

  // =====================================
  // LOAD SALONS
  // =====================================

  const loadSalons = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllBusinesses({
        search: search.trim(),
        page: 1,
        limit: 100,
      });

      setSalons(response.businesses || []);

      setCounts(
        response.counts || {
          total: 0,
          active: 0,
          pending: 0,
          rejected: 0,
          suspended: 0,
        }
      );
    } catch (err) {
      console.error("Load salons error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load registered salons."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSalons();
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // =====================================
  // VIEW BUSINESS DETAILS
  // =====================================

  const handleViewDetails = async (salon) => {
    try {
      setDetailsLoading(true);
      setSelectedSalon({ ...salon, branchesList: [] });

      const response = await getBusinessDetails(salon._id);

      setSelectedSalon({
        ...response.business,
        branchesList: response.branches || [],
      });
    } catch (err) {
      console.error("Business details error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to load business details."
      );

      setSelectedSalon(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  // =====================================
  // EDIT BUSINESS
  // =====================================

  const handleEdit = (salon) => {
    setEditingSalon(salon);

    setEditForm({
      name: salon.name || "",
      businessType: salon.businessType || "",
      email: salon.email || "",
      phone: salon.phone || "",
      address: salon.address || "",
      city: salon.city || "",
      state: salon.state || "",
      pincode: salon.pincode || "",
    });
  };

  // Handle edit input changes
  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save edited business
  const handleEditSubmit = async (event) => {
    event.preventDefault();

    if (!editingSalon) return;

    try {
      setEditSaving(true);

      await updateBusiness(editingSalon._id, editForm);

      alert("Salon details updated successfully!");

      setEditingSalon(null);
      setEditForm({});

      await loadSalons();

      if (selectedSalon?._id === editingSalon._id) {
        setSelectedSalon(null);
      }
    } catch (err) {
      console.error("Update salon error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to update salon details."
      );
    } finally {
      setEditSaving(false);
    }
  };

  // =====================================
  // DELETE BUSINESS
  // =====================================

  const handleDelete = async (salon) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${salon.name}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleteLoading(salon._id);

      await deleteBusiness(salon._id);

      alert("Salon deleted successfully!");

      if (selectedSalon?._id === salon._id) {
        setSelectedSalon(null);
      }

      if (editingSalon?._id === salon._id) {
        setEditingSalon(null);
      }

      await loadSalons();
    } catch (err) {
      console.error("Delete salon error:", err);

      alert(
        err.response?.data?.message ||
          "Unable to delete this salon."
      );
    } finally {
      setDeleteLoading("");
    }
  };

  // =====================================
  // SUSPEND / REACTIVATE BUSINESS
  // =====================================

  const handleStatus = async (salon) => {
    const isActive = salon.status === "active";

    const action = isActive ? "suspend" : "reactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        isActive ? "suspend" : "reactivate"
      } ${salon.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(salon._id);

      if (isActive) {
        await suspendBusiness(salon._id);
      } else {
        await reactivateBusiness(salon._id);
      }

      await loadSalons();

      if (selectedSalon?._id === salon._id) {
        setSelectedSalon(null);
      }
    } catch (err) {
      console.error("Business status update error:", err);

      alert(
        err.response?.data?.message ||
          `Unable to ${action} this business.`
      );
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // SUMMARY
  // =====================================

  const totalBranches = salons.reduce(
    (total, salon) =>
      total + Number(salon.branchCount || 0),
    0
  );

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="salons-page">

      {/* PAGE HEADING */}

      <div className="salons-page-heading">
        <div>
          <span className="salons-eyebrow">
            PLATFORM MANAGEMENT
          </span>

          <h2>Salon Management</h2>

          <p>
            Register, manage and monitor all salons using your platform.
          </p>
        </div>

        <button
          type="button"
          className="salons-primary-btn"
          onClick={loadSalons}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="salons-error">
          {error}

          <button type="button" onClick={loadSalons}>
            Try again
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="salons-summary-grid">

        <div className="salons-summary-card">
          <div className="salons-summary-icon">
            <Store size={20} />
          </div>

          <div>
            <span>Total Salons</span>
            <strong>{counts.total}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon success">
            <Users size={20} />
          </div>

          <div>
            <span>Active Salons</span>
            <strong>{counts.active}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon warning">
            <Building2 size={20} />
          </div>

          <div>
            <span>Pending Salons</span>
            <strong>{counts.pending}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon danger">
            <Power size={20} />
          </div>

          <div>
            <span>Suspended Salons</span>
            <strong>{counts.suspended}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon">
            <MapPin size={20} />
          </div>

          <div>
            <span>Branches Loaded</span>
            <strong>{totalBranches}</strong>
          </div>
        </div>

      </div>

      {/* SALON LIST */}

      <section className="salons-panel">

        <div className="salons-panel-heading">
          <div>
            <h3>Registered Salons</h3>

            <p>
              All salon businesses registered on the platform
            </p>
          </div>

          <span className="salons-record-count">
            {salons.length} records
          </span>
        </div>

        {/* SEARCH */}

        <div className="salons-toolbar">
          <div className="salons-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by salon, owner, email or city..."
              value={search}
              onChange={(event) =>
                setSearch?.(event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch?.("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* TABLE */}

        <div className="salons-table-wrap">
          <table className="salons-table">

            <thead>
              <tr>
                <th>Salon</th>
                <th>Owner</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Branches</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8">
                    <div className="salons-empty">
                      Loading registered salons...
                    </div>
                  </td>
                </tr>
              ) : salons.length > 0 ? (

                salons.map((salon) => {
                  const owner = salon.owner || {};

                  return (
                    <tr key={salon._id}>

                      {/* SALON */}

                      <td>
                        <div className="salons-name-cell">
                          <div className="salons-avatar">
                            <Store size={18} />
                          </div>

                          <div>
                            <strong>{salon.name}</strong>
                            <small>{salon._id}</small>
                          </div>
                        </div>
                      </td>

                      {/* OWNER */}

                      <td>
                        <span className="salons-owner">
                          {owner.name || "—"}
                        </span>
                      </td>

                      {/* CONTACT */}

                      <td>
                        <div className="salons-contact">
                          <span>
                            {salon.email || owner.email || "—"}
                          </span>

                          <small>
                            {salon.phone || owner.phone || "No phone"}
                          </small>
                        </div>
                      </td>

                      {/* LOCATION */}

                      <td>
                        <div className="salons-location">
                          <MapPin size={14} />
                          {salon.city || "—"}
                        </div>
                      </td>

                      {/* BRANCHES */}

                      <td>
                        <span className="salons-branch-count">
                          {salon.branchCount || 0}
                        </span>
                      </td>

                      {/* PLAN */}

                      <td>
                        <div className="salons-plan">
                          {salon.subscription?.plan?.name ? (
                            <strong>
                              {salon.subscription.plan.name}
                            </strong>
                          ) : (
                            <span>Not assigned</span>
                          )}
                        </div>
                      </td>

                      {/* STATUS */}

                      <td>
                        <StatusBadge status={salon.status} />
                      </td>

                      {/* ACTIONS */}

                      <td>
                        <div className="salons-actions">

                          {/* VIEW */}

                          <button
                            type="button"
                            className="salons-action-btn view"
                            title="View salon details"
                            onClick={() =>
                              handleViewDetails(salon)
                            }
                          >
                            <Eye size={16} />
                          </button>

                          {/* EDIT */}

                          <button
                            type="button"
                            className="salons-action-btn edit"
                            title="Edit salon"
                            onClick={() => handleEdit(salon)}
                          >
                            <Pencil size={16} />
                          </button>

                          {/* SUSPEND / REACTIVATE */}

                          {(salon.status === "active" ||
                            salon.status === "suspended") && (
                            <button
                              type="button"
                              className={`salons-action-btn ${
                                salon.status === "active"
                                  ? "suspend"
                                  : "activate"
                              }`}
                              title={
                                salon.status === "active"
                                  ? "Suspend salon"
                                  : "Reactivate salon"
                              }
                              disabled={
                                actionLoading === salon._id
                              }
                              onClick={() =>
                                handleStatus(salon)
                              }
                            >
                              <Power size={16} />
                            </button>
                          )}

                          {/* DELETE */}

                          <button
                            type="button"
                            className="salons-action-btn delete"
                            title="Delete salon"
                            disabled={
                              deleteLoading === salon._id
                            }
                            onClick={() =>
                              handleDelete(salon)
                            }
                          >
                            {deleteLoading === salon._id ? (
                              <RefreshCw
                                size={16}
                                className="spinning"
                              />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })

              ) : (

                <tr>
                  <td colSpan="8">
                    <div className="salons-empty">
                      <Store size={30} />

                      <strong>No salons found</strong>

                      <span>
                        {search
                          ? "Try another search term."
                          : "No businesses have been registered yet."}
                      </span>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>
      </section>

      {/* =====================================
          EDIT SALON MODAL
      ===================================== */}

      {editingSalon && (
        <div
          className="sa-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !editSaving) {
              setEditingSalon(null);
            }
          }}
        >
          <div className="sa-modal salons-edit-modal">

            <div className="sa-modal-header">
              <div>
                <small>PLATFORM MANAGEMENT</small>
                <h2>Edit Salon</h2>
              </div>

              <button
                type="button"
                onClick={() => setEditingSalon(null)}
                disabled={editSaving}
                aria-label="Close edit form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>

              <div className="salons-edit-grid">

                <div className="salons-edit-field">
                  <label htmlFor="salon-name">
                    Salon Name
                  </label>

                  <input
                    id="salon-name"
                    name="name"
                    type="text"
                    value={editForm.name || ""}
                    onChange={handleEditChange}
                    maxLength={80}
                    required
                  />
                </div>

                <div className="salons-edit-field">
                  <label htmlFor="salon-type">
                    Business Type
                  </label>

                  <input
                    id="salon-type"
                    name="businessType"
                    type="text"
                    value={editForm.businessType || ""}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="salons-edit-field">
                  <label htmlFor="salon-email">
                    Email Address
                  </label>

                  <input
                    id="salon-email"
                    name="email"
                    type="email"
                    value={editForm.email || ""}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="salons-edit-field">
                  <label htmlFor="salon-phone">
                    Phone Number
                  </label>

                  <input
                    id="salon-phone"
                    name="phone"
                    type="tel"
                    value={editForm.phone || ""}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="salons-edit-field full-width">
                  <label htmlFor="salon-address">
                    Address
                  </label>

                  <input
                    id="salon-address"
                    name="address"
                    type="text"
                    value={editForm.address || ""}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="salons-edit-field">
                  <label htmlFor="salon-city">
                    City
                  </label>

                  <input
                    id="salon-city"
                    name="city"
                    type="text"
                    value={editForm.city || ""}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="salons-edit-field">
                  <label htmlFor="salon-state">
                    State
                  </label>

                  <input
                    id="salon-state"
                    name="state"
                    type="text"
                    value={editForm.state || ""}
                    onChange={handleEditChange}
                  />
                </div>

                <div className="salons-edit-field">
                  <label htmlFor="salon-pincode">
                    Pincode
                  </label>

                  <input
                    id="salon-pincode"
                    name="pincode"
                    type="text"
                    value={editForm.pincode || ""}
                    onChange={handleEditChange}
                  />
                </div>

              </div>

              <div className="salons-edit-actions">

                <button
                  type="button"
                  className="salons-cancel-btn"
                  onClick={() => setEditingSalon(null)}
                  disabled={editSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="salons-save-btn"
                  disabled={editSaving}
                >
                  {editSaving ? (
                    <>
                      <RefreshCw
                        size={15}
                        className="spinning"
                      />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* =====================================
          BUSINESS DETAILS MODAL
      ===================================== */}

      {selectedSalon && (
        <div
          className="sa-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedSalon(null);
            }
          }}
        >
          <div className="sa-modal">

            <div className="sa-modal-header">
              <div>
                <small>BUSINESS DETAILS</small>
                <h2>{selectedSalon.name}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSalon(null)}
                aria-label="Close details"
              >
                <X />
              </button>
            </div>

            {detailsLoading ? (
              <p>Loading business details...</p>
            ) : (
              <div className="salons-details">

                <p>
                  <strong>Business ID:</strong>{" "}
                  {selectedSalon._id}
                </p>

                <p>
                  <strong>Owner:</strong>{" "}
                  {selectedSalon.owner?.name || "—"}
                </p>

                <p>
                  <strong>Owner Email:</strong>{" "}
                  {selectedSalon.owner?.email || "—"}
                </p>

                <p>
                  <strong>Business Email:</strong>{" "}
                  {selectedSalon.email || "—"}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {selectedSalon.phone || "—"}
                </p>

                <p>
                  <strong>Business Type:</strong>{" "}
                  {selectedSalon.businessType || "—"}
                </p>

                <p>
                  <strong>Address:</strong>{" "}
                  {[
                    selectedSalon.address,
                    selectedSalon.city,
                    selectedSalon.state,
                    selectedSalon.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <StatusBadge status={selectedSalon.status} />
                </p>

                <p>
                  <strong>Registered:</strong>{" "}
                  {selectedSalon.createdAt
                    ? new Date(
                        selectedSalon.createdAt
                      ).toLocaleDateString()
                    : "—"}
                </p>

                {selectedSalon.rejectionReason && (
                  <p>
                    <strong>Rejection Reason:</strong>{" "}
                    {selectedSalon.rejectionReason}
                  </p>
                )}

                <div>
                  <strong>Branches</strong>

                  {selectedSalon.branchesList?.length ? (
                    selectedSalon.branchesList.map((branch) => (
                      <div
                        className="salons-branch-detail"
                        key={branch._id}
                      >
                        <strong>{branch.name}</strong>

                        <span>
                          {branch.city || "—"} ·{" "}
                          {branch.status || "—"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p>No branches registered.</p>
                  )}
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
