
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus, Search, ShoppingCart, IndianRupee, Receipt, Trash2,
  X, CheckCircle, Printer, UserRound
} from "lucide-react";
import "../daily-operations.css";
import "./Billing.css";

import {
  getCustomers,
  getEmployeeCustomers,
} from "../../services/customerService";

import {
  getServices,
  getEmployeeServices,
} from "../../services/serviceService";

import {
  getInvoices,
  createInvoice,
  getEmployeeInvoices,
  createEmployeeInvoice,
  getBillableAppointments,
  getEmployeeBillableAppointments,
} from "../../services/invoiceService";

const money = (n) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(Number(n) || 0);

const unwrapList = (response, key) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.data?.[key])) return response.data[key];
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const normalizeCustomer = (customer) => ({
  ...customer,
  id: customer._id || customer.id,
  name: customer.name || "",
  phone: customer.phone || "",
});

const normalizeAppointment = (appointment) => ({
  ...appointment,
  id: appointment._id || appointment.id,
  customerName:
    appointment.customer?.name ||
    appointment.customerName ||
    appointment.customer ||
    "Walk-in Customer",
  customerPhone:
    appointment.phone ||
    appointment.customer?.phone ||
    appointment.customerPhone ||
    "",
  serviceName:
    appointment.service?.name ||
    appointment.serviceName ||
    (typeof appointment.service === "string" ? appointment.service : ""),
  serviceId:
    appointment.serviceId ||
    appointment.service?._id ||
    appointment.service?._id?.toString?.() ||
    "",
  date: appointment.date,
  time: appointment.time,
  bookingType: appointment.bookingType || "Appointment",
  source: appointment.source || "Reception",
});

const normalizeService = (service) => ({
  ...service,
  id: service._id || service.id,
  name: service.name || "",
  price: Number(service.price) || 0,
  duration: Number(service.duration) || 0,
});

const normalizeInvoice = (invoice) => {
  const items = (invoice.items || []).map((item) => ({
    serviceId: item.service?._id || item.service || item.serviceId || "",
    name: item.serviceName || item.name || "Service",
    price: Number(item.price) || 0,
    duration: Number(item.duration) || 0,
    quantity: Number(item.quantity) || 1,
    lineTotal: Number(item.lineTotal) ||
      (Number(item.price || 0) * Number(item.quantity || 1)),
  }));

  return {
    ...invoice,
    id: invoice._id || invoice.id,
    number: invoice.invoiceNumber || invoice.number || "—",
    date: invoice.invoiceDate || invoice.date || invoice.createdAt,
    customerName: invoice.customerName || invoice.customer?.name || "Walk-in Customer",
    customerPhone: invoice.customerPhone || invoice.customer?.phone || "",
    items,
    subtotal: Number(invoice.subtotal) || 0,
    discount: Number(invoice.discount) || 0,
    taxRate: Number(invoice.taxRate) || 0,
    taxAmount: Number(invoice.taxAmount) || 0,
    total: Number(invoice.total) || 0,
    paidAmount: Number(invoice.paidAmount) || 0,
    paymentMethod: invoice.paymentMethod || "Cash",
    paymentStatus: invoice.paymentStatus || "Pending",
  };
};

