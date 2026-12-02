
import { useMemo, useState } from "react";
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
  CalendarDays,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import "./Support.css";

const statusOptions = ["All", "Open", "In Progress", "Resolved", "Closed"];
const priorityOptions = ["All", "Low", "Medium", "High", "Urgent"];

function getStatusClass(status = "") {
  return String(status).toLowerCase().replaceAll(" ", "-");
}

function getPriorityClass(priority = "") {
  return String(priority).toLowerCase();
}

export default function Support({
  data,
  search,
  setSearch,
  openModal,
  update,
  saveLog,
}) {
  const tickets = data?.tickets || [];
  const salons = data?.salons || [];

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);

  const getSalonName = (ticket) => {
    const salonId = ticket.salonId || ticket.salon;
    const salon = salons.find(
      (item) => item.id === salonId || item.name === salonId
    );

    return salon?.name || ticket.salonName || salonId || "Unknown salon";
  };

  const filteredTickets = useMemo(() => {
    const query = (search || "").toLowerCase().trim();

    return tickets.filter((ticket) => {
      const salonName = getSalonName(ticket).toLowerCase();

      const matchesSearch =
        !query ||
        String(ticket.id || "").toLowerCase().includes(query) ||
        String(ticket.subject || ticket.title || "").toLowerCase().includes(query) ||
        String(ticket.message || ticket.description || "").toLowerCase().includes(query) ||
        salonName.includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        String(ticket.status || "Open").toLowerCase() ===
          statusFilter.toLowerCase();

      const matchesPriority =
        priorityFilter === "All" ||
        String(ticket.priority || "Medium").toLowerCase() ===
          priorityFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, salons, search, statusFilter, priorityFilter]);

  const openCount = tickets.filter(
    (ticket) => (ticket.status || "Open") === "Open"
  ).length;

  const progressCount = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) => ["Resolved", "Closed"].includes(ticket.status)
  ).length;

  const urgentCount = tickets.filter(
    (ticket) => ["Urgent", "High"].includes(ticket.priority)
  ).length;

  const changeStatus = (ticket, status) => {
    update("tickets", ticket.id, { status });

    if (saveLog) {
      saveLog(
        `Ticket ${ticket.id} status changed to ${status}`
      );
    }

    setSelectedTicket((current) =>
      current?.id === ticket.id ? { ...current, status } : current
    );
  };

  const formatDate = (value) => {
    if (!value) return "Date not available";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <div>
          <span className="support-eyebrow">CUSTOMER SUPPORT</span>
          <h2>Support Tickets</h2>
          <p>
            Manage salon support requests and track their resolution.
          </p>
        </div>

        <button
          type="button"
          className="support-create-btn"
          onClick={() => openModal("ticket")}
        >
          <Plus size={17} />
          Create Ticket
        </button>
      </div>

      {/* Summary cards */}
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

      {/* Ticket list */}
      <section className="support-panel">
        <div className="support-panel-heading">
          <div>
            <h3>All Support Tickets</h3>
            <p>Review and manage requests from registered salons.</p>
          </div>
          <span className="support-result-count">
            {filteredTickets.length} tickets
          </span>
        </div>

        <div className="support-filters">
          <div className="support-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search tickets, salons or subjects..."
              value={search || ""}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All statuses" : status}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>
                {priority === "All" ? "All priorities" : priority}
              </option>
            ))}
          </select>
        </div>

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
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <div className="support-ticket-cell">
                      <strong>
                        {ticket.subject || ticket.title || "Untitled request"}
                      </strong>
                      <span>{ticket.id}</span>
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
                      {formatDate(ticket.createdAt || ticket.date)}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="support-view-btn"
                      onClick={() => setSelectedTicket(ticket)}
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
                      <strong>No support tickets found</strong>
                      <span>
                        Try changing your search or filters, or create a new ticket.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Ticket details modal */}
      {selectedTicket && (
        <div
          className="support-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTicket(null);
            }
          }}
        >
          <div className="support-modal">
            <div className="support-modal-header">
              <div>
                <span className="support-eyebrow">TICKET DETAILS</span>
                <h3>
                  {selectedTicket.subject ||
                    selectedTicket.title ||
                    "Support request"}
                </h3>
                <span className="support-modal-ticket-id">
                  {selectedTicket.id}
                </span>
              </div>

              <button
                type="button"
                className="support-modal-close"
                onClick={() => setSelectedTicket(null)}
                aria-label="Close ticket details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="support-detail-grid">
              <div>
                <span>Salon</span>
                <strong>{getSalonName(selectedTicket)}</strong>
              </div>

              <div>
                <span>Priority</span>
                <strong>{selectedTicket.priority || "Medium"}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedTicket.status || "Open"}</strong>
              </div>

              <div>
                <span>Created</span>
                <strong>
                  {formatDate(
                    selectedTicket.createdAt || selectedTicket.date
                  )}
                </strong>
              </div>
            </div>

            <div className="support-description">
              <span>Request Description</span>
              <p>
                {selectedTicket.message ||
                  selectedTicket.description ||
                  "No description provided."}
              </p>
            </div>

            <div className="support-status-actions">
              <span>Update Ticket Status</span>

              <div>
                {["Open", "In Progress", "Resolved", "Closed"].map(
                  (status) => (
                    <button
                      type="button"
                      key={status}
                      className={
                        selectedTicket.status === status
                          ? "active"
                          : ""
                      }
                      onClick={() => changeStatus(selectedTicket, status)}
                      disabled={selectedTicket.status === status}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="support-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
