
import { useEffect, useMemo, useState } from "react";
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
  FileText,
  Eye,
  X,
  RefreshCw,
  Filter,
} from "lucide-react";

import { getAllActivityLogs } from "../../../services/adminService";
import "./ActivityLogs.css";

const categories = [
  "All Activities",
  "Salons",
  "Owners",
  "Subscriptions",
  "Payments",
  "Support",
  "Settings",
  "Other",
];

const categoryConfig = {
  Salons: { icon: Store, color: "salon" },
  Owners: { icon: Users, color: "owners" },
  Subscriptions: { icon: CreditCard, color: "subscriptions" },
  Payments: { icon: CreditCard, color: "payments" },
  Support: { icon: Headset, color: "support" },
  Settings: { icon: Settings, color: "settings" },
  Other: { icon: FileText, color: "other" },
};

const categoryMap = {
  Business: "Salons",
  Salons: "Salons",
  Owners: "Owners",
  Subscriptions: "Subscriptions",
  Payments: "Payments",
  Support: "Support",
  Settings: "Settings",
  Other: "Other",
};

function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);

  if (!date) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  const date = parseDate(value);

  if (!date) return "Time unavailable";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getLocalDate(value) {
  const date = parseDate(value);
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function escapeCsv(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export default function ActivityLogs({
  search = "",
  setSearch,
}) {
  const [logs, setLogs] = useState([]);
  const [totalActivities, setTotalActivities] = useState(0);

  const [categoryFilter, setCategoryFilter] =
    useState("All Activities");

  const [dateFilter, setDateFilter] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // FETCH ACTIVITY LOGS FROM MONGODB
  // =====================================

  const fetchActivityLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllActivityLogs({
        search: search.trim(),
        category: categoryFilter,
        date: dateFilter,
        page: 1,
        limit: 500,
      });

      const fetchedLogs = response.logs || [];

      setLogs(fetchedLogs);
      setTotalActivities(
        response.total ?? fetchedLogs.length
      );
    } catch (err) {
      console.error("Activity logs fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load activity logs."
      );

      setLogs([]);
      setTotalActivities(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivityLogs();
  }, [search, categoryFilter, dateFilter]);

  // =====================================
  // NORMALIZE ACTIVITY RECORDS
  // =====================================

  const normalizedLogs = useMemo(() => {
    return logs.map((log, index) => {
      const message =
        log.message ||
        log.description ||
        log.action ||
        "Activity recorded";

      const date =
        log.date ||
        log.createdAt ||
        "";

      return {
        ...log,
        displayId:
          log.id ||
          log._id ||
          `LOG-${index + 1}`,
        message,
        date,
        category:
          categoryMap[log.category] || "Other",
      };
    });
  }, [logs]);

  // =====================================
  // STATISTICS
  // =====================================

  const categoryCounts = useMemo(() => {
    return normalizedLogs.reduce((counts, log) => {
      counts[log.category] =
        (counts[log.category] || 0) + 1;

      return counts;
    }, {});
  }, [normalizedLogs]);

  const todayCount = useMemo(() => {
    const today = getLocalDate(new Date());

    return normalizedLogs.filter(
      (log) => getLocalDate(log.date) === today
    ).length;
  }, [normalizedLogs]);

  // =====================================
  // CSV EXPORT
  // =====================================

  const exportCsv = () => {
    if (!normalizedLogs.length) return;

    const rows = [
      ["Log ID", "Activity", "Category", "Date", "Time", "Performed By"],

      ...normalizedLogs.map((log) => [
        log.displayId,
        log.message,
        log.category,
        formatDate(log.date),
        formatTime(log.date),
        getActorName(log),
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

  // =====================================
  // CLEAR FILTERS
  // =====================================

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All Activities");
    setDateFilter("");
  };

  // =====================================
  // ACTIVITY PERFORMER
  // =====================================

  function getActorName(log) {
    return (
      log.actor?.name ||
      log.user?.name ||
      log.performedBy?.name ||
      log.createdBy?.name ||
      ""
    );
  }

  const selectedActor = selectedLog
    ? getActorName(selectedLog)
    : "";

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="activity-page">

      {/* PAGE HEADER */}

      <div className="activity-page-heading">
        <div>
          <span className="activity-eyebrow">
            PLATFORM MONITORING
          </span>

          <h2>Activity Logs</h2>

          <p>
            Monitor and review important actions performed across your platform.
          </p>
        </div>

        <button
          type="button"
          className="activity-export-btn"
          onClick={exportCsv}
          disabled={!normalizedLogs.length}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* OVERVIEW */}

      <div className="activity-overview-grid">

        <div className="activity-overview-card">
          <div className="activity-overview-icon">
            <Activity size={21} />
          </div>

          <div>
            <span>Total Activities</span>
            <strong>{totalActivities}</strong>
            <small>All recorded actions</small>
          </div>
        </div>

        <div className="activity-overview-card">
          <div className="activity-overview-icon salon">
            <Store size={21} />
          </div>

          <div>
            <span>Salon Activities</span>
            <strong>{categoryCounts.Salons || 0}</strong>
            <small>Business updates</small>
          </div>
        </div>

        <div className="activity-overview-card">
          <div className="activity-overview-icon payment">
            <CreditCard size={21} />
          </div>

          <div>
            <span>Payment Activities</span>
            <strong>{categoryCounts.Payments || 0}</strong>
            <small>Payment records</small>
          </div>
        </div>

        <div className="activity-overview-card">
          <div className="activity-overview-icon support">
            <Headset size={21} />
          </div>

          <div>
            <span>Today's Activities</span>
            <strong>{todayCount}</strong>
            <small>Actions recorded today</small>
          </div>
        </div>

      </div>

      {/* ACTIVITY HISTORY */}

      <section className="activity-panel">

        <div className="activity-panel-heading">
          <div>
            <span className="activity-eyebrow">
              AUDIT TRAIL
            </span>

            <h3>Platform Activity History</h3>

            <p>
              Showing {normalizedLogs.length} of {totalActivities} recorded activities
            </p>
          </div>

          <div className="activity-recorded-label">
            <span />
            Activity records
          </div>
        </div>

        {/* FILTERS */}

        <div className="activity-filters">

          <div className="activity-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search by activity or log ID..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="activity-category-filter">
            <Filter size={16} />

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <label className="activity-date-filter">
            <CalendarDays size={16} />

            <input
              type="date"
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
              aria-label="Filter activities by date"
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

        {/* ACTIVITY LIST */}

        <div className="activity-list">

          {loading && (
            <div className="activity-empty">
              <div>
                <RefreshCw size={30} />
              </div>

              <strong>Loading activities...</strong>

              <span>
                Fetching records from the platform database.
              </span>
            </div>
          )}

          {!loading && error && (
            <div className="activity-empty">
              <div>
                <Activity size={30} />
              </div>

              <strong>Unable to load activities</strong>

              <span>{error}</span>

              <button
                type="button"
                onClick={fetchActivityLogs}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && normalizedLogs.map((log) => {
            const config =
              categoryConfig[log.category] ||
              categoryConfig.Other;

            const Icon = config.icon;
            const actor = getActorName(log);

            return (
              <article
                className="activity-log-row"
                key={log.displayId}
              >

                <div className={`activity-log-icon ${config.color}`}>
                  <Icon size={19} />
                </div>

                <div className="activity-log-content">

                  <div className="activity-log-top">
                    <strong>{log.message}</strong>

                    <span className={`activity-category ${config.color}`}>
                      {log.category}
                    </span>
                  </div>

                  <div className="activity-log-meta">
                    <span>{log.displayId}</span>

                    <span className="activity-meta-dot">•</span>

                    <span>{formatDate(log.date)}</span>

                    <span className="activity-meta-dot">•</span>

                    <span>{formatTime(log.date)}</span>

                    {actor && (
                      <>
                        <span className="activity-meta-dot">•</span>
                        <span>By {actor}</span>
                      </>
                    )}
                  </div>

                </div>

                <button
                  type="button"
                  className="activity-view-btn"
                  onClick={() => setSelectedLog(log)}
                >
                  <Eye size={16} />
                  View
                </button>

              </article>
            );
          })}

          
{!loading && !error && !normalizedLogs.length && (
  <div className="activity-empty">
    <div>
      <Activity size={30} />
    </div>

    <strong>
      {search.trim() ||
      categoryFilter !== "All Activities" ||
      dateFilter
        ? "No activities found"
        : "No activity records available yet."}
    </strong>

    <span>
      {search.trim() ||
      categoryFilter !== "All Activities" ||
      dateFilter
        ? "No records match your current search or filters."
        : "New administrator actions will appear here once recorded."}
    </span>

    {(search.trim() ||
      categoryFilter !== "All Activities" ||
      dateFilter) && (
      <button
        type="button"
        onClick={clearFilters}
      >
        Clear filters
      </button>
    )}
  </div>
)}


        </div>

      </section>

      {/* ACTIVITY DETAILS MODAL */}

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
                <span className="activity-eyebrow">
                  AUDIT RECORD
                </span>

                <h3>Activity Details</h3>

                <p>{selectedLog.displayId}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="activity-modal-body">

              <div className="activity-detail-highlight">
                <div className={`activity-log-icon ${
                  categoryConfig[selectedLog.category]?.color || "other"
                }`}>
                  {(() => {
                    const Icon =
                      categoryConfig[selectedLog.category]?.icon ||
                      Activity;

                    return <Icon size={22} />;
                  })()}
                </div>

                <div>
                  <span>{selectedLog.category}</span>
                  <strong>{selectedLog.message}</strong>
                </div>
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
                  <strong>{formatTime(selectedLog.date)}</strong>
                </div>

                <div>
                  <span>Performed By</span>
                  <strong>
                    {selectedActor || "Not available in record"}
                  </strong>
                </div>

                <div className="activity-detail-description">
                  <span>Activity Description</span>
                  <p>{selectedLog.message}</p>
                </div>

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
