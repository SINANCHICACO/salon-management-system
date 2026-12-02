
import { useMemo, useState } from "react";
import {
  Plus, Search, ShoppingCart, IndianRupee, Receipt, Trash2,
  X, CheckCircle, Printer, UserRound, CreditCard, Save
} from "lucide-react";
import "../daily-operations.css";

const DEMO_CUSTOMERS = [
  { id: 1, name: "Ananya Sharma", phone: "9876543210" },
  { id: 2, name: "Meera Nair", phone: "9876543211" },
  { id: 3, name: "Rahul Menon", phone: "9876543212" },
  { id: 4, name: "Aisha Khan", phone: "9876543213" },
];

const DEMO_SERVICES = [
  { id: 1, name: "Haircut", duration: 30, price: 500 },
  { id: 2, name: "Hair Styling", duration: 45, price: 1000 },
  { id: 3, name: "Hair Coloring", duration: 90, price: 2500 },
  { id: 4, name: "Facial Treatment", duration: 60, price: 1800 },
  { id: 5, name: "Hair Spa", duration: 60, price: 1500 },
  { id: 6, name: "Manicure", duration: 40, price: 700 },
  { id: 7, name: "Pedicure", duration: 45, price: 900 },
  { id: 8, name: "Beard Grooming", duration: 25, price: 350 },
];

const money = (n) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2
}).format(n);

function loadInvoices() {
  try {
    return JSON.parse(localStorage.getItem("salonInvoices") || "[]");
  } catch {
    return [];
  }
}

