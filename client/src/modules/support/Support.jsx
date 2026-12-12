
import { useEffect, useMemo, useState } from "react";
import {
  Headset,
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Eye,
  Send,
  Plus,
  X,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

import {
  getMySupportTickets,
  createMySupportTicket,
  getMySupportTicketDetails,
  addMySupportReply,
} from "../../services/supportService";

import "./Support.css";

const STATUS_OPTIONS = [
  "All",
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const PRIORITY_OPTIONS = [
  "All",
  "Low",
  "Medium",
  "High",
  "Urgent",
];

const getStatusClass = (status) => {
  switch (status) {
    case "Resolved":
      return "resolved";
    case "In Progress":
      return "progress";
    case "Closed":
      return "closed";
    default:
      return "open";
  }
};

const getPriorityClass = (priority) => {
  switch (priority) {
    case "Urgent":
      return "urgent";
    case "High":
      return "high";
    case "Low":
      return "low";
    default:
      return "medium";
  }
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function Support() {
  const [tickets, setTickets] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newTicket, setNewTicket] = useState({
    subject: "",
    message: "",
    priority: "Medium",
  });

  const [replyMessage, setReplyMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // LOAD TICKETS

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMySupportTickets();

      setTickets(response.tickets || []);
    } catch (err) {
      console.error("Support tickets loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load support tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  // STATISTICS

  const stats = useMemo(() => {
    return {
      total: tickets.length,

      open: tickets.filter(
        (ticket) =>
          ticket.status === "Open" ||
          ticket.status === "In Progress"
      ).length,

      resolved: tickets.filter(
        (ticket) => ticket.status === "Resolved"
      ).length,

      urgent: tickets.filter(
        (ticket) =>
          ticket.priority === "Urgent" &&
          !["Resolved", "Closed"].includes(ticket.status)
      ).length,
    };
  }, [tickets]);

  // SEARCH AND FILTER

  const filteredTickets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !term ||
        (ticket.ticketNumber || "").toLowerCase().includes(term) ||
        (ticket.subject || "").toLowerCase().includes(term) ||
        (ticket.message || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" ||
        ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        ticket.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  // CREATE TICKET

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    if (!newTicket.subject.trim() || !newTicket.message.trim()) {
      setError("Please enter a subject and describe your issue.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await createMySupportTicket({
        subject: newTicket.subject.trim(),
        message: newTicket.message.trim(),
        priority: newTicket.priority,
      });

      setNewTicket({
        subject: "",
        message: "",
        priority: "Medium",
      });

      setShowCreateModal(false);
      setSuccess("Your support ticket has been submitted.");

      await loadTickets();
    } catch (err) {
      console.error("Ticket creation error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create your support ticket."
      );
    } finally {
      setSaving(false);
    }
  };

  // OPEN TICKET DETAILS

  const openTicketDetails = async (ticket) => {
    try {
      setError("");

      const response = await getMySupportTicketDetails(ticket._id);

      setSelectedTicket(response.ticket);
      setReplyMessage("");
    } catch (err) {
      console.error("Ticket details error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load ticket details."
      );
    }
  };

  const closeTicketDetails = () => {
    if (sendingReply) return;

    setSelectedTicket(null);
    setReplyMessage("");
  };

  // SEND REPLY

  const handleSendReply = async (event) => {
    event.preventDefault();

    if (!selectedTicket || !replyMessage.trim()) return;

    try {
      setSendingReply(true);
      setError("");

      const response = await addMySupportReply(
        selectedTicket._id,
        replyMessage.trim()
      );

      setSelectedTicket(response.ticket);
      setReplyMessage("");

      await loadTickets();
    } catch (err) {
      console.error("Support reply error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to send your reply."
      );
    } finally {
      setSendingReply(false);
    }
  };

  // CLEAR FILTERS

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  return (
  <div className="support-page">

    {/* BREADCRUMB */}
    <div className="page-breadcrumb">
      <span>Support</span>
      <span className="breadcrumb-separator">/</span>
      <span className="current">Support Tickets</span>
    </div>

    {/* HEADER */}

    <div className="support-page-header">
        <div>
          <h1>Support</h1>
          <p>
            Get assistance and track your support requests.
          </p>
        </div>

        <div className="support-header-actions">
          <button
            type="button"
            className="support-refresh-btn"
            onClick={loadTickets}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="support-create-btn"
            onClick={() => {
              setError("");
              setShowCreateModal(true);
            }}
          >
            <Plus size={18} />
            New Ticket
          </button>
        </div>
      </div>

      {/* FEEDBACK */}

      {error && !selectedTicket && (
        <div className="support-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="support-alert success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="support-stats-grid">

        <div className="support-stat-card">
          <div className="support-stat-icon maroon">
            <Ticket size={21} />
          </div>

          <div>
            <span>Total Tickets</span>
            <h2>{stats.total}</h2>
            <small>All submitted requests</small>
          </div>
        </div>

        <div className="support-stat-card">
          <div className="support-stat-icon gold">
            <Clock size={21} />
          </div>

          <div>
            <span>Active Tickets</span>
            <h2>{stats.open}</h2>
            <small>Waiting for resolution</small>
          </div>
        </div>

        <div className="support-stat-card">
          <div className="support-stat-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Resolved</span>
            <h2>{stats.resolved}</h2>
            <small>Successfully resolved</small>
          </div>
        </div>

        <div className="support-stat-card">
          <div className="support-stat-icon red">
            <AlertCircle size={21} />
          </div>

          <div>
            <span>Urgent Tickets</span>
            <h2>{stats.urgent}</h2>
            <small>Require urgent attention</small>
          </div>
        </div>

      </div>

      {/* TOOLBAR */}

      <div className="support-toolbar">

        <div className="support-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search ticket number or subject..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          type="button"
          className={`support-filter-btn ${
            showFilters ? "active" : ""
          }`}
          onClick={() => setShowFilters((current) => !current)}
        >
          <Filter size={17} />
          Filters
        </button>

      </div>

      {/* FILTER PANEL */}

      {showFilters && (
        <div className="support-filter-panel">

          <label>
            Status

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label>
            Priority

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value)
              }
            >
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="support-clear-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>

        </div>
      )}

      {/* TICKET TABLE */}

      <div className="support-content-card">

        <div className="support-content-heading">
          <div>
            <h3>My Support Tickets</h3>
            <p>
              Showing {filteredTickets.length} of {tickets.length} tickets
            </p>
          </div>
        </div>

        <div className="support-table-wrapper">

          <table className="support-table">

            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Subject</th>
                <th>Priority</th>
                <th>Created</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="support-empty">
                      <Clock size={30} />
                      <strong>Loading tickets...</strong>
                      <span>Please wait.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket._id}>

                      <td>
                        <strong className="support-ticket-number">
                          {ticket.ticketNumber || "-"}
                        </strong>
                      </td>

                      <td>
                        <div className="support-subject-cell">
                          <strong>{ticket.subject}</strong>
                          <span>
                            {(ticket.message || "").slice(0, 65)}
                            {(ticket.message || "").length > 65 ? "..." : ""}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`support-priority ${getPriorityClass(
                            ticket.priority
                          )}`}
                        >
                          {ticket.priority}
                        </span>
                      </td>

                      <td>{formatDate(ticket.createdAt)}</td>

                      <td>
                        <span
                          className={`support-status ${getStatusClass(
                            ticket.status
                          )}`}
                        >
                          {ticket.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="support-view-btn"
                          onClick={() => openTicketDetails(ticket)}
                          title="View ticket"
                        >
                          <Eye size={17} />
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        <div className="support-empty">
                          <Headset size={32} />
                          <strong>No support tickets found</strong>
                          <span>
                            Create a ticket or change your filters.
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
      </div>

      {/* CREATE TICKET MODAL */}

      {showCreateModal && (
        <div
          className="support-modal-overlay"
          onClick={() => !saving && setShowCreateModal(false)}
        >
          <div
            className="support-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="support-modal-header">
              <div>
                <h2>Create Support Ticket</h2>
                <p>
                  Describe your issue and our team will assist you.
                </p>
              </div>

              <button
                type="button"
                className="support-modal-close"
                onClick={() => setShowCreateModal(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket}>

              <div className="support-modal-body">

                {error && (
                  <div className="support-alert error">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <label>
                  Subject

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
                    maxLength={150}
                    required
                  />
                </label>

                <label>
                  Priority

                  <select
                    value={newTicket.priority}
                    onChange={(event) =>
                      setNewTicket((current) => ({
                        ...current,
                        priority: event.target.value,
                      }))
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </label>

                <label>
                  Describe Your Issue

                  <textarea
                    rows="5"
                    placeholder="Explain the issue you are facing..."
                    value={newTicket.message}
                    onChange={(event) =>
                      setNewTicket((current) => ({
                        ...current,
                        message: event.target.value,
                      }))
                    }
                    required
                  />
                </label>

              </div>

              <div className="support-modal-footer">

                <button
                  type="button"
                  className="support-cancel-btn"
                  onClick={() => setShowCreateModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="support-submit-btn"
                  disabled={saving}
                >
                  <Send size={16} />
                  {saving ? "Submitting..." : "Submit Ticket"}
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
          onClick={closeTicketDetails}
        >
          <div
            className="support-modal support-details-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="support-modal-header">

              <div>
                <h2>Ticket Details</h2>
                <p>
                  {selectedTicket.ticketNumber}
                </p>
              </div>

              <button
                type="button"
                className="support-modal-close"
                onClick={closeTicketDetails}
                disabled={sendingReply}
              >
                <X size={20} />
              </button>

            </div>

            <div className="support-modal-body">

              {error && (
                <div className="support-alert error">
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </div>
              )}

              <div className="support-ticket-meta">

                <div>
                  <span>Status</span>
                  <strong
                    className={`support-status ${getStatusClass(
                      selectedTicket.status
                    )}`}
                  >
                    {selectedTicket.status}
                  </strong>
                </div>

                <div>
                  <span>Priority</span>
                  <strong
                    className={`support-priority ${getPriorityClass(
                      selectedTicket.priority
                    )}`}
                  >
                    {selectedTicket.priority}
                  </strong>
                </div>

                <div>
                  <span>Created</span>
                  <strong>
                    {formatDate(selectedTicket.createdAt)}
                  </strong>
                </div>

              </div>

              <div className="support-ticket-description">
                <h3>{selectedTicket.subject}</h3>
                <p>{selectedTicket.message}</p>
              </div>

              {/* CONVERSATION */}

              <div className="support-conversation">

                <h3>
                  <MessageSquare size={18} />
                  Conversation
                </h3>

                <div className="support-message-list">

                  <div className="support-message owner-message">
                    <div className="support-message-heading">
                      <strong>You</strong>
                      <span>
                        {formatDateTime(selectedTicket.createdAt)}
                      </span>
                    </div>

                    <p>{selectedTicket.message}</p>
                  </div>

                  {(selectedTicket.replies || []).map((reply) => (
                    <div
                      className={`support-message ${
                        reply.senderRole === "super_admin"
                          ? "admin-message"
                          : "owner-message"
                      }`}
                      key={reply._id}
                    >
                      <div className="support-message-heading">
                        <strong>
                          {reply.senderRole === "super_admin"
                            ? "Support Team"
                            : "You"}
                        </strong>

                        <span>
                          {formatDateTime(reply.createdAt)}
                        </span>
                      </div>

                      <p>{reply.message}</p>
                    </div>
                  ))}

                  {(selectedTicket.status === "Resolved" ||
                    selectedTicket.status === "Closed") && (
                    <div className="support-closed-notice">
                      <CheckCircle2 size={17} />
                      This ticket is {selectedTicket.status.toLowerCase()}.
                      Replies are disabled.
                    </div>
                  )}

                </div>

              </div>

              {/* REPLY */}

              {!["Resolved", "Closed"].includes(selectedTicket.status) && (
                <form
                  className="support-reply-form"
                  onSubmit={handleSendReply}
                >
                  <label htmlFor="support-reply">
                    Your Reply
                  </label>

                  <textarea
                    id="support-reply"
                    rows="3"
                    placeholder="Write your message..."
                    value={replyMessage}
                    onChange={(event) =>
                      setReplyMessage(event.target.value)
                    }
                    required
                  />

                  <button
                    type="submit"
                    className="support-submit-btn"
                    disabled={sendingReply || !replyMessage.trim()}
                  >
                    <Send size={16} />
                    {sendingReply ? "Sending..." : "Send Reply"}
                  </button>
                </form>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
