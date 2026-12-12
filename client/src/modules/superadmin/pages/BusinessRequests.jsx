
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  MapPin,
  Mail,
  Phone,
  CalendarDays,
  X,
  Check,
  Store,
  UserRound,
  FileText,
} from "lucide-react";

import {
  getBusinessRequests,
  approveBusinessRequest,
  rejectBusinessRequest,
} from "../../../services/adminService";

import "./BusinessRequests.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function StatusBadge({ status }) {
  const normalized = String(status || "Pending").toLowerCase();

  return (
    <span className={`br-status br-status-${normalized}`}>
      {status || "Pending"}
    </span>
  );
}

export default function BusinessRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectRequest, setRejectRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Convert backend data into the format used by this screen
  const formatRequest = (business) => ({
    id: business._id,
    businessName: business.name || "Unnamed Business",
    ownerId: business.owner?._id || "",
    ownerName: business.owner?.name || "Unknown",
    ownerEmail: business.owner?.email || "",
    phone: business.phone || business.owner?.phone || "",
    city: business.city || "",
    state: business.state || "",
    pincode: business.pincode || "",
    address: business.address || "",
    businessType: business.businessType || "",
    description: business.description || "",
    status:
      business.status === "active"
        ? "Approved"
        : business.status === "rejected"
          ? "Rejected"
          : business.status === "suspended"
            ? "Suspended"
            : "Pending",
    submittedAt: business.createdAt,
    rejectionReason: business.rejectionReason || "",
  });

  // Fetch business requests from backend
  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getBusinessRequests();

      const formattedRequests = (
        response.businesses || []
      ).map(formatRequest);

      setRequests(formattedRequests);
    } catch (err) {
      console.error("Business requests error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load business requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Summary counts
  const pendingCount = requests.filter(
    (item) => item.status === "Pending"
  ).length;

  const approvedCount = requests.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = requests.filter(
    (item) => item.status === "Rejected"
  ).length;

  // Search and filter
  const filteredRequests = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return requests.filter((item) => {
      const matchesSearch = [
        item.businessName,
        item.ownerName,
        item.ownerEmail,
        item.businessType,
        item.city,
        item.id,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue)
      );

      const matchesFilter =
        filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [requests, search, filter]);

  // Approve business request
  const handleApprove = async (request) => {
    const confirmed = window.confirm(
      `Approve "${request.businessName}" for ${request.ownerName}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      await approveBusinessRequest(request.id);

      await fetchRequests();

      if (selectedRequest?.id === request.id) {
        setSelectedRequest(null);
      }
    } catch (err) {
      console.error("Approve request error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to approve this business request."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Open rejection modal
  const openRejectModal = (request) => {
    setRejectRequest(request);
    setRejectionReason("");
  };

  // Reject business request
  const handleReject = async (event) => {
    event.preventDefault();

    if (!rejectRequest || !rejectionReason.trim()) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      await rejectBusinessRequest(
        rejectRequest.id,
        rejectionReason.trim()
      );

      await fetchRequests();

      if (selectedRequest?.id === rejectRequest.id) {
        setSelectedRequest(null);
      }

      setRejectRequest(null);
      setRejectionReason("");
    } catch (err) {
      console.error("Reject request error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to reject this business request."
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="br-page">
      {/* Page heading */}
      <div className="br-heading">
        <div>
          <span className="br-eyebrow">SALON MANAGEMENT</span>

          <h2>Business Requests</h2>

          <p>
            Review and manage requests from owners who want to
            register additional businesses.
          </p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="br-error-message">
          {error}
        </div>
      )}

      {/* Loading message */}
      {loading && (
        <div className="br-loading-message">
          Loading business requests...
        </div>
      )}

      {/* Summary cards */}
      <div className="br-summary-grid">
        <div className="br-summary-card">
          <div className="br-summary-icon br-icon-total">
            <FileText size={21} />
          </div>

          <div>
            <span>Total Requests</span>
            <h3>{requests.length}</h3>
          </div>
        </div>

        <div className="br-summary-card">
          <div className="br-summary-icon br-icon-pending">
            <Clock3 size={21} />
          </div>

          <div>
            <span>Pending Requests</span>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="br-summary-card">
          <div className="br-summary-icon br-icon-approved">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Approved Requests</span>
            <h3>{approvedCount}</h3>
          </div>
        </div>

        <div className="br-summary-card">
          <div className="br-summary-icon br-icon-rejected">
            <XCircle size={21} />
          </div>

          <div>
            <span>Rejected Requests</span>
            <h3>{rejectedCount}</h3>
          </div>
        </div>
      </div>

      {/* Requests table */}
      <section className="br-panel">
        <div className="br-panel-heading">
          <div>
            <h3>Submitted Business Requests</h3>

            <p>
              Review the business information submitted by owners.
            </p>
          </div>

          <span className="br-record-count">
            {filteredRequests.length} records
          </span>
        </div>

        {/* Search and filter */}
        <div className="br-toolbar">
          <div className="br-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search business, owner, email or city..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="br-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        <div className="br-table-wrapper">
          <table className="br-table">
            <thead>
              <tr>
                <th>BUSINESS</th>
                <th>OWNER</th>
                <th>LOCATION</th>
                <th>BUSINESS TYPE</th>
                <th>SUBMITTED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.length > 0 ? (
                filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <div className="br-business-cell">
                        <div className="br-avatar">
                          <Store size={19} />
                        </div>

                        <div>
                          <strong>{request.businessName}</strong>
                          <small>{request.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="br-owner-cell">
                        <strong>{request.ownerName}</strong>
                        <small>{request.ownerEmail}</small>
                      </div>
                    </td>

                    <td>{request.city || "—"}</td>

                    <td>{request.businessType || "—"}</td>

                    <td>{formatDate(request.submittedAt)}</td>

                    <td>
                      <StatusBadge status={request.status} />
                    </td>

                    <td>
                      <div className="br-actions">
                        <button
                          type="button"
                          className="br-action-btn br-view-btn"
                          title="View details"
                          onClick={() =>
                            setSelectedRequest(request)
                          }
                        >
                          <Eye size={17} />
                        </button>

                        {request.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              className="br-action-btn br-approve-btn"
                              title="Approve request"
                              onClick={() =>
                                handleApprove(request)
                              }
                              disabled={actionLoading}
                            >
                              <Check size={17} />
                            </button>

                            <button
                              type="button"
                              className="br-action-btn br-reject-btn"
                              title="Reject request"
                              onClick={() =>
                                openRejectModal(request)
                              }
                              disabled={actionLoading}
                            >
                              <X size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="br-empty">
                      <div className="br-empty-icon">
                        <Building2 size={28} />
                      </div>

                      <h3>No business requests found</h3>

                      <p>
                        {loading
                          ? "Please wait while requests are loading."
                          : requests.length === 0
                            ? "New business registration requests will appear here."
                            : "Try changing your search or status filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Request details modal */}
      {selectedRequest && (
        <div
          className="br-modal-overlay"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="br-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="br-modal-heading">
              <div>
                <span className="br-eyebrow">
                  REQUEST DETAILS
                </span>

                <h3>{selectedRequest.businessName}</h3>
              </div>

              <button
                type="button"
                className="br-close-btn"
                onClick={() => setSelectedRequest(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="br-detail-status">
              <StatusBadge status={selectedRequest.status} />

              <span>{selectedRequest.id}</span>
            </div>

            <div className="br-detail-grid">
              <div className="br-detail-item">
                <UserRound size={18} />

                <div>
                  <small>Owner Name</small>
                  <strong>
                    {selectedRequest.ownerName || "—"}
                  </strong>
                </div>
              </div>

              <div className="br-detail-item">
                <Store size={18} />

                <div>
                  <small>Business Type</small>
                  <strong>
                    {selectedRequest.businessType || "—"}
                  </strong>
                </div>
              </div>

              <div className="br-detail-item">
                <Mail size={18} />

                <div>
                  <small>Email Address</small>
                  <strong>
                    {selectedRequest.ownerEmail || "—"}
                  </strong>
                </div>
              </div>

              <div className="br-detail-item">
                <Phone size={18} />

                <div>
                  <small>Phone Number</small>
                  <strong>
                    {selectedRequest.phone || "—"}
                  </strong>
                </div>
              </div>

              <div className="br-detail-item">
                <MapPin size={18} />

                <div>
                  <small>City</small>
                  <strong>
                    {selectedRequest.city || "—"}
                  </strong>
                </div>
              </div>

              <div className="br-detail-item">
                <CalendarDays size={18} />

                <div>
                  <small>Submitted Date</small>
                  <strong>
                    {formatDate(selectedRequest.submittedAt)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="br-address-box">
              <span>Business Address</span>
              <p>
                {selectedRequest.address || "No address provided."}
              </p>
            </div>

            {selectedRequest.description && (
              <div className="br-address-box">
                <span>Additional Information</span>
                <p>{selectedRequest.description}</p>
              </div>
            )}

            {selectedRequest.status === "Rejected" &&
              selectedRequest.rejectionReason && (
                <div className="br-rejection-note">
                  <strong>Rejection Reason</strong>
                  <p>{selectedRequest.rejectionReason}</p>
                </div>
              )}

            {selectedRequest.status === "Pending" && (
              <div className="br-modal-actions">
                <button
                  type="button"
                  className="br-secondary-btn"
                  onClick={() =>
                    openRejectModal(selectedRequest)
                  }
                  disabled={actionLoading}
                >
                  Reject Request
                </button>

                <button
                  type="button"
                  className="br-primary-btn"
                  onClick={() =>
                    handleApprove(selectedRequest)
                  }
                  disabled={actionLoading}
                >
                  <Check size={17} />

                  {actionLoading
                    ? "Processing..."
                    : "Approve Business"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rejection modal */}
      {rejectRequest && (
        <div
          className="br-modal-overlay"
          onClick={() => {
            if (!actionLoading) {
              setRejectRequest(null);
            }
          }}
        >
          <form
            className="br-reject-modal"
            onSubmit={handleReject}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="br-modal-heading">
              <div>
                <span className="br-eyebrow">
                  REVIEW REQUEST
                </span>

                <h3>Reject Business Request</h3>
              </div>

              <button
                type="button"
                className="br-close-btn"
                onClick={() => {
                  if (!actionLoading) {
                    setRejectRequest(null);
                  }
                }}
                disabled={actionLoading}
              >
                <X size={20} />
              </button>
            </div>

            <p className="br-reject-description">
              You are rejecting the request for{" "}
              <strong>{rejectRequest.businessName}</strong>.
              Please provide a reason. The owner will be able to see it.
            </p>

            <label htmlFor="br-rejection-reason">
              Rejection Reason <span>*</span>
            </label>

            <textarea
              id="br-rejection-reason"
              rows="4"
              placeholder="Explain why this business request is rejected..."
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value)
              }
              required
              disabled={actionLoading}
            />

            <div className="br-modal-actions">
              <button
                type="button"
                className="br-secondary-btn"
                onClick={() => {
                  setRejectRequest(null);
                  setRejectionReason("");
                }}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="br-danger-btn"
                disabled={
                  actionLoading || !rejectionReason.trim()
                }
              >
                <X size={17} />

                {actionLoading
                  ? "Processing..."
                  : "Confirm Rejection"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
