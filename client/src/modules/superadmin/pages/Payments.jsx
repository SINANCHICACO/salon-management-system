
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  Search,
  Receipt,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Store,
  CalendarDays,
  X,
} from "lucide-react";

import {
  getAllPayments,
  createPayment,
} from "../../../services/adminService";

import {
  getAllBusinesses,
  getAllSubscriptions,
} from "../../../services/adminService";

import "./Payments.css";

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`payments-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

const initialForm = {
  business: "",
  subscription: "",
  amount: "",
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMethod: "Bank Transfer",
  transactionId: "",
  receiptNumber: "",
  status: "Paid",
  notes: "",
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [form, setForm] = useState(initialForm);

  // =====================================
  // LOAD DATA
  // =====================================

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [paymentResponse, businessResponse, subscriptionResponse] =
        await Promise.all([
          getAllPayments({ limit: 100 }),
          getAllBusinesses({ status: "active", limit: 100 }),
          getAllSubscriptions({ limit: 100 }),
        ]);

      setPayments(paymentResponse.payments || []);
      setBusinesses(businessResponse.businesses || []);
      setSubscriptions(subscriptionResponse.subscriptions || []);
    } catch (err) {
      console.error("Payments loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load payment information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // =====================================
  // SUMMARY
  // =====================================

  const totalCollected = payments
    .filter((payment) => payment.status === "Paid")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const pendingAmount = payments
    .filter((payment) => payment.status === "Pending")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const paidCount = payments.filter(
    (payment) => payment.status === "Paid"
  ).length;

  const failedCount = payments.filter(
    (payment) => payment.status === "Failed"
  ).length;

  // =====================================
  // SEARCH
  // =====================================

  const filteredPayments = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return payments.filter((payment) => {
      const businessName = payment.business?.name || "";

      return [
        payment._id,
        businessName,
        payment.transactionId,
        payment.receiptNumber,
        payment.paymentMethod,
        payment.status,
        payment.amount,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchValue)
      );
    });
  }, [payments, search]);

  // =====================================
  // FORM HANDLING
  // =====================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "business" ? { subscription: "" } : {}),
    }));
  };

  const availableSubscriptions = subscriptions.filter(
    (subscription) =>
      String(subscription.business?._id || subscription.business) ===
        form.business &&
      ["Active", "Trial"].includes(subscription.status)
  );

  const selectedSubscription = subscriptions.find(
    (subscription) =>
      String(subscription._id) === form.subscription
  );

  const openCreateModal = () => {
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const closeCreateModal = () => {
    if (saving) return;

    setShowModal(false);
    setForm(initialForm);
  };

  // =====================================
  // CREATE PAYMENT
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.business || !form.subscription) {
      setError("Please select a business and subscription.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Enter a valid payment amount.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await createPayment({
        ...form,
        amount: Number(form.amount),
      });

      if (response.success) {
        setShowModal(false);
        setForm(initialForm);
        await loadData();
      }
    } catch (err) {
      console.error("Create payment error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to record payment."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // VIEW PAYMENT
  // =====================================

  const getBusinessName = (payment) =>
    payment.business?.name || "Unknown business";

  const getPlanName = (payment) =>
    payment.subscription?.plan?.name || "—";

  return (
    <div className="payments-page">
      {/* PAGE HEADING */}

      <div className="payments-page-heading">
        <div>
          <span className="payments-eyebrow">
            FINANCIAL MANAGEMENT
          </span>

          <h2>Payments & Invoices</h2>

          <p>
            Record manual payments, monitor collections and review
            business payment history.
          </p>
        </div>

        <button
          className="payments-primary-btn"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Record Payment
        </button>
      </div>

      {error && !showModal && (
        <div className="payments-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="payments-summary-grid">
        <div className="payments-summary-card">
          <div className="payments-summary-icon">
            <Wallet size={20} />
          </div>

          <div>
            <span>Total Transactions</span>
            <strong>{payments.length}</strong>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon success">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Total Collected</span>
            <strong>{currency(totalCollected)}</strong>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon warning">
            <Clock size={20} />
          </div>

          <div>
            <span>Pending Amount</span>
            <strong>{currency(pendingAmount)}</strong>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon danger">
            <AlertCircle size={20} />
          </div>

          <div>
            <span>Failed Payments</span>
            <strong>{failedCount}</strong>
          </div>
        </div>

        <div className="payments-summary-card">
          <div className="payments-summary-icon">
            <Receipt size={20} />
          </div>

          <div>
            <span>Successful Payments</span>
            <strong>{paidCount}</strong>
          </div>
        </div>
      </div>

      {/* PAYMENT HISTORY */}

      <section className="payments-panel">
        <div className="payments-panel-heading">
          <div>
            <h3>Payment History</h3>
            <p>All manually recorded business payments</p>
          </div>

          <span className="payments-record-count">
            {filteredPayments.length} records
          </span>
        </div>

        <div className="payments-toolbar">
          <div className="payments-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search business, transaction or method..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="payments-table-wrap">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Business</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8">
                    <div className="payments-empty">
                      Loading payments...
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment._id}>
                    <td>
                      <div className="payments-id">
                        <Receipt size={16} />
                        <strong>
                          {payment.receiptNumber || payment._id.slice(-8)}
                        </strong>
                      </div>
                    </td>

                    <td>
                      <div className="payments-salon">
                        <Store size={14} />
                        <span>{getBusinessName(payment)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="payments-date">
                        <CalendarDays size={14} />
                        {formatDate(payment.paymentDate)}
                      </div>
                    </td>

                    <td>
                      <strong className="payments-amount">
                        {currency(payment.amount)}
                      </strong>
                    </td>

                    <td>{payment.paymentMethod || "—"}</td>

                    <td>
                      {payment.transactionId || "—"}
                    </td>

                    <td>
                      <StatusBadge status={payment.status} />
                    </td>

                    <td>
                      <button
                        type="button"
                        className="payments-view-btn"
                        onClick={() => setSelectedPayment(payment)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="payments-empty">
                      <Wallet size={34} />
                      <strong>No payments found</strong>

                      <span>
                        {search
                          ? "Try another search term."
                          : "Record your first payment to see it here."}
                      </span>

                      {!search && (
                        <button
                          className="payments-primary-btn"
                          onClick={openCreateModal}
                        >
                          <Plus size={16} />
                          Record Payment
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

      {/* CREATE PAYMENT MODAL */}

      {showModal && (
        <div
          className="payments-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCreateModal();
            }
          }}
        >
          <form
            className="payments-create-modal"
            onSubmit={handleSubmit}
          >
            <div className="payments-invoice-header">
              <div>
                <span className="payments-eyebrow">
                  FINANCIAL MANAGEMENT
                </span>
                <h3>Record Payment</h3>
              </div>

              <button
                type="button"
                className="payments-close-btn"
                onClick={closeCreateModal}
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="payments-error">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            <div className="payments-form-grid">
              <label>
                Business *
                <select
                  name="business"
                  value={form.business}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select business</option>

                  {businesses.map((business) => (
                    <option
                      key={business._id}
                      value={business._id}
                    >
                      {business.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Subscription *
                <select
                  name="subscription"
                  value={form.subscription}
                  onChange={handleChange}
                  required
                  disabled={!form.business}
                >
                  <option value="">Select subscription</option>

                  {availableSubscriptions.map((subscription) => (
                    <option
                      key={subscription._id}
                      value={subscription._id}
                    >
                      {subscription.plan?.name || "Subscription"} —{" "}
                      {subscription.status}
                    </option>
                  ))}
                </select>
              </label>

              {selectedSubscription && (
                <div className="payments-selected-info">
                  <span>Subscription amount</span>
                  <strong>
                    {currency(selectedSubscription.amount)}
                  </strong>
                </div>
              )}

              <label>
                Payment Amount *
                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  required
                />
              </label>

              <label>
                Payment Date *
                <input
                  type="date"
                  name="paymentDate"
                  value={form.paymentDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Payment Method *
                <select
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={handleChange}
                  required
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Payment Status *
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </label>

              <label>
                Transaction ID
                <input
                  type="text"
                  name="transactionId"
                  value={form.transactionId}
                  onChange={handleChange}
                  placeholder="Enter transaction ID"
                  maxLength="150"
                />
              </label>

              <label>
                Receipt Number
                <input
                  type="text"
                  name="receiptNumber"
                  value={form.receiptNumber}
                  onChange={handleChange}
                  placeholder="Enter receipt number"
                  maxLength="100"
                />
              </label>

              <label className="payments-full-width">
                Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional payment information..."
                  rows="3"
                  maxLength="1000"
                />
              </label>
            </div>

            <div className="payments-modal-actions">
              <button
                type="button"
                className="payments-cancel-btn"
                onClick={closeCreateModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="payments-primary-btn"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PAYMENT DETAILS MODAL */}

      {selectedPayment && (
        <div
          className="payments-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPayment(null);
            }
          }}
        >
          <div className="payments-invoice-modal">
            <div className="payments-invoice-header">
              <div>
                <span className="payments-eyebrow">
                  PAYMENT RECORD
                </span>
                <h3>Payment Details</h3>
              </div>

              <button
                type="button"
                className="payments-close-btn"
                onClick={() => setSelectedPayment(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="payments-invoice-brand">
              <div className="payments-invoice-logo">
                <Receipt size={23} />
              </div>

              <div>
                <strong>Salon Management System</strong>
                <span>Payment record</span>
              </div>
            </div>

            <div className="payments-invoice-number">
              <span>Payment ID</span>
              <strong>{selectedPayment._id}</strong>
            </div>

            <div className="payments-invoice-amount">
              <span>Recorded amount</span>
              <strong>{currency(selectedPayment.amount)}</strong>
              <StatusBadge status={selectedPayment.status} />
            </div>

            <div className="payments-invoice-details">
              <div>
                <span>Business</span>
                <strong>{getBusinessName(selectedPayment)}</strong>
              </div>

              <div>
                <span>Payment Date</span>
                <strong>{formatDate(selectedPayment.paymentDate)}</strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>{selectedPayment.paymentMethod}</strong>
              </div>

              <div>
                <span>Transaction ID</span>
                <strong>{selectedPayment.transactionId || "—"}</strong>
              </div>

              <div>
                <span>Receipt Number</span>
                <strong>{selectedPayment.receiptNumber || "—"}</strong>
              </div>

              <div>
                <span>Subscription</span>
                <strong>
                  {selectedPayment.subscription?.plan?.name || "—"}
                </strong>
              </div>

              <div>
                <span>Received By</span>
                <strong>
                  {selectedPayment.receivedBy?.name || "—"}
                </strong>
              </div>

              <div>
                <span>Notes</span>
                <strong>{selectedPayment.notes || "—"}</strong>
              </div>
            </div>

            <div className="payments-invoice-footer">
              <p>
                This is a manually recorded payment. It does not represent
                automatic bank verification.
              </p>

              <button
                type="button"
                className="payments-primary-btn"
                onClick={() => setSelectedPayment(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="payments-info-note">
        <AlertCircle size={18} />

        <p>
          <strong>Manual payment records:</strong> Payments are stored
          securely in the database. No payment gateway is connected.
        </p>
      </div>
    </div>
  );
}
