
import { useEffect, useMemo, useState } from "react";
import {
  Headset,
  Search,
  Plus,
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Eye,
  X,
  Store,
  MessageSquare,
  Send,
  RefreshCw,
  History,
  Mail,
  Phone,
} from "lucide-react";

import {
  getAllSupportTickets,
  getSupportTicketDetails,
  createSupportTicket,
  updateSupportTicket,
  addSupportReply,
  getAllBusinesses,
} from "../../../services/adminService";

import "./Support.css";

// ==========================================
// OPTIONS
// ==========================================

const statusOptions = [
  "All",
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const priorityOptions = [
  "All",
  "Low",
  "Medium",
  "High",
  "Urgent",
];

const ticketStatuses = [
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const ticketPriorities = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

// ==========================================
// HELPERS
// ==========================================

function getStatusClass(status = "") {
  return String(status).toLowerCase().replaceAll(" ", "-");
}

function getPriorityClass(priority = "") {
  return String(priority).toLowerCase();
}

function getTicketId(ticket) {
  return ticket?._id || ticket?.id;
}

function getTicketNumber(ticket) {
  return (
    ticket?.ticketNumber ||
    ticket?._id ||
    ticket?.id ||
    "N/A"
  );
}

function getSalonName(ticket) {
  if (ticket?.business && typeof ticket.business === "object") {
    return ticket.business.name || "Unknown salon";
  }

  return ticket?.salonName || ticket?.business || "Unknown salon";
}

function formatDate(value) {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function Support({
  search = "",
  setSearch = () => {},
  saveLog,
}) {
  const [tickets, setTickets] = useState([]);
  const [salons, setSalons] = useState([]);

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [selectedTicket, setSelectedTicket] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTicket, setNewTicket] = useState({
    businessId: "",
    subject: "",
    message: "",
    priority: "Medium",
  });

  const [replyMessage, setReplyMessage] = useState("");

  // ==========================================
  // LOAD TICKETS AND SALONS
  // ==========================================

  const loadSupportData = async () => {
    try {
      setLoading(true);
      setError("");

      const [ticketResponse, businessResponse] =
        await Promise.all([
          getAllSupportTickets(),
          getAllBusinesses(),
        ]);

      setTickets(ticketResponse.tickets || []);

      setSalons(
        businessResponse.businesses ||
          businessResponse.salons ||
          []
      );
    } catch (err) {
      console.error("Support loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load support tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSupportData();
  }, []);

  // ==========================================
  // FILTER TICKETS
  // ==========================================

  const filteredTickets = useMemo(() => {
    const query = search.toLowerCase().trim();

    return tickets.filter((ticket) => {
      const salonName = getSalonName(ticket).toLowerCase();

      const ownerName =
        ticket.createdBy?.name?.toLowerCase() || "";

      const matchesSearch =
        !query ||
        String(getTicketNumber(ticket))
          .toLowerCase()
          .includes(query) ||
        String(ticket.subject || "")
          .toLowerCase()
          .includes(query) ||
        String(ticket.message || "")
          .toLowerCase()
          .includes(query) ||
        salonName.includes(query) ||
        ownerName.includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  // ==========================================
  // SUMMARY COUNTS
  // ==========================================

  const openCount = tickets.filter(
    (ticket) => ticket.status === "Open"
  ).length;

  const progressCount = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) =>
      ["Resolved", "Closed"].includes(ticket.status)
  ).length;

  const urgentCount = tickets.filter(
    (ticket) =>
      ["Urgent", "High"].includes(ticket.priority)
  ).length;

  // ==========================================
  // UPDATE LOCAL TICKET
  // ==========================================

  const updateLocalTicket = (updatedTicket) => {
    setTickets((current) =>
      current.map((item) =>
        String(getTicketId(item)) ===
        String(getTicketId(updatedTicket))
          ? updatedTicket
          : item
      )
    );

    setSelectedTicket(updatedTicket);
  };

  // ==========================================
  // CREATE TICKET
  // ==========================================

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    if (
      !newTicket.businessId ||
      !newTicket.subject.trim() ||
      !newTicket.message.trim()
    ) {
      setError("Please fill in all required ticket details.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await createSupportTicket({
        businessId: newTicket.businessId,
        subject: newTicket.subject.trim(),
        message: newTicket.message.trim(),
        priority: newTicket.priority,
      });

      setNewTicket({
        businessId: "",
        subject: "",
        message: "",
        priority: "Medium",
      });

      setShowCreateModal(false);
      setSuccess("Support ticket created successfully.");

      if (saveLog) {
        saveLog("A new support ticket was created.");
      }

      await loadSupportData();
    } catch (err) {
      console.error("Create ticket error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create support ticket."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // OPEN TICKET DETAILS
  // ==========================================

  const handleViewTicket = async (ticket) => {
    try {
      setDetailsLoading(true);
      setError("");

      const response = await getSupportTicketDetails(
        getTicketId(ticket)
      );

      setSelectedTicket(response.ticket);
      setReplyMessage("");
    } catch (err) {
      console.error("Ticket details error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load ticket details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // ==========================================
  // UPDATE STATUS
  // ==========================================

  const changeStatus = async (ticket, status) => {
    if (!ticket || ticket.status === status) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateSupportTicket(
        getTicketId(ticket),
        { status }
      );

      updateLocalTicket(response.ticket);

      setSuccess(
        status === "Resolved"
          ? "Ticket marked as resolved successfully."
          : status === "Closed"
            ? "Ticket closed successfully."
            : status === "Open"
              ? "Ticket reopened successfully."
              : "Ticket status updated successfully."
      );

      if (saveLog) {
        saveLog(
          `Ticket ${getTicketNumber(ticket)} status changed to ${status}`
        );
      }
    } catch (err) {
      console.error("Status update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update ticket status."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // UPDATE PRIORITY
  // ==========================================

  const changePriority = async (priority) => {
    if (!selectedTicket) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateSupportTicket(
        getTicketId(selectedTicket),
        { priority }
      );

      updateLocalTicket(response.ticket);

      setSuccess("Ticket priority updated.");
    } catch (err) {
      console.error("Priority update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update ticket priority."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // SEND REPLY
  // ==========================================

  const handleSendReply = async (event) => {
    event.preventDefault();

    if (!selectedTicket || !replyMessage.trim()) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await addSupportReply(
        getTicketId(selectedTicket),
        replyMessage.trim()
      );

      updateLocalTicket(response.ticket);

      setReplyMessage("");
      setSuccess("Reply sent successfully.");
    } catch (err) {
      console.error("Reply error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to send reply."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // CLOSE MODALS
  // ==========================================

  const closeDetails = () => {
    setSelectedTicket(null);
    setReplyMessage("");
    setError("");
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="support-page">

      {/* PAGE HEADING */}

      <div className="support-page-heading">
        <div>
          <span className="support-eyebrow">
            CUSTOMER SUPPORT
          </span>

          <h2>Support Tickets</h2>

          <p>
            Manage salon support requests and track their resolution.
          </p>
        </div>

        <button
          type="button"
          className="support-create-btn"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowCreateModal(true);
          }}
        >
          <Plus size={17} />
          Create Ticket
        </button>
      </div>

      {/* FEEDBACK MESSAGES */}

      {error && (
        <div className="support-error">
          <AlertCircle size={17} />
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {success && (
        <div className="support-success">
          <CheckCircle2 size={17} />
          {success}

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="support-summary-grid">

        <div className="support-summary-card">
          <div className="support-summary-icon">
            <Ticket size={20} />
          </div>

          <div>
            <span>Total Tickets</span>
            <strong>{tickets.length}</strong>
          </div>
        </div>

        <div className="support-summary-card">
          <div className="support-summary-icon warning">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Open Tickets</span>
            <strong>{openCount}</strong>
          </div>
        </div>

        <div className="support-summary-card">
          <div className="support-summary-icon info">
            <Headset size={20} />
          </div>

          <div>
            <span>In Progress</span>
            <strong>{progressCount}</strong>
          </div>
        </div>

        <div className="support-summary-card">
          <div className="support-summary-icon success">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Resolved / Closed</span>
            <strong>{resolvedCount}</strong>
          </div>
        </div>

        <div className="support-summary-card">
          <div className="support-summary-icon danger">
            <AlertCircle size={20} />
          </div>

          <div>
            <span>High Priority</span>
            <strong>{urgentCount}</strong>
          </div>
        </div>

      </div>

      {/* TICKET LIST */}

      <section className="support-panel">

        <div className="support-panel-heading">
          <div>
            <h3>All Support Tickets</h3>

            <p>
              Review and manage requests from registered salons.
            </p>
          </div>

          <button
            type="button"
            className="support-view-btn"
            onClick={loadSupportData}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* FILTERS */}

        <div className="support-filters">

          <div className="support-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search tickets, salons or subjects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All statuses" : status}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value)
            }
          >
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>
                {priority === "All" ? "All priorities" : priority}
              </option>
            ))}
          </select>

        </div>

        {/* TABLE */}

        <div className="support-table-wrap">
          <table className="support-table">

            <thead>
              <tr>
                <th>Ticket</th>
                <th>Salon</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="support-empty">
                      Loading support tickets...
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredTickets.map((ticket) => (
                    <tr key={getTicketId(ticket)}>

                      <td>
                        <div className="support-ticket-cell">
                          <strong>
                            {ticket.subject || "Untitled request"}
                          </strong>

                          <span>
                            {getTicketNumber(ticket)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="support-salon-cell">
                          <Store size={15} />
                          {getSalonName(ticket)}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`support-priority ${getPriorityClass(
                            ticket.priority || "Medium"
                          )}`}
                        >
                          {ticket.priority || "Medium"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`support-status ${getStatusClass(
                            ticket.status || "Open"
                          )}`}
                        >
                          {ticket.status || "Open"}
                        </span>
                      </td>

                      <td>
                        <span className="support-date">
                          {formatDate(ticket.createdAt)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="support-view-btn"
                          onClick={() => handleViewTicket(ticket)}
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        <div className="support-empty">
                          <MessageSquare size={30} />

                          <strong>
                            No support tickets found
                          </strong>

                          <span>
                            Try changing your search or filters, or create a new ticket.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}

            </tbody>
          </table>
        </div>

      </section>

      {/* CREATE TICKET MODAL */}

      {showCreateModal && (
        <div
          className="support-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreateModal(false);
            }
          }}
        >
          <div className="support-modal">

            <div className="support-modal-header">
              <div>
                <span className="support-eyebrow">
                  CUSTOMER SUPPORT
                </span>

                <h3>Create Support Ticket</h3>
              </div>

              <button
                type="button"
                className="support-modal-close"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket}>

              <div className="support-form-group">
                <label>Select Salon *</label>

                <select
                  value={newTicket.businessId}
                  onChange={(event) =>
                    setNewTicket((current) => ({
                      ...current,
                      businessId: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Choose a salon</option>

                  {salons.map((salon) => (
                    <option
                      key={salon._id || salon.id}
                      value={salon._id || salon.id}
                    >
                      {salon.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="support-form-group">
                <label>Subject *</label>

                <input
                  type="text"
                  placeholder="Enter ticket subject"
                  value={newTicket.subject}
                  onChange={(event) =>
                    setNewTicket((current) => ({
                      ...current,
                      subject: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="support-form-group">
                <label>Priority</label>

                <select
                  value={newTicket.priority}
                  onChange={(event) =>
                    setNewTicket((current) => ({
                      ...current,
                      priority: event.target.value,
                    }))
                  }
                >
                  {ticketPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

              <div className="support-form-group">
                <label>Description *</label>

                <textarea
                  rows="5"
                  placeholder="Describe the support request..."
                  value={newTicket.message}
                  onChange={(event) =>
                    setNewTicket((current) => ({
                      ...current,
                      message: event.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="support-modal-footer">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? "Creating..." : "Create Ticket"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* TICKET DETAILS MODAL */}

      {selectedTicket && (
        <div
          className="support-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div className="support-modal">

            {/* HEADER */}

            <div className="support-modal-header">
              <div>
                <span className="support-eyebrow">
                  TICKET DETAILS
                </span>

                <h3>{selectedTicket.subject}</h3>

                <span className="support-modal-ticket-id">
                  {getTicketNumber(selectedTicket)}
                </span>
              </div>

              <button
                type="button"
                className="support-modal-close"
                onClick={closeDetails}
                aria-label="Close ticket details"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="support-empty">
                Loading ticket details...
              </div>
            ) : (
              <>

                {/* TICKET INFORMATION */}

                <div className="support-detail-grid">

                  <div>
                    <span>Salon / Business</span>
                    <strong>{getSalonName(selectedTicket)}</strong>
                  </div>

                  <div>
                    <span>Ticket Number</span>
                    <strong>{getTicketNumber(selectedTicket)}</strong>
                  </div>

                  <div>
                    <span>Created By</span>
                    <strong>
                      {selectedTicket.createdBy?.name || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <span>Owner Email</span>
                    <strong>
                      {selectedTicket.createdBy?.email || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Salon Email</span>
                    <strong>
                      {selectedTicket.business?.email || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Salon Phone</span>
                    <strong>
                      {selectedTicket.business?.phone || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Priority</span>
                    <strong>{selectedTicket.priority}</strong>
                  </div>

                  <div>
                    <span>Current Status</span>
                    <strong>{selectedTicket.status}</strong>
                  </div>

                  <div>
                    <span>Created On</span>
                    <strong>
                      {formatDateTime(selectedTicket.createdAt)}
                    </strong>
                  </div>

                  <div>
                    <span>Last Updated</span>
                    <strong>
                      {formatDateTime(selectedTicket.updatedAt)}
                    </strong>
                  </div>

                  {selectedTicket.resolvedAt && (
                    <div>
                      <span>Resolved On</span>
                      <strong>
                        {formatDateTime(selectedTicket.resolvedAt)}
                      </strong>
                    </div>
                  )}

                  {selectedTicket.closedAt && (
                    <div>
                      <span>Closed On</span>
                      <strong>
                        {formatDateTime(selectedTicket.closedAt)}
                      </strong>
                    </div>
                  )}

                </div>

                {/* ISSUE DESCRIPTION */}

                <div className="support-description support-detail-section">
                  <span className="support-detail-section-title">
                    <MessageSquare size={15} />
                    Request Description
                  </span>

                  <p>{selectedTicket.message}</p>
                </div>

                {/* STATUS HISTORY */}

                <div className="support-description support-detail-section">

                  <span className="support-detail-section-title">
                    <History size={15} />
                    Ticket History
                  </span>

                  <div className="support-history">

                    {selectedTicket.statusHistory?.length > 0 ? (
                      [...selectedTicket.statusHistory]
                        .reverse()
                        .map((item) => (
                          <div
                            className="support-history-item"
                            key={item._id}
                          >
                            <div className="support-history-marker">
                              <div className="support-history-dot" />
                            </div>

                            <div className="support-history-content">
                              <strong>{item.status}</strong>

                              <span>
                                {formatDateTime(item.changedAt)}
                              </span>

                              <span>
                                Changed by:{" "}
                                {item.changedBy?.name ||
                                  "System / Previous record"}
                              </span>

                              {item.note && <p>{item.note}</p>}
                            </div>
                          </div>
                        ))
                    ) : (
                      <p>
                        No status history available for this ticket yet.
                      </p>
                    )}

                  </div>
                </div>

                {/* PRIORITY */}

                <div className="support-status-actions">
                  <span>Update Priority</span>

                  <select
                    value={selectedTicket.priority || "Medium"}
                    onChange={(event) =>
                      changePriority(event.target.value)
                    }
                    disabled={saving}
                  >
                    {ticketPriorities.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>

                {/* STATUS */}

                <div className="support-status-actions">
                  <span>Update Ticket Status</span>

                  <div>
                    {ticketStatuses.map((status) => (
                      <button
                        type="button"
                        key={status}
                        className={
                          selectedTicket.status === status
                            ? "active"
                            : ""
                        }
                        onClick={() =>
                          changeStatus(selectedTicket, status)
                        }
                        disabled={
                          saving ||
                          selectedTicket.status === status
                        }
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* RESOLVE BUTTON */}

                {selectedTicket.status !== "Resolved" &&
                  selectedTicket.status !== "Closed" && (
                    <button
                      type="button"
                      className="support-resolve-btn"
                      onClick={() =>
                        changeStatus(selectedTicket, "Resolved")
                      }
                      disabled={saving}
                    >
                      <CheckCircle2 size={16} />
                      {saving ? "Updating..." : "Mark as Resolved"}
                    </button>
                  )}

                {selectedTicket.status === "Resolved" && (
                  <div className="support-resolved-message">
                    <CheckCircle2 size={17} />
                    This issue has been marked as resolved.
                  </div>
                )}

                {/* CONVERSATION */}

                <div className="support-description support-detail-section">

                  <span className="support-detail-section-title">
                    <MessageSquare size={15} />
                    Conversation
                  </span>

                  <div className="support-replies">

                    {selectedTicket.replies?.length > 0 ? (
                      selectedTicket.replies.map((reply) => (
                        <div
                          className={`support-reply ${
                            reply.senderRole === "super_admin"
                              ? "admin"
                              : "owner"
                          }`}
                          key={reply._id}
                        >
                          <div className="support-reply-heading">
                            <strong>
                              {reply.sender?.name ||
                                (reply.senderRole === "super_admin"
                                  ? "Super Admin"
                                  : "Salon Owner")}
                            </strong>

                            <span>
                              {formatDateTime(reply.createdAt)}
                            </span>
                          </div>

                          <span className="support-reply-role">
                            {reply.senderRole === "super_admin"
                              ? "Super Admin"
                              : "Salon Owner"}
                          </span>

                          <p>{reply.message}</p>
                        </div>
                      ))
                    ) : (
                      <p>No replies yet.</p>
                    )}

                  </div>
                </div>

                {/* REPLY FORM */}

                <form
                  className="support-reply-form"
                  onSubmit={handleSendReply}
                >
                  <textarea
                    rows="3"
                    placeholder="Write a reply to the salon owner..."
                    value={replyMessage}
                    onChange={(event) =>
                      setReplyMessage(event.target.value)
                    }
                  />

                  <button
                    type="submit"
                    disabled={saving || !replyMessage.trim()}
                  >
                    <Send size={15} />
                    {saving ? "Sending..." : "Send Reply"}
                  </button>
                </form>

              </>
            )}

            {/* FOOTER */}

            <div className="support-modal-footer">
              <button type="button" onClick={closeDetails}>
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
