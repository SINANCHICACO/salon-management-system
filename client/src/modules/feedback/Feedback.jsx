
import { useEffect, useMemo, useState } from "react";
import {
  Star,
  MessageSquareText,
  ThumbsUp,
  AlertCircle,
  Search,
  Filter,
  Eye,
  Send,
  Clock,
  X,
} from "lucide-react";

import {
  getFeedback,
  updateFeedbackStatus,
  respondToFeedback,
} from "../../services/feedbackService";

import "./Feedback.css";

const STATUS_OPTIONS = ["All", "New", "In Review", "Resolved"];

const getStatusClass = (status) => {
  if (status === "Resolved") return "resolved";
  if (status === "In Review") return "review";
  return "new";
};

const formatDate = (date) => {
  if (!date) return "-";

  const dateOnly = String(date).split("T")[0];
  const parsedDate = new Date(`${dateOnly}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function RatingStars({ rating = 0, size = 16 }) {
  return (
    <div className="feedback-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          fill={star <= rating ? "currentColor" : "none"}
          className={star <= rating ? "star-filled" : "star-empty"}
        />
      ))}
    </div>
  );
}

export default function Feedback() {
  const [feedback, setFeedback] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [responseText, setResponseText] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // LOAD FEEDBACK FROM DATABASE
  // --------------------------------------------------

  const loadFeedback = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getFeedback({ limit: 500 });

      setFeedback(response.feedback || []);
    } catch (err) {
      console.error("Feedback loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load feedback. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeedback();
  }, []);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const stats = useMemo(() => {
    const total = feedback.length;

    const average = total
      ? feedback.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
        total
      : 0;

    return {
      total,
      average: average.toFixed(1),

      positive: feedback.filter((item) => item.rating >= 4).length,

      complaints: feedback.filter((item) => item.rating <= 2).length,

      pending: feedback.filter((item) => item.status !== "Resolved").length,
    };
  }, [feedback]);

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredFeedback = useMemo(() => {
    const term = search.trim().toLowerCase();

    return feedback.filter((item) => {
      const matchesSearch =
        !term ||
        (item.customer || "").toLowerCase().includes(term) ||
        (item.phone || "").toLowerCase().includes(term) ||
        (item.service || "").toLowerCase().includes(term) ||
        (item.employee || "").toLowerCase().includes(term) ||
        (item.message || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesRating =
        ratingFilter === "All" ||
        item.rating === Number(ratingFilter);

      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesRating &&
        matchesCategory
      );
    });
  }, [
    feedback,
    search,
    statusFilter,
    ratingFilter,
    categoryFilter,
  ]);

  // --------------------------------------------------
  // OPEN FEEDBACK DETAILS
  // --------------------------------------------------

  const openDetails = (item) => {
    setSelectedFeedback(item);
    setResponseText(item.response || "");
  };

  const closeDetails = () => {
    if (saving || updatingStatus) return;

    setSelectedFeedback(null);
    setResponseText("");
  };

  // --------------------------------------------------
  // UPDATE FEEDBACK STATUS
  // --------------------------------------------------

  const updateStatus = async (id, status) => {
    try {
      setUpdatingStatus(true);
      setError("");

      const response = await updateFeedbackStatus(id, status);

      const updatedItem = response.feedback;

      setFeedback((current) =>
        current.map((item) =>
          item._id === id ? updatedItem : item
        )
      );

      setSelectedFeedback((current) =>
        current && current._id === id
          ? updatedItem
          : current
      );
    } catch (err) {
      console.error("Feedback status update error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to update feedback status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // --------------------------------------------------
  // SAVE SALON RESPONSE
  // --------------------------------------------------

  const saveResponse = async () => {
    if (!selectedFeedback) return;

    if (!responseText.trim()) {
      window.alert("Please enter a response before saving.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await respondToFeedback(
        selectedFeedback._id,
        responseText.trim()
      );

      const updatedItem = response.feedback;

      setFeedback((current) =>
        current.map((item) =>
          item._id === updatedItem._id ? updatedItem : item
        )
      );

      setSelectedFeedback(updatedItem);
      setResponseText(updatedItem.response || "");

      window.alert("Response saved successfully.");
    } catch (err) {
      console.error("Feedback response error:", err);

      window.alert(
        err.response?.data?.message ||
          "Unable to save your response."
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // EXPORT CSV
  // --------------------------------------------------

  const exportCSV = () => {
    const headers = [
      "Customer",
      "Phone",
      "Service",
      "Employee",
      "Rating",
      "Category",
      "Date",
      "Status",
      "Feedback",
      "Response",
    ];

    const rows = filteredFeedback.map((item) => [
      item.customer,
      item.phone,
      item.service,
      item.employee,
      item.rating,
      item.category,
      formatDate(item.date),
      item.status,
      item.message,
      item.response,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "salon-feedback.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // --------------------------------------------------
  // CLEAR FILTERS
  // --------------------------------------------------

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setRatingFilter("All");
    setCategoryFilter("All");
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
  <div className="feedback-page">

    <div className="page-breadcrumb">
      <span>Customer Growth</span>
      <span className="breadcrumb-separator">/</span>
      <strong>Feedback & Reviews</strong>
    </div>

    <div className="feedback-page-header">
        <div>
          <h1>Feedback & Reviews</h1>
          <p>
            Monitor customer satisfaction and manage feedback.
          </p>
        </div>

        <button
          className="feedback-export-btn"
          onClick={exportCSV}
          disabled={loading || filteredFeedback.length === 0}
        >
          Export CSV
        </button>
      </div>

      {/* STATISTICS */}

      <div className="feedback-stats-grid">
        <div className="feedback-stat-card">
          <div className="feedback-stat-icon maroon">
            <MessageSquareText size={21} />
          </div>

          <div>
            <span>Total Reviews</span>
            <h2>{stats.total}</h2>
            <small>Customer feedback received</small>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon gold">
            <Star size={21} />
          </div>

          <div>
            <span>Average Rating</span>
            <h2>{stats.average} / 5</h2>
            <small>Across all reviews</small>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon green">
            <ThumbsUp size={21} />
          </div>

          <div>
            <span>Positive Reviews</span>
            <h2>{stats.positive}</h2>
            <small>Rated 4 or 5 stars</small>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon red">
            <AlertCircle size={21} />
          </div>

          <div>
            <span>Complaints</span>
            <h2>{stats.complaints}</h2>
            <small>Rated 1 or 2 stars</small>
          </div>
        </div>

        <div className="feedback-stat-card">
          <div className="feedback-stat-icon blue">
            <Clock size={21} />
          </div>

          <div>
            <span>Awaiting Action</span>
            <h2>{stats.pending}</h2>
            <small>Not yet resolved</small>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}

      <div className="feedback-toolbar">
        <div className="feedback-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search customer, service, employee..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          className={`feedback-filter-btn ${
            showFilters ? "active" : ""
          }`}
          onClick={() => setShowFilters((current) => !current)}
        >
          <Filter size={17} />
          Filters
        </button>
      </div>

      {/* FILTERS */}

      {showFilters && (
        <div className="feedback-filter-panel">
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
            Rating

            <select
              value={ratingFilter}
              onChange={(event) =>
                setRatingFilter(event.target.value)
              }
            >
              <option value="All">All Ratings</option>

              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Stars
                </option>
              ))}
            </select>
          </label>

          <label>
            Category

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="All">All Categories</option>
              <option>Service Quality</option>
              <option>Staff Behaviour</option>
              <option>Cleanliness</option>
              <option>Waiting Time</option>
              <option>Pricing</option>
              <option>Other</option>
            </select>
          </label>

          <button
            className="feedback-clear-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* FEEDBACK TABLE */}

      <div className="feedback-content-card">
        <div className="feedback-content-heading">
          <div>
            <h3>Customer Reviews</h3>

            <p>
              Showing {filteredFeedback.length} of {feedback.length} reviews
            </p>
          </div>
        </div>

        {error && (
          <div style={{ padding: "15px", color: "#b42318" }}>
            {error}

            <button
              onClick={loadFeedback}
              style={{ marginLeft: "12px" }}
            >
              Retry
            </button>
          </div>
        )}

        <div className="feedback-table-wrapper">
          <table className="feedback-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service / Employee</th>
                <th>Rating</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">
                    <div className="feedback-empty">
                      <Clock size={30} />
                      <strong>Loading feedback...</strong>
                      <span>Please wait.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredFeedback.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="feedback-customer-cell">
                          <div className="feedback-avatar">
                            {(item.customer || "?").charAt(0)}
                          </div>

                          <div>
                            <strong>{item.customer}</strong>
                            <span>{item.phone}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="feedback-service-cell">
                          <strong>{item.service}</strong>
                          <span>{item.employee}</span>
                        </div>
                      </td>

                      <td>
                        <div className="feedback-rating-cell">
                          <RatingStars
                            rating={item.rating}
                            size={14}
                          />

                          <span>{item.rating}.0</span>
                        </div>
                      </td>

                      <td>
                        <span className="feedback-category">
                          {item.category}
                        </span>
                      </td>

                      <td>{formatDate(item.date)}</td>

                      <td>
                        <span
                          className={`feedback-status ${getStatusClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="feedback-view-btn"
                          onClick={() => openDetails(item)}
                          title="View feedback"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredFeedback.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        <div className="feedback-empty">
                          <MessageSquareText size={30} />

                          <strong>No feedback found</strong>

                          <span>
                            Try changing your search or filters.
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

      {/* FEEDBACK DETAILS MODAL */}

      {selectedFeedback && (
        <div
          className="feedback-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="feedback-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="feedback-modal-header">
              <div>
                <h2>Feedback Details</h2>
                <p>
                  Review customer feedback and manage the response.
                </p>
              </div>

              <button
                className="feedback-modal-close"
                onClick={closeDetails}
                disabled={saving || updatingStatus}
              >
                <X size={20} />
              </button>
            </div>

            <div className="feedback-modal-body">
              {/* CUSTOMER */}

              <div className="feedback-detail-customer">
                <div className="feedback-detail-avatar">
                  {(selectedFeedback.customer || "?").charAt(0)}
                </div>

                <div>
                  <h3>{selectedFeedback.customer}</h3>
                  <span>{selectedFeedback.phone}</span>
                </div>
              </div>

              {/* DETAILS */}

              <div className="feedback-detail-grid">
                <div>
                  <span>Service</span>
                  <strong>{selectedFeedback.service}</strong>
                </div>

                <div>
                  <span>Employee</span>
                  <strong>{selectedFeedback.employee}</strong>
                </div>

                <div>
                  <span>Date</span>
                  <strong>{formatDate(selectedFeedback.date)}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selectedFeedback.category}</strong>
                </div>
              </div>

              {/* RATING */}

              <div className="feedback-detail-rating">
                <span>Customer Rating</span>

                <div>
                  <RatingStars
                    rating={selectedFeedback.rating}
                    size={20}
                  />

                  <strong>{selectedFeedback.rating} / 5</strong>
                </div>
              </div>

              {/* CUSTOMER MESSAGE */}

              <div className="feedback-message-box">
                <span>Customer Feedback</span>
                <p>{selectedFeedback.message}</p>
              </div>

              {/* SALON RESPONSE */}

              <div className="feedback-response-section">
                <label htmlFor="feedback-response">
                  Salon Response
                </label>

                <textarea
                  id="feedback-response"
                  rows="4"
                  placeholder="Write a response to the customer..."
                  value={responseText}
                  onChange={(event) =>
                    setResponseText(event.target.value)
                  }
                  disabled={saving}
                />

                {selectedFeedback.response && (
                  <small>
                    Previously saved response is shown above.
                  </small>
                )}
              </div>

              {/* STATUS */}

              <div className="feedback-status-section">
                <label>Update Status</label>

                <select
                  value={selectedFeedback.status}
                  disabled={updatingStatus || saving}
                  onChange={(event) =>
                    updateStatus(
                      selectedFeedback._id,
                      event.target.value
                    )
                  }
                >
                  <option>New</option>
                  <option>In Review</option>
                  <option>Resolved</option>
                </select>
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="feedback-modal-footer">
              <button
                className="feedback-cancel-btn"
                onClick={closeDetails}
                disabled={saving || updatingStatus}
              >
                Close
              </button>

              <button
                className="feedback-save-btn"
                onClick={saveResponse}
                disabled={saving || updatingStatus}
              >
                <Send size={16} />

                {saving ? "Saving..." : "Save Response"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