export default function Billing({ mode = "owner" }) {
  const isEmployee = mode === "employee";

  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // Values are stored as "customer:<id>" or "appointment:<id>".
  const [customerSelection, setCustomerSelection] = useState("");
  const [cart, setCart] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState("0");
  const [discountType, setDiscountType] = useState("amount");
  const [taxRate, setTaxRate] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [search, setSearch] = useState("");
  const [invoiceView, setInvoiceView] = useState(null);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const selectedCustomerId = customerSelection.startsWith("customer:")
    ? customerSelection.slice("customer:".length)
    : "";

  const selectedAppointmentId = customerSelection.startsWith("appointment:")
    ? customerSelection.slice("appointment:".length)
    : "";

  const customer = customers.find(
    (c) => String(c.id) === String(selectedCustomerId)
  );

  const selectedAppointment = appointments.find(
    (item) => String(item.id) === String(selectedAppointmentId)
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const discountValue = discountType === "percent"
    ? subtotal * Math.min(100, Math.max(0, Number(discount) || 0)) / 100
    : Math.min(subtotal, Math.max(0, Number(discount) || 0));

  const taxableAmount = Math.max(0, subtotal - discountValue);

  const taxAmount =
    taxableAmount * Math.min(100, Math.max(0, Number(taxRate) || 0)) / 100;

  const total = taxableAmount + taxAmount;

  const loadBillingData = useCallback(async () => {
    setPageError("");

    try {
      const [
        customerResponse,
        serviceResponse,
        invoiceResponse,
        appointmentResponse,
      ] = await Promise.all([
        isEmployee ? getEmployeeCustomers() : getCustomers(),
        isEmployee ? getEmployeeServices() : getServices(),
        isEmployee ? getEmployeeInvoices() : getInvoices(),
        isEmployee
          ? getEmployeeBillableAppointments()
          : getBillableAppointments(),
      ]);

      

      setCustomers(
        unwrapList(customerResponse, "customers")
          .map(normalizeCustomer)
          .filter((item) => item.status !== "Inactive")
      );

      setServices(
        unwrapList(serviceResponse, "services")
          .map(normalizeService)
          .filter((item) => item.status === "Active")
      );

      setInvoices(
        unwrapList(invoiceResponse, "invoices")
          .map(normalizeInvoice)
      );

      setAppointments(
        unwrapList(appointmentResponse, "appointments")
          .map(normalizeAppointment)
      );
    } catch (err) {
      console.error("Load billing data error:", err);

      setPageError(
        err.response?.data?.message ||
        "Unable to load billing data. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isEmployee]);

  useEffect(() => {
    loadBillingData();
  }, [loadBillingData]);

  const filteredInvoices = useMemo(() => {
    const term = search.toLowerCase().trim();

    return invoices.filter((inv) =>
      !term ||
      String(inv.number).toLowerCase().includes(term) ||
      inv.customerName.toLowerCase().includes(term) ||
      inv.customerPhone.includes(term)
    );
  }, [invoices, search]);

  const addService = () => {
    const selected = services.find(
      (s) => String(s.id) === String(serviceId)
    );

    if (!selected) {
      setError("Select a service first.");
      return;
    }

    setError("");

    setCart((current) => {
      const existing = current.find(
        (item) => String(item.serviceId) === String(selected.id)
      );

      if (existing) {
        return current.map((item) =>
          String(item.serviceId) === String(selected.id)
            ? { ...item, quantity: item.quantity + Number(quantity) }
            : item
        );
      }

      return [
        ...current,
        {
          serviceId: selected.id,
          name: selected.name,
          price: Number(selected.price),
          duration: Number(selected.duration),
          quantity: Number(quantity),
        },
      ];
    });

    setServiceId("");
    setQuantity(1);
  };

  const updateQuantity = (id, value) => {
    const nextValue = Math.max(1, Math.min(99, Number(value) || 1));

    setCart((current) =>
      current.map((item) =>
        String(item.serviceId) === String(id)
          ? { ...item, quantity: nextValue }
          : item
      )
    );
  };

  const removeItem = (id) =>
    setCart((current) =>
      current.filter(
        (item) => String(item.serviceId) !== String(id)
      )
    );

  const resetBill = () => {
    setCustomerSelection("");
    setCart([]);
    setDiscount("0");
    setDiscountType("amount");
    setTaxRate("0");
    setPaymentMethod("Cash");
    setPaymentStatus("Paid");
    setError("");
  };

  const handleCustomerSelection = (value) => {
    setCustomerSelection(value);
    setError("");

    if (!value.startsWith("appointment:")) return;

    const selected = appointments.find(
      (item) => String(item.id) === value.slice("appointment:".length)
    );

    if (!selected) return;

    // Pre-fill the booked service when it can be matched to an active service.
    const bookedService = services.find((service) =>
      (selected.serviceId &&
        String(service.id) === String(selected.serviceId)) ||
      (selected.serviceName &&
        service.name.trim().toLowerCase() ===
          selected.serviceName.trim().toLowerCase())
    );

    if (bookedService) {
      setCart([{
        serviceId: bookedService.id,
        name: bookedService.name,
        price: bookedService.price,
        duration: bookedService.duration,
        quantity: 1,
      }]);
    } else {
      setCart([]);
    }
  };

  const saveBill = async () => {
    if (!customer && !selectedAppointment) {
      setError("Please select a customer or an appointment.");
      return;
    }

    if (!cart.length) {
      setError("Add at least one service to the bill.");
      return;
    }

    if (total <= 0) {
      setError("The bill total must be greater than zero.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...(selectedAppointment
          ? { appointmentId: selectedAppointment.id }
          : { customerId: customer.id }),
        items: cart.map((item) => ({
          serviceId: item.serviceId,
          quantity: item.quantity,
        })),
        discount: discountValue,
        discountType: "amount",
        taxRate: Number(taxRate) || 0,
        paymentMethod,
        paymentStatus,
      };

      const response = isEmployee
        ? await createEmployeeInvoice(payload)
        : await createInvoice(payload);

      const created =
        response?.invoice ||
        response?.data?.invoice ||
        response?.data ||
        response;

      const invoice = normalizeInvoice(created);

      // Reload from the server so history and customer totals stay authoritative.
      await loadBillingData();

      resetBill();
      setInvoiceView(invoice);
    } catch (err) {
      console.error("Create invoice error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to create invoice. Please check the selected customer and services."
      );
    } finally {
      setSaving(false);
    }
  };

  const printInvoice = (invoice) => {
    const printWindow = window.open("", "_blank", "width=800,height=700");

    if (!printWindow) {
      window.alert("Please allow pop-ups to print the invoice.");
      return;
    }

    const rows = invoice.items.map((item) => `
      <tr>
        <td>${item.name}</td>
        <td>${item.quantity}</td>
        <td>${money(item.price)}</td>
        <td>${money(item.price * item.quantity)}</td>
      </tr>
    `).join("");

    printWindow.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>${invoice.number}</title>
        <style>
          body{font-family:Arial,sans-serif;padding:35px;color:#35121d}
          h1{margin-bottom:4px}
          small{color:#777}
          table{width:100%;border-collapse:collapse;margin-top:25px}
          th,td{padding:12px;border-bottom:1px solid #ddd;text-align:left}
          .total{text-align:right;margin-top:25px;line-height:2}
        </style>
      </head>
      <body>
        <h1>Salon Management</h1>
        <small>Customer Invoice</small>
        <hr/>
        <h3>${invoice.number}</h3>
        <p>Customer: ${invoice.customerName}<br/>Phone: ${invoice.customerPhone}</p>
        <p>Date: ${new Date(invoice.date).toLocaleString("en-IN")}</p>
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="total">
          Subtotal: ${money(invoice.subtotal)}<br/>
          Discount: -${money(invoice.discount)}<br/>
          Tax (${invoice.taxRate}%): ${money(invoice.taxAmount)}<br/>
          <strong>Grand Total: ${money(invoice.total)}</strong><br/>
          Paid: ${money(invoice.paidAmount)}<br/>
          Payment Status: ${invoice.paymentStatus}<br/>
          Payment Method: ${invoice.paymentMethod}
        </div>
        <script>window.onload=()=>window.print();<\/script>
      </body>
      </html>
    `);

    printWindow.document.close();
  };

  const todayInvoices = invoices.filter(
    (invoice) =>
      new Date(invoice.date).toDateString() === new Date().toDateString()
  );

  return (
    <div className="daily-page billing-page">
      <div className="page-breadcrumb">
        <span>Overview</span>
        <span className="breadcrumb-separator">/</span>
        <span className="current">POS & Billing</span>
      </div>

      <div className="daily-header">
        <div>
          <h1>POS & Billing</h1>
          <p>Create customer bills and manage invoices.</p>
        </div>
      </div>

      {pageError && <div className="daily-error">{pageError}</div>}

      <div className="daily-stats">
        <div className="daily-stat">
          <Receipt />
          <span>Total Invoices</span>
          <strong>{invoices.length}</strong>
        </div>

        <div className="daily-stat">
          <IndianRupee />
          <span>Total Sales</span>
          <strong>
            {money(invoices.reduce((s, i) => s + i.total, 0))}
          </strong>
        </div>

        <div className="daily-stat">
          <ShoppingCart />
          <span>Today's Bills</span>
          <strong>{todayInvoices.length}</strong>
        </div>

        <div className="daily-stat">
          <CheckCircle />
          <span>Paid Invoices</span>
          <strong>
            {invoices.filter((i) => i.paymentStatus === "Paid").length}
          </strong>
        </div>
      </div>

      <div className="billing-layout">
        <section className="daily-card billing-create-card">
          <div className="daily-card-heading">
            <div>
              <h3>Create New Bill</h3>
              <p>Select an existing customer, walk-in, or online booking and add services.</p>
            </div>
          </div>

          <div className="billing-form-section">
            <label>Customer *</label>

            <select
              value={customerSelection}
              onChange={(e) => handleCustomerSelection(e.target.value)}
            >
              <option value="">Select customer / appointment</option>

              {appointments.length > 0 && (
                <optgroup label="Unbilled Walk-ins & Online Bookings">
                  {appointments.map((appointment) => (
                    <option
                      key={`appointment-${appointment.id}`}
                      value={`appointment:${appointment.id}`}
                    >
                      {appointment.customerName}
                      {appointment.customerPhone
                        ? ` — ${appointment.customerPhone}`
                        : ""}
                      {" · "}
                      {appointment.bookingType === "Walk-in"
                        ? "Walk-in"
                        : appointment.source === "Online"
                          ? "Online Booking"
                          : "Appointment"}
                      {appointment.serviceName
                        ? ` · ${appointment.serviceName}`
                        : ""}
                      {appointment.date
                        ? ` · ${new Date(appointment.date).toLocaleDateString("en-IN")}`
                        : ""}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            {customer && (
              <div className="billing-customer-preview">
                <UserRound size={16} />
                <span>{customer.name} · {customer.phone}</span>
              </div>
            )}

            {selectedAppointment && (
              <div className="billing-customer-preview">
                <UserRound size={16} />
                <span>
                  {selectedAppointment.customerName}
                  {selectedAppointment.customerPhone
                    ? ` · ${selectedAppointment.customerPhone}`
                    : ""}
                  {" · "}
                  {selectedAppointment.bookingType === "Walk-in"
                    ? "Walk-in"
                    : selectedAppointment.source === "Online"
                      ? "Online booking"
                      : "Appointment"}
                  {selectedAppointment.serviceName
                    ? ` · ${selectedAppointment.serviceName}`
                    : ""}
                </span>
              </div>
            )}

            {!customers.length && !appointments.length && !loading && (
              <small className="billing-empty-hint">
                No customers or billable appointments found.
              </small>
            )}
          </div>

          <div className="billing-add-service">
            <label>Add Service</label>

            <div className="billing-add-row">
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
              >
                <option value="">Choose service</option>

                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {money(s.price)}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                max="99"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Number(e.target.value) || 1))
                }
              />

              <button
                className="daily-btn primary"
                onClick={addService}
              >
                <Plus size={16} /> Add
              </button>
            </div>
          </div>

          <div className="billing-cart">
            <h4>Bill Items</h4>

            {!cart.length ? (
              <div className="daily-empty">No services added yet.</div>
            ) : (
              cart.map((item) => (
                <div className="billing-cart-item" key={item.serviceId}>
                  <div className="billing-item-info">
                    <strong>{item.name}</strong>
                    <small>
                      {item.duration} minutes · {money(item.price)} each
                    </small>
                  </div>

                  <input
                    aria-label={`Quantity for ${item.name}`}
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateQuantity(item.serviceId, e.target.value)
                    }
                  />

                  <strong>
                    {money(item.price * item.quantity)}
                  </strong>

                  <button
                    className="daily-icon-btn danger"
                    onClick={() => removeItem(item.serviceId)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="billing-adjustments">
            <label>
              Discount

              <div className="billing-discount-row">
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />

                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                >
                  <option value="amount">₹ Amount</option>
                  <option value="percent">Percent %</option>
                </select>
              </div>
            </label>

            <label>
              Tax Rate (%)
              <input
                type="number"
                min="0"
                max="100"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </label>

            <label>
              Payment Method
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option>Cash</option>
                <option>UPI</option>
                <option>Card</option>
                <option>Bank Transfer</option>
              </select>
            </label>

            <label>
              Payment Status
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </label>
          </div>

          {error && <div className="daily-error">{error}</div>}

          <div className="billing-total-box">
            <div>
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>- {money(discountValue)}</strong>
            </div>

            <div>
              <span>Tax</span>
              <strong>{money(taxAmount)}</strong>
            </div>

            <div className="grand">
              <span>Grand Total</span>
              <strong>{money(total)}</strong>
            </div>
          </div>

          <div className="billing-actions">
            <button
              className="daily-btn secondary"
              onClick={resetBill}
              disabled={saving}
            >
              Clear Bill
            </button>

            <button
              className="daily-btn primary"
              onClick={saveBill}
              disabled={saving || loading}
            >
              <CheckCircle size={16} />
              {saving
                ? "Saving..."
                : paymentStatus === "Paid"
                  ? "Complete Payment"
                  : "Create Pending Invoice"}
            </button>
          </div>
        </section>

        <section className="daily-card billing-history-card">
          <div className="daily-card-heading">
            <div>
              <h3>Invoice History</h3>
              <p>Previously generated bills.</p>
            </div>
          </div>

          <div className="daily-search billing-history-search">
            <Search size={16} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice or customer..."
            />
          </div>

          <div className="billing-invoice-list">
            {loading ? (
              <div className="daily-empty">Loading invoices...</div>
            ) : (
              filteredInvoices.map((invoice) => (
                <div className="billing-invoice" key={invoice.id}>
                  <div>
                    <strong>{invoice.number}</strong>
                    <small>{invoice.customerName}</small>
                    <small>
                      {new Date(invoice.date).toLocaleDateString("en-IN")}
                    </small>
                  </div>

                  <div className="billing-invoice-right">
                    <strong>{money(invoice.total)}</strong>

                    <span
                      className={`daily-status ${invoice.paymentStatus.toLowerCase()}`}
                    >
                      {invoice.paymentStatus}
                    </span>

                    <button onClick={() => setInvoiceView(invoice)}>
                      View
                    </button>
                  </div>
                </div>
              ))
            )}

            {!loading && !filteredInvoices.length && (
              <div className="daily-empty">No invoices found.</div>
            )}
          </div>
        </section>
      </div>

      {invoiceView && (
        <div
          className="daily-overlay"
          onClick={() => setInvoiceView(null)}
        >
          <div
            className="daily-modal compact"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="daily-modal-head">
              <div>
                <h2>Invoice {invoiceView.number}</h2>
                <p>Payment receipt and bill details.</p>
              </div>

              <button
                className="daily-icon-btn"
                onClick={() => setInvoiceView(null)}
              >
                <X />
              </button>
            </div>

            <div className="daily-modal-body">
              <div className="billing-invoice-summary">
                <strong>{invoiceView.customerName}</strong>
                <span>{invoiceView.customerPhone}</span>
                <span>
                  {new Date(invoiceView.date).toLocaleString("en-IN")}
                </span>
              </div>

              {invoiceView.items.map((item, index) => (
                <div className="billing-invoice-line" key={index}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>

                  <strong>
                    {money(item.price * item.quantity)}
                  </strong>
                </div>
              ))}

              <div className="billing-total-box">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(invoiceView.subtotal)}</strong>
                </div>

                <div>
                  <span>Discount</span>
                  <strong>- {money(invoiceView.discount)}</strong>
                </div>

                <div>
                  <span>Tax</span>
                  <strong>{money(invoiceView.taxAmount)}</strong>
                </div>

                <div className="grand">
                  <span>Grand Total</span>
                  <strong>{money(invoiceView.total)}</strong>
                </div>

                <div>
                  <span>Amount Paid</span>
                  <strong>{money(invoiceView.paidAmount)}</strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong>{invoiceView.paymentStatus}</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{invoiceView.paymentMethod}</strong>
                </div>
              </div>
            </div>

            <div className="daily-modal-foot">
              <button
                className="daily-btn secondary"
                onClick={() => setInvoiceView(null)}
              >
                Close
              </button>

              <button
                className="daily-btn primary"
                onClick={() => printInvoice(invoiceView)}
              >
                <Printer size={16} /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
