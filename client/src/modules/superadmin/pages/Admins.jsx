
import {
  Users,
  Plus,
  Search,
  Pencil,
  Power,
  ShieldCheck,
  UserCheck,
  UserX,
  Store,
  Mail,
} from "lucide-react";
import "./Admins.css";

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`admins-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

export default function Admins({
  data,
  search,
  setSearch,
  openModal,
  toggleStatus,
}) {
  const admins = data?.admins || [];
  const salons = data?.salons || [];

  const getSalonName = (salonId) => {
    return salons.find((salon) => salon.id === salonId)?.name || "Unknown salon";
  };

  const filteredAdmins = admins.filter((admin) => {
    const searchValue = search.toLowerCase();
    const salonName = getSalonName(admin.salon);

    return [
      admin.id,
      admin.name,
      admin.email,
      admin.role,
      admin.status,
      salonName,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  const activeAdmins = admins.filter(
    (admin) => admin.status === "Active"
  ).length;

  const inactiveAdmins = admins.filter(
    (admin) => admin.status === "Inactive"
  ).length;

  const owners = admins.filter(
    (admin) => admin.role === "Salon Owner"
  ).length;

  const managers = admins.filter(
    (admin) =>
      admin.role === "Manager" || admin.role === "Branch Manager"
  ).length;

  const handleCreate = () => {
    openModal("admin", {
      role: "Salon Owner",
      status: "Active",
    });
  };

  const handleEdit = (admin) => {
    openModal("admin", admin);
  };

  const handleStatus = (admin) => {
    const nextStatus =
      admin.status === "Active" ? "Inactive" : "Active";

    const confirmed = window.confirm(
      `${nextStatus === "Inactive" ? "Deactivate" : "Activate"} ${admin.name}'s account?`
    );

    if (confirmed) {
      toggleStatus("admins", admin.id, nextStatus);
    }
  };

  return (
    <div className="admins-page">
      {/* Page heading */}
      <div className="admins-page-heading">
        <div>
          <span className="admins-eyebrow">ACCESS MANAGEMENT</span>
          <h2>Admin Management</h2>
          <p>
            Create and manage administrator accounts for registered salons.
          </p>
        </div>

        <button className="admins-primary-btn" onClick={handleCreate}>
          <Plus size={18} />
          Create Admin
        </button>
      </div>

      {/* Summary cards */}
      <div className="admins-summary-grid">
        <div className="admins-summary-card">
          <div className="admins-summary-icon">
            <Users size={20} />
          </div>
          <div>
            <span>Total Admins</span>
            <strong>{admins.length}</strong>
          </div>
        </div>

        <div className="admins-summary-card">
          <div className="admins-summary-icon success">
            <UserCheck size={20} />
          </div>
          <div>
            <span>Active Admins</span>
            <strong>{activeAdmins}</strong>
          </div>
        </div>

        <div className="admins-summary-card">
          <div className="admins-summary-icon danger">
            <UserX size={20} />
          </div>
          <div>
            <span>Inactive Admins</span>
            <strong>{inactiveAdmins}</strong>
          </div>
        </div>

        <div className="admins-summary-card">
          <div className="admins-summary-icon warning">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span>Salon Owners</span>
            <strong>{owners}</strong>
          </div>
        </div>

        <div className="admins-summary-card">
          <div className="admins-summary-icon">
            <Store size={20} />
          </div>
          <div>
            <span>Managers</span>
            <strong>{managers}</strong>
          </div>
        </div>
      </div>

      {/* Admin table */}
      <section className="admins-panel">
        <div className="admins-panel-heading">
          <div>
            <h3>Registered Administrators</h3>
            <p>All administrator accounts across registered salons</p>
          </div>

          <span className="admins-record-count">
            {filteredAdmins.length} records
          </span>
        </div>

        {/* Search */}
        <div className="admins-toolbar">
          <div className="admins-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, email, role or salon..."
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
        <div className="admins-table-wrap">
          <table className="admins-table">
            <thead>
              <tr>
                <th>Administrator</th>
                <th>Email Address</th>
                <th>Assigned Salon</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAdmins.length > 0 ? (
                filteredAdmins.map((admin) => (
                  <tr key={admin.id}>
                    <td>
                      <div className="admins-name-cell">
                        <div className="admins-avatar">
                          {admin.name
                            ? admin.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "AD"}
                        </div>

                        <div>
                          <strong>{admin.name || "Unnamed admin"}</strong>
                          <small>{admin.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="admins-email">
                        <Mail size={14} />
                        <span>{admin.email || "—"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="admins-salon">
                        <Store size={14} />
                        <span>{getSalonName(admin.salon)}</span>
                      </div>
                    </td>

                    <td>
                      <span className="admins-role">
                        {admin.role || "Not assigned"}
                      </span>
                    </td>

                    <td>
                      <StatusBadge status={admin.status} />
                    </td>

                    <td>
                      <div className="admins-actions">
                        <button
                          type="button"
                          className="admins-action-btn edit"
                          title="Edit administrator"
                          onClick={() => handleEdit(admin)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className={`admins-action-btn ${
                            admin.status === "Active"
                              ? "deactivate"
                              : "activate"
                          }`}
                          title={
                            admin.status === "Active"
                              ? "Deactivate administrator"
                              : "Activate administrator"
                          }
                          onClick={() => handleStatus(admin)}
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="admins-empty">
                      <Users size={30} />
                      <strong>No administrators found</strong>
                      <span>
                        {search
                          ? "Try another search term."
                          : "Create an administrator account to get started."}
                      </span>

                      {!search && (
                        <button
                          className="admins-primary-btn"
                          onClick={handleCreate}
                        >
                          <Plus size={16} />
                          Create Admin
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

      <div className="admins-info-note">
        <ShieldCheck size={18} />
        <p>
          <strong>Account management:</strong> These are demo administrator
          records. Actual login credentials, password setup, and access
          enforcement will be implemented during the backend phase.
        </p>
      </div>
    </div>
  );
}