export default function Billing() {
  const [customers] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("salonCustomers") || "[]");
      return saved.length ? saved : DEMO_CUSTOMERS;
    } catch {
      return DEMO_CUSTOMERS;
    }
  });

  const [services] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("salonServices") || "[]");
      const active = saved.filter((s) => s.status === "Active");
      return active.length ? active : DEMO_SERVICES;
    } catch {
      return DEMO_SERVICES;
    }
  });

  const [invoices, setInvoices] = useState(loadInvoices);
  const [customerId, setCustomerId] = useState("");
  const [cart, setCart] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState("0");
  const [discountType, setDiscountType] = useState("amount");
  const [taxRate, setTaxRate] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [search, setSearch] = useState("");
  const [invoiceView, setInvoiceView] = useState(null);
  const [error, setError] = useState("");

  const customer = customers.find((c) => String(c.id) === String(customerId));

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountValue = discountType === "percent"
    ? subtotal * Math.min(100, Math.max(0, Number(discount) || 0)) / 100
    : Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const taxableAmount = Math.max(0, subtotal - discountValue);
  const taxAmount = taxableAmount * Math.min(100, Math.max(0, Number(taxRate) || 0)) / 100;
  const total = taxableAmount + taxAmount;

  const filteredInvoices = useMemo(() => {
    const term = search.toLowerCase().trim();
    return invoices.filter((inv) =>
      !term ||
      inv.number.toLowerCase().includes(term) ||
      inv.customerName.toLowerCase().includes(term) ||
      inv.customerPhone.includes(term)
    );
  }, [invoices, search]);

  const addService = () => {
    const selected = services.find((s) => String(s.id) === String(serviceId));
    if (!selected) {
      setError("Select a service first.");
      return;
    }

    setError("");
    setCart((current) => {
      const existing = current.find((item) => item.serviceId === selected.id);
      if (existing) {
        return current.map((item) =>
          item.serviceId === selected.id
            ? { ...item, quantity: item.quantity + Number(quantity) }
            : item
        );
      }
      return [...current, {
        serviceId: selected.id,
        name: selected.name,
        price: Number(selected.price),
        duration: Number(selected.duration),
        quantity: Number(quantity),
      }];
    });
    setServiceId("");
    setQuantity(1);
  };

  const updateQuantity = (id, value) => {
    const nextValue = Math.max(1, Math.min(99, Number(value) || 1));
    setCart((current) => current.map((item) =>
      item.serviceId === id ? { ...item, quantity: nextValue } : item
    ));
  };

  const removeItem = (id) => setCart((current) => current.filter((item) => item.serviceId !== id));

  const resetBill = () => {
    setCustomerId("");
    setCart([]);
    setDiscount("0");
    setDiscountType("amount");
    setTaxRate("0");
    setPaymentMethod("Cash");
    setError("");
  };

  const saveBill = () => {
    if (!customer) {
      setError("Please select a customer.");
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

    const invoice = {
      id: Date.now(),
      number: `INV-${String(Date.now()).slice(-6)}`,
      date: new Date().toISOString(),
      customerName: customer.name,
      customerPhone: customer.phone,
      items: cart.map((item) => ({ ...item })),
      subtotal,
      discount: discountValue,
      taxRate: Number(taxRate),
      taxAmount,
      total,
      paymentMethod,
      paymentStatus: "Paid",
    };

    const next = [invoice, ...invoices];
    setInvoices(next);
    localStorage.setItem("salonInvoices", JSON.stringify(next));

    // Update the local customer summary if the customer exists in salonCustomers.
    try {
      const savedCustomers = JSON.parse(localStorage.getItem("salonCustomers") || "[]");
      const updatedCustomers = savedCustomers.map((c) =>
        String(c.id) === String(customer.id)
          ? { ...c, visits: Number(c.visits || 0) + 1, spent: Number(c.spent || 0) + total }
          : c
      );
      if (savedCustomers.length) {
        localStorage.setItem("salonCustomers", JSON.stringify(updatedCustomers));
      }
    } catch {
      // Invoice creation is still kept if customer summary cannot be updated.
    }

    resetBill();
    setInvoiceView(invoice);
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
      <html><head><title>${invoice.number}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:35px;color:#35121d}
        h1{margin-bottom:4px}small{color:#777}
        table{width:100%;border-collapse:collapse;margin-top:25px}
        th,td{padding:12px;border-bottom:1px solid #ddd;text-align:left}
        .total{text-align:right;margin-top:25px;line-height:2}
      </style></head><body>
      <h1>Salon Management</h1><small>Customer Invoice</small>
      <hr/><h3>${invoice.number}</h3>
      <p>Customer: ${invoice.customerName}<br/>Phone: ${invoice.customerPhone}</p>
      <p>Date: ${new Date(invoice.date).toLocaleString("en-IN")}</p>
      <table><thead><tr><th>Service</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="total">
        Subtotal: ${money(invoice.subtotal)}<br/>
        Discount: -${money(invoice.discount)}<br/>
        Tax (${invoice.taxRate}%): ${money(invoice.taxAmount)}<br/>
        <strong>Grand Total: ${money(invoice.total)}</strong><br/>
        Payment: ${invoice.paymentMethod}
      </div>
      <script>window.onload=()=>window.print();<\/script>
      </body></html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="daily-page">
      <div className="daily-header">
        <div><h1>POS & Billing</h1><p>Create customer bills and manage invoices.</p></div>
      </div>

      <div className="daily-stats">
        <div className="daily-stat"><Receipt /><span>Total Invoices</span><strong>{invoices.length}</strong></div>
        <div className="daily-stat"><IndianRupee /><span>Total Sales</span><strong>{money(invoices.reduce((s, i) => s + i.total, 0))}</strong></div>
        <div className="daily-stat"><ShoppingCart /><span>Today's Bills</span><strong>{invoices.filter((i) => new Date(i.date).toDateString() === new Date().toDateString()).length}</strong></div>
        <div className="daily-stat"><CheckCircle /><span>Paid Invoices</span><strong>{invoices.filter((i) => i.paymentStatus === "Paid").length}</strong></div>
      </div>

      <div className="billing-layout">
        <section className="daily-card billing-create-card">
          <div className="daily-card-heading"><div><h3>Create New Bill</h3><p>Select customer and add services.</p></div></div>

          <div className="billing-form-section">
            <label>Customer *</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
            </select>
            {customer && <div className="billing-customer-preview"><UserRound size={16} /><span>{customer.name} · {customer.phone}</span></div>}
          </div>

          <div className="billing-add-service">
            <label>Add Service</label>
            <div className="billing-add-row">
              <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                <option value="">Choose service</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {money(s.price)}</option>)}
              </select>
              <input type="number" min="1" max="99" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))} />
              <button className="daily-btn primary" onClick={addService}><Plus size={16} /> Add</button>
            </div>
          </div>

          <div className="billing-cart">
            <h4>Bill Items</h4>
            {!cart.length ? <div className="daily-empty">No services added yet.</div> : cart.map((item) => (
              <div className="billing-cart-item" key={item.serviceId}>
                <div className="billing-item-info"><strong>{item.name}</strong><small>{item.duration} minutes · {money(item.price)} each</small></div>
                <input aria-label={`Quantity for ${item.name}`} type="number" min="1" value={item.quantity} onChange={(e) => updateQuantity(item.serviceId, e.target.value)} />
                <strong>{money(item.price * item.quantity)}</strong>
                <button className="daily-icon-btn danger" onClick={() => removeItem(item.serviceId)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>

          <div className="billing-adjustments">
            <label>Discount
              <div className="billing-discount-row">
                <input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                <select value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                  <option value="amount">₹ Amount</option><option value="percent">Percent %</option>
                </select>
              </div>
            </label>
            <label>Tax Rate (%)
              <input type="number" min="0" max="100" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </label>
            <label>Payment Method
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option>
              </select>
            </label>
          </div>

          {error && <div className="daily-error">{error}</div>}

          <div className="billing-total-box">
            <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
            <div><span>Discount</span><strong>- {money(discountValue)}</strong></div>
            <div><span>Tax</span><strong>{money(taxAmount)}</strong></div>
            <div className="grand"><span>Grand Total</span><strong>{money(total)}</strong></div>
          </div>

          <div className="billing-actions">
            <button className="daily-btn secondary" onClick={resetBill}>Clear Bill</button>
            <button className="daily-btn primary" onClick={saveBill}><CheckCircle size={16} /> Complete Payment</button>
          </div>
        </section>

        <section className="daily-card billing-history-card">
          <div className="daily-card-heading"><div><h3>Invoice History</h3><p>Previously generated bills.</p></div></div>
          <div className="daily-search billing-history-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice or customer..." /></div>
          <div className="billing-invoice-list">
            {filteredInvoices.map((invoice) => (
              <div className="billing-invoice" key={invoice.id}>
                <div><strong>{invoice.number}</strong><small>{invoice.customerName}</small><small>{new Date(invoice.date).toLocaleDateString("en-IN")}</small></div>
                <div className="billing-invoice-right"><strong>{money(invoice.total)}</strong><span className="daily-status paid">{invoice.paymentStatus}</span><button onClick={() => setInvoiceView(invoice)}>View</button></div>
              </div>
            ))}
            {!filteredInvoices.length && <div className="daily-empty">No invoices found.</div>}
          </div>
        </section>
      </div>

      {invoiceView && (
        <div className="daily-overlay" onClick={() => setInvoiceView(null)}>
          <div className="daily-modal compact" onClick={(e) => e.stopPropagation()}>
            <div className="daily-modal-head">
              <div><h2>Invoice {invoiceView.number}</h2><p>Payment receipt and bill details.</p></div>
              <button className="daily-icon-btn" onClick={() => setInvoiceView(null)}><X /></button>
            </div>
            <div className="daily-modal-body">
              <div className="billing-invoice-summary">
                <strong>{invoiceView.customerName}</strong>
                <span>{invoiceView.customerPhone}</span>
                <span>{new Date(invoiceView.date).toLocaleString("en-IN")}</span>
              </div>
              {invoiceView.items.map((item, index) => (
                <div className="billing-invoice-line" key={index}>
                  <span>{item.name} × {item.quantity}</span><strong>{money(item.price * item.quantity)}</strong>
                </div>
              ))}
              <div className="billing-total-box">
                <div><span>Subtotal</span><strong>{money(invoiceView.subtotal)}</strong></div>
                <div><span>Discount</span><strong>- {money(invoiceView.discount)}</strong></div>
                <div><span>Tax</span><strong>{money(invoiceView.taxAmount)}</strong></div>
                <div className="grand"><span>Grand Total</span><strong>{money(invoiceView.total)}</strong></div>
                <div><span>Payment Method</span><strong>{invoiceView.paymentMethod}</strong></div>
              </div>
            </div>
            <div className="daily-modal-foot">
              <button className="daily-btn secondary" onClick={() => setInvoiceView(null)}>Close</button>
              <button className="daily-btn primary" onClick={() => printInvoice(invoiceView)}><Printer size={16} /> Print Invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
