
import {
  Store,
  Plus,
  Search,
  Pencil,
  Power,
  MapPin,
  Users,
  Building2,
} from "lucide-react";
import "./Salons.css";

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`salons-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

export default function Salons({
  data,
  search,
  setSearch,
  openModal,
  toggleStatus,
}) {
  const salons = data?.salons || [];

  const filteredSalons = salons.filter((salon) => {
    const searchValue = search.toLowerCase();

    return [
      salon.name,
      salon.owner,
      salon.email,
      salon.phone,
      salon.city,
      salon.id,
      salon.plan,
      salon.status,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  const activeCount = salons.filter(
    (salon) => salon.status === "Active"
  ).length;

  const trialCount = salons.filter(
    (salon) => salon.status === "Trial"
  ).length;

  const suspendedCount = salons.filter(
    (salon) => salon.status === "Suspended"
  ).length;

  const totalBranches = salons.reduce(
    (total, salon) => total + Number(salon.branches || 0),
    0
  );

  const handleCreate = () => {
    openModal("salon", {
      status: "Active",
      branches: 1,
    });
  };

  const handleEdit = (salon) => {
    openModal("salon", salon);
  };

  const handleStatus = (salon) => {
    const nextStatus =
      salon.status === "Active" ? "Suspended" : "Active";

    const confirmed = window.confirm(
      `${nextStatus === "Suspended" ? "Suspend" : "Activate"} ${salon.name}?`
    );

    if (confirmed) {
      toggleStatus("salons", salon.id, nextStatus);
    }
  };

  return (
    <div className="salons-page">
      {/* Page heading */}
      <div className="salons-page-heading">
        <div>
          <span className="salons-eyebrow">PLATFORM MANAGEMENT</span>
          <h2>Salon Management</h2>
          <p>
            Register, manage and monitor all salons using your platform.
          </p>
        </div>

        <button className="salons-primary-btn" onClick={handleCreate}>
          <Plus size={18} />
          Add New Salon
        </button>
      </div>

      {/* Summary cards */}
      <div className="salons-summary-grid">
        <div className="salons-summary-card">
          <div className="salons-summary-icon">
            <Store size={20} />
          </div>
          <div>
            <span>Total Salons</span>
            <strong>{salons.length}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon success">
            <Users size={20} />
          </div>
          <div>
            <span>Active Salons</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon warning">
            <Building2 size={20} />
          </div>
          <div>
            <span>Trial Salons</span>
            <strong>{trialCount}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon danger">
            <Power size={20} />
          </div>
          <div>
            <span>Suspended Salons</span>
            <strong>{suspendedCount}</strong>
          </div>
        </div>

        <div className="salons-summary-card">
          <div className="salons-summary-icon">
            <MapPin size={20} />
          </div>
          <div>
            <span>Total Branches</span>
            <strong>{totalBranches}</strong>
          </div>
        </div>
      </div>

      {/* Salon list */}
      <section className="salons-panel">
        <div className="salons-panel-heading">
          <div>
            <h3>Registered Salons</h3>
            <p>All salon businesses registered on the platform</p>
          </div>

          <span className="salons-record-count">
            {filteredSalons.length} records
          </span>
        </div>

        {/* Search */}
        <div className="salons-toolbar">
          <div className="salons-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by salon, owner, email, city or plan..."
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

        {/* Table */}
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
              {filteredSalons.length > 0 ? (
                filteredSalons.map((salon) => (
                  <tr key={salon.id}>
                    <td>
                      <div className="salons-name-cell">
                        <div className="salons-avatar">
                          <Store size={18} />
                        </div>
                        <div>
                          <strong>{salon.name}</strong>
                          <small>{salon.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="salons-owner">
                        {salon.owner || "—"}
                      </span>
                    </td>

                    <td>
                      <div className="salons-contact">
                        <span>{salon.email || "—"}</span>
                        <small>{salon.phone || "No phone"}</small>
                      </div>
                    </td>

                    <td>
                      <div className="salons-location">
                        <MapPin size={14} />
                        {salon.city || "—"}
                      </div>
                    </td>

                    <td>
                      <span className="salons-branch-count">
                        {salon.branches || 0}
                      </span>
                    </td>

                    <td>
                      <span className="salons-plan">
                        {salon.plan || "Not assigned"}
                      </span>
                    </td>

                    <td>
                      <StatusBadge status={salon.status} />
                    </td>

                    <td>
                      <div className="salons-actions">
                        <button
                          type="button"
                          className="salons-action-btn edit"
                          title="Edit salon"
                          onClick={() => handleEdit(salon)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className={`salons-action-btn ${
                            salon.status === "Active"
                              ? "suspend"
                              : "activate"
                          }`}
                          title={
                            salon.status === "Active"
                              ? "Suspend salon"
                              : "Activate salon"
                          }
                          onClick={() => handleStatus(salon)}
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="salons-empty">
                      <Store size={30} />
                      <strong>No salons found</strong>
                      <span>
                        {search
                          ? "Try another search term."
                          : "Add your first salon to get started."}
                      </span>

                      {!search && (
                        <button
                          className="salons-primary-btn"
                          onClick={handleCreate}
                        >
                          <Plus size={16} />
                          Add New Salon
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
