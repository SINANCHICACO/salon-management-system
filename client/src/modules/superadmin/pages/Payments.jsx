
import { useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  Search,
  Receipt,
  IndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Store,
  CalendarDays,
  X,
} from "lucide-react";
import "./Payments.css";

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

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function Payments({
  data,
  search,
  setSearch,
  openModal,
}) {
  const [selectedPayment, setSelectedPayment] = useState(null);

  const payments = data?.payments || [];
  const salons = data?.salons || [];
  const subscriptions = data?.subscriptions || [];

  const getSalonName = (salonId) =>
    salons.find((salon) => salon.id === salonId)?.name ||
    "Unknown salon";

  const getSubscription = (subscriptionId) =>
    subscriptions.find((subscription) => subscription.id === subscriptionId);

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

  const filteredPayments = useMemo(() => {
    const searchValue = search.toLowerCase();

    return payments.filter((payment) => {
      const salonName = getSalonName(payment.salon);

      return [
        payment.id,
        salonName,
        payment.date,
        payment.amount,
        payment.method,
        payment.reference,
        payment.status,
        payment.subscription,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchValue)
      );
    });
  }, [payments, salons, search]);

  const handleCreate = () => {
    if (salons.length === 0) {
      window.alert("Please create a salon before recording a payment.");
      return;
    }

    openModal("payment", {
      date: new Date().toISOString().slice(0, 10),
      method: "Bank Transfer",
      status: "Paid",
    });
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const viewPayment = (payment) => {
    setSelectedPayment(payment);
  };

  return (
    <div className="payments-page">
      {/* Page heading */}
      <div className="payments-page-heading">
        <div>
          <span className="payments-eyebrow">FINANCIAL MANAGEMENT</span>
          <h2>Payments & Invoices</h2>
          <p>
            Record manual payments, monitor collections and review salon
            payment history.
          </p>
        </div>

        <button
          className="payments-primary-btn"
          onClick={handleCreate}
        >
          <Plus size={18} />
          Record Payment
        </button>
      </div>

      {/* Summary cards */}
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

      {/* Payment history */}
      <section className="payments-panel">
        <div className="payments-panel-heading">
          <div>
            <h3>Payment History</h3>
            <p>All manually recorded salon payments</p>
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
              placeholder="Search payment, salon, reference or method..."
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
                <th>Salon</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Invoice</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <div className="payments-id">
                        <Receipt size={16} />
                        <strong>{payment.id}</strong>
                      </div>
                    </td>

                    <td>
                      <div className="payments-salon">
                        <Store size={14} />
                        <span>{getSalonName(payment.salon)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="payments-date">
                        <CalendarDays size={14} />
                        {formatDate(payment.date)}
                      </div>
                    </td>

                    <td>
                      <strong className="payments-amount">
                        {currency(payment.amount)}
                      </strong>
                    </td>

                    <td>{payment.method || "—"}</td>

                    <td>{payment.reference || "—"}</td>

                    <td>
                      <StatusBadge status={payment.status} />
                    </td>

                    <td>
                      <button
                        type="button"
                        className="payments-view-btn"
                        title="View payment details"
                        onClick={() => viewPayment(payment)}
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
                          onClick={handleCreate}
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

      {/* Invoice detail modal */}
      {selectedPayment && (
        <div
          className="payments-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPayment(null);
            }
          }}
        >
          <div
            className="payments-invoice-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-invoice-title"
          >
            <div className="payments-invoice-header">
              <div>
                <span className="payments-eyebrow">
                  PAYMENT RECORD
                </span>
                <h3 id="payment-invoice-title">Payment Details</h3>
              </div>

              <button
                type="button"
                className="payments-close-btn"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close payment details"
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
              <strong>{selectedPayment.id}</strong>
            </div>

            <div className="payments-invoice-amount">
              <span>Recorded amount</span>
              <strong>{currency(selectedPayment.amount)}</strong>
              <StatusBadge status={selectedPayment.status} />
            </div>

            <div className="payments-invoice-details">
              <div>
                <span>Salon</span>
                <strong>{getSalonName(selectedPayment.salon)}</strong>
              </div>

              <div>
                <span>Payment date</span>
                <strong>{formatDate(selectedPayment.date)}</strong>
              </div>

              <div>
                <span>Payment method</span>
                <strong>{selectedPayment.method || "—"}</strong>
              </div>

              <div>
                <span>Reference number</span>
                <strong>{selectedPayment.reference || "—"}</strong>
              </div>

              <div>
                <span>Subscription</span>
                <strong>
                  {selectedPayment.subscription || "Not linked"}
                </strong>
              </div>

              <div>
                <span>Subscription plan</span>
                <strong>
                  {getPlanLabel(
                    getSubscription(selectedPayment.subscription),
                    data?.plans || []
                  )}
                </strong>
              </div>
            </div>

            <div className="payments-invoice-footer">
              <p>
                This is a frontend payment record for demonstration purposes.
                It is not a tax invoice or proof of bank settlement.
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
          <strong>Manual payment records:</strong> No payment gateway is
          connected. These records are saved in browser localStorage.
          Downloadable tax invoices and verified payment reconciliation
          can be added in a later phase.
        </p>
      </div>
    </div>
  );
}

function getPlanLabel(subscription, plans) {
  if (!subscription) return "—";

  return (
    plans.find((plan) => plan.id === subscription.plan)?.name ||
    "Unknown plan"
  );
}
