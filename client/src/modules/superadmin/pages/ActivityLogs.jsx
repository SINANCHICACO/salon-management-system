
import { useMemo, useState } from "react";
import {
  Activity,
  Search,
  Download,
  CalendarDays,
  Store,
  Users,
  CreditCard,
  Headset,
  Settings,
  ShieldCheck,
  FileText,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";
import "./ActivityLogs.css";

const categories = [
  "All Activities",
  "Salons",
  "Admins",
  "Subscriptions",
  "Payments",
  "Support",
  "Modules",
  "Settings",
  "Other",
];

function getCategory(message = "") {
  const value = String(message).toLowerCase();

  if (value.includes("salon")) return "Salons";
  if (value.includes("admin")) return "Admins";
  if (value.includes("subscription") || value.includes("plan")) {
    return "Subscriptions";
  }
  if (value.includes("payment") || value.includes("invoice")) {
    return "Payments";
  }
  if (value.includes("ticket") || value.includes("support")) {
    return "Support";
  }
  if (value.includes("module") || value.includes("permission")) {
    return "Modules";
  }
  if (value.includes("setting")) return "Settings";

  return "Other";
}

function getCategoryIcon(category) {
  const icons = {
    Salons: Store,
    Admins: Users,
    Subscriptions: CreditCard,
    Payments: CreditCard,
    Support: Headset,
    Modules: ShieldCheck,
    Settings,
    Other: FileText,
  };

  return icons[category] || Activity;
}

function getCategoryClass(category) {
  return category.toLowerCase();
}

function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return value || "Date not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  const date = parseDate(value);
  if (!date) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export default function ActivityLogs({
  data,
  search,
  setSearch,
}) {
  const logs = data?.logs || [];

  const [categoryFilter, setCategoryFilter] = useState("All Activities");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);

  const normalizedLogs = useMemo(() => {
    return logs.map((log, index) => ({
      ...log,
      displayId: log.id || `LOG-${index + 1}`,
      message: log.message || log.action || "Activity recorded",
      date: log.date || log.createdAt || "",
      category: getCategory(log.message || log.action || ""),
    }));
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = (search || "").toLowerCase().trim();

    return normalizedLogs.filter((log) => {
      const matchesSearch =
        !query ||
        String(log.displayId).toLowerCase().includes(query) ||
        String(log.message).toLowerCase().includes(query) ||
        String(log.category).toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All Activities" ||
        log.category === categoryFilter;

      const parsed = parseDate(log.date);
      const matchesDate =
        !dateFilter ||
        (parsed &&
          `${parsed.getFullYear()}-${String(
            parsed.getMonth() + 1
          ).padStart(2, "0")}-${String(parsed.getDate()).padStart(
            2,
            "0"
          )}` === dateFilter);

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [normalizedLogs, search, categoryFilter, dateFilter]);

  const categoryCounts = useMemo(() => {
    return normalizedLogs.reduce(
      (counts, log) => {
        counts[log.category] = (counts[log.category] || 0) + 1;
        return counts;
      },
      {}
    );
  }, [normalizedLogs]);

  const exportCsv = () => {
    const rows = [
      ["Log ID", "Activity", "Category", "Date"],
      ...filteredLogs.map((log) => [
        log.displayId,
        log.message,
        log.category,
        log.date,
      ]),
    ];

    const csv = rows
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "salon-platform-activity-logs.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All Activities");
    setDateFilter("");
  };

  return (
    <div className="activity-page">
      <div className="activity-page-heading">
        <div>
          <span className="activity-eyebrow">PLATFORM MONITORING</span>
          <h2>Activity Logs</h2>
          <p>
            Track important actions and changes across your platform.
          </p>
        </div>

        <button
          type="button"
          className="activity-export-btn"
          onClick={exportCsv}
          disabled={filteredLogs.length === 0}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Overview */}
      <div className="activity-overview-grid">
        <div className="activity-overview-card">
          <div className="activity-overview-icon">
            <Activity size={21} />
          </div>
          <div>
            <span>Total Activities</span>
            <strong>{logs.length}</strong>
          </div>
        </div>

        <div className="activity-overview-card">
          <div className="activity-overview-icon salon">
            <Store size={21} />
          </div>
          <div>
            <span>Salon Activities</span>
            <strong>{categoryCounts.Salons || 0}</strong>
          </div>
        </div>

        <div className="activity-overview-card">
          <div className="activity-overview-icon payment">
            <CreditCard size={21} />
          </div>
          <div>
            <span>Payment Activities</span>
            <strong>{categoryCounts.Payments || 0}</strong>
          </div>
        </div>

        <div className="activity-overview-card">
          <div className="activity-overview-icon support">
            <Headset size={21} />
          </div>
          <div>
            <span>Support Activities</span>
            <strong>{categoryCounts.Support || 0}</strong>
          </div>
        </div>
      </div>

      {/* Activity list */}
      <section className="activity-panel">
        <div className="activity-panel-heading">
          <div>
            <h3>Platform Activity History</h3>
            <p>
              Showing {filteredLogs.length} of {logs.length} activities
            </p>
          </div>

          <span className="activity-live-label">
            <span />
            Recorded activities
          </span>
        </div>

        <div className="activity-filters">
          <div className="activity-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search activity or log ID..."
              value={search || ""}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label className="activity-date-filter">
            <CalendarDays size={16} />
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter by date"
            />
          </label>

          <button
            type="button"
            className="activity-clear-btn"
            onClick={clearFilters}
          >
            <RefreshCw size={14} />
            Clear
          </button>
        </div>

        <div className="activity-list">
          {filteredLogs.map((log) => {
            const Icon = getCategoryIcon(log.category);

            return (
              <div className="activity-log-row" key={log.displayId}>
                <div className={`activity-log-icon ${getCategoryClass(log.category)}`}>
                  <Icon size={19} />
                </div>

                <div className="activity-log-content">
                  <div className="activity-log-top">
                    <strong>{log.message}</strong>
                    <span className={`activity-category ${getCategoryClass(log.category)}`}>
                      {log.category}
                    </span>
                  </div>

                  <div className="activity-log-meta">
                    <span>{log.displayId}</span>
                    <span className="activity-meta-dot">•</span>
                    <span>{formatDate(log.date)}</span>
                    {formatTime(log.date) && (
                      <>
                        <span className="activity-meta-dot">•</span>
                        <span>{formatTime(log.date)}</span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="activity-view-btn"
                  onClick={() => setSelectedLog(log)}
                  aria-label={`View ${log.displayId}`}
                >
                  <Eye size={16} />
                  <span>View</span>
                </button>
              </div>
            );
          })}

          {filteredLogs.length === 0 && (
            <div className="activity-empty">
              <Activity size={34} />
              <strong>No activities found</strong>
              <span>
                Try changing your search or filters. New platform actions
                will appear here when they are recorded.
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Details modal */}
      {selectedLog && (
        <div
          className="activity-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedLog(null);
            }
          }}
        >
          <div className="activity-modal">
            <div className="activity-modal-header">
              <div>
                <span className="activity-eyebrow">ACTIVITY DETAILS</span>
                <h3>Log Information</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="activity-detail-list">
              <div>
                <span>Log ID</span>
                <strong>{selectedLog.displayId}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{selectedLog.category}</strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{formatDate(selectedLog.date)}</strong>
              </div>

              <div>
                <span>Time</span>
                <strong>
                  {formatTime(selectedLog.date) || "Not available"}
                </strong>
              </div>

              <div className="activity-detail-description">
                <span>Activity Description</span>
                <p>{selectedLog.message}</p>
              </div>
            </div>

            <div className="activity-modal-footer">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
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
