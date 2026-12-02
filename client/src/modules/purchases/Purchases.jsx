
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Truck,
  Users,
  ShoppingCart,
  IndianRupee,
  X,
  Eye,
  Pencil,
  PackageCheck,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
} from "lucide-react";
import "./Purchases.css";

const INITIAL_SUPPLIERS = [
  {
    id: 1,
    name: "Salon Pro Distributors",
    contactPerson: "Amit Sharma",
    phone: "9876543210",
    email: "sales@salonpro.example",
    address: "Commercial Street, Bengaluru",
    gstNumber: "29ABCDE1234F1Z5",
    status: "Active",
  },
  {
    id: 2,
    name: "Beauty Essentials India",
    contactPerson: "Neha Kapoor",
    phone: "9876543211",
    email: "orders@beautyessentials.example",
    address: "Indiranagar, Bengaluru",
    gstNumber: "29FGHIJ5678K1Z2",
    status: "Active",
  },
  {
    id: 3,
    name: "Professional Tools Hub",
    contactPerson: "Raj Mehta",
    phone: "9876543212",
    email: "contact@toolshub.example",
    address: "Jayanagar, Bengaluru",
    gstNumber: "",
    status: "Active",
  },
];

const INITIAL_PRODUCTS = [
  { id: 1, name: "Professional Shampoo", sku: "HAIR-001", unit: "Bottle", costPrice: 350, stock: 24 },
  { id: 2, name: "Keratin Hair Mask", sku: "HAIR-002", unit: "Jar", costPrice: 600, stock: 5 },
  { id: 3, name: "Vitamin C Facial Serum", sku: "SKIN-001", unit: "Bottle", costPrice: 420, stock: 18 },
  { id: 4, name: "Hair Color - Natural Black", sku: "COL-001", unit: "Tube", costPrice: 180, stock: 3 },
  { id: 5, name: "Nail Polish - Red", sku: "NAIL-001", unit: "Bottle", costPrice: 90, stock: 32 },
];

const INITIAL_ORDERS = [
  {
    id: "PO-1001",
    supplierId: 1,
    date: "2026-11-20",
    expectedDate: "2026-11-27",
    items: [
      { productId: 1, quantity: 10, unitCost: 350 },
      { productId: 2, quantity: 5, unitCost: 600 },
    ],
    status: "Received",
    paymentStatus: "Paid",
    paidAmount: 6500,
    notes: "Monthly hair care stock",
  },
  {
    id: "PO-1002",
    supplierId: 2,
    date: "2026-11-23",
    expectedDate: "2026-11-29",
    items: [
      { productId: 3, quantity: 8, unitCost: 420 },
      { productId: 5, quantity: 12, unitCost: 90 },
    ],
    status: "Ordered",
    paymentStatus: "Pending",
    paidAmount: 0,
    notes: "",
  },
];

const EMPTY_SUPPLIER = {
  name: "",
  contactPerson: "",
  phone: "",
  email: "",
  address: "",
  gstNumber: "",
  status: "Active",
};

const EMPTY_ORDER = {
  supplierId: "",
  date: new Date().toISOString().slice(0, 10),
  expectedDate: "",
  items: [{ productId: "", quantity: "1", unitCost: "" }],
  notes: "",
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const dateLabel = (value) => {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const orderTotal = (order) =>
  order.items.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.unitCost),
    0
  );

export default function Purchases() {
  const [activeTab, setActiveTab] = useState("orders");
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const [search, setSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [supplierForm, setSupplierForm] = useState(EMPTY_SUPPLIER);
  const [supplierError, setSupplierError] = useState("");

  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER);
  const [orderError, setOrderError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  const getSupplier = (id) =>
    suppliers.find((supplier) => supplier.id === Number(id));

  const getProduct = (id) =>
    products.find((product) => product.id === Number(id));

  const stats = useMemo(() => {
    const totalPurchases = orders.reduce(
      (sum, order) => sum + orderTotal(order),
      0
    );

    const pendingAmount = orders.reduce(
      (sum, order) => sum + Math.max(0, orderTotal(order) - order.paidAmount),
      0
    );

    return {
      suppliers: suppliers.filter((item) => item.status === "Active").length,
      orders: orders.length,
      received: orders.filter((item) => item.status === "Received").length,
      totalPurchases,
      pendingAmount,
    };
  }, [suppliers, orders]);

  const filteredOrders = orders.filter((order) => {
    const supplierName = getSupplier(order.supplierId)?.name || "";
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      supplierName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      orderStatusFilter === "All" || order.status === orderStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const filteredSuppliers = suppliers.filter((supplier) => {
    const text = search.toLowerCase();
    return (
      supplier.name.toLowerCase().includes(text) ||
      supplier.contactPerson.toLowerCase().includes(text) ||
      supplier.phone.includes(text)
    );
  });

  const openNewSupplier = () => {
    setEditingSupplierId(null);
    setSupplierForm(EMPTY_SUPPLIER);
    setSupplierError("");
    setShowSupplierForm(true);
  };

  const openEditSupplier = (supplier) => {
    setEditingSupplierId(supplier.id);
    setSupplierForm({ ...supplier });
    setSupplierError("");
    setShowSupplierForm(true);
  };

  const saveSupplier = (event) => {
    event.preventDefault();
    setSupplierError("");

    if (!supplierForm.name.trim() || !supplierForm.phone.trim()) {
      setSupplierError("Supplier name and phone number are required.");
      return;
    }

    if (!/^\d{10}$/.test(supplierForm.phone.trim())) {
      setSupplierError("Enter a valid 10-digit mobile number.");
      return;
    }

    const duplicatePhone = suppliers.some(
      (supplier) =>
        supplier.phone === supplierForm.phone.trim() &&
        supplier.id !== editingSupplierId
    );

    if (duplicatePhone) {
      setSupplierError("A supplier with this phone number already exists.");
      return;
    }

    const data = {
      ...supplierForm,
      name: supplierForm.name.trim(),
      phone: supplierForm.phone.trim(),
      contactPerson: supplierForm.contactPerson.trim(),
      email: supplierForm.email.trim(),
      address: supplierForm.address.trim(),
      gstNumber: supplierForm.gstNumber.trim(),
    };

    if (editingSupplierId) {
      setSuppliers((previous) =>
        previous.map((supplier) =>
          supplier.id === editingSupplierId
            ? { ...supplier, ...data }
            : supplier
        )
      );
    } else {
      setSuppliers((previous) => [
        ...previous,
        { ...data, id: Date.now() },
      ]);
    }

    setShowSupplierForm(false);
  };

  const openNewOrder = () => {
    setOrderForm({
      ...EMPTY_ORDER,
      date: new Date().toISOString().slice(0, 10),
      items: [{ productId: "", quantity: "1", unitCost: "" }],
    });
    setOrderError("");
    setShowOrderForm(true);
  };

  const updateOrderItem = (index, field, value) => {
    setOrderForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        if (field === "productId") {
          const product = getProduct(value);
          return {
            ...item,
            productId: value,
            unitCost: product ? String(product.costPrice) : "",
          };
        }

        return { ...item, [field]: value };
      }),
    }));
  };

  const addOrderItem = () => {
    setOrderForm((previous) => ({
      ...previous,
      items: [
        ...previous.items,
        { productId: "", quantity: "1", unitCost: "" },
      ],
    }));
  };

  const removeOrderItem = (index) => {
    setOrderForm((previous) => ({
      ...previous,
      items: previous.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const orderFormTotal = orderForm.items.reduce(
    (sum, item) =>
      sum + (Number(item.quantity) || 0) * (Number(item.unitCost) || 0),
    0
  );

  const saveOrder = (event) => {
    event.preventDefault();
    setOrderError("");

    if (!orderForm.supplierId) {
      setOrderError("Please select a supplier.");
      return;
    }

    if (orderForm.expectedDate && orderForm.expectedDate < orderForm.date) {
      setOrderError("Expected delivery cannot be before the order date.");
      return;
    }

    if (orderForm.items.length === 0) {
      setOrderError("Add at least one product to the purchase order.");
      return;
    }

    const validItems = orderForm.items.every((item) => {
      return (
        item.productId &&
        getProduct(item.productId) &&
        Number.isInteger(Number(item.quantity)) &&
        Number(item.quantity) > 0 &&
        Number.isFinite(Number(item.unitCost)) &&
        Number(item.unitCost) >= 0
      );
    });

    if (!validItems) {
      setOrderError("Choose a product and enter a valid quantity and unit cost for every item.");
      return;
    }

    const order = {
      id: `PO-${Date.now().toString().slice(-7)}`,
      supplierId: Number(orderForm.supplierId),
      date: orderForm.date,
      expectedDate: orderForm.expectedDate,
      items: orderForm.items.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
        unitCost: Number(item.unitCost),
      })),
      status: "Ordered",
      paymentStatus: "Pending",
      paidAmount: 0,
      notes: orderForm.notes.trim(),
    };

    setOrders((previous) => [order, ...previous]);
    setShowOrderForm(false);
  };

  const receiveOrder = (order) => {
    if (order.status === "Received") return;

    const confirmed = window.confirm(
      `Receive ${order.id}? This will add its quantities to the demo stock records.`
    );

    if (!confirmed) return;

    setProducts((previous) =>
      previous.map((product) => {
        const receivedItem = order.items.find(
          (item) => item.productId === product.id
        );

        return receivedItem
          ? { ...product, stock: product.stock + receivedItem.quantity }
          : product;
      })
    );

    setOrders((previous) =>
      previous.map((item) =>
        item.id === order.id ? { ...item, status: "Received" } : item
      )
    );

    setSelectedOrder(null);
  };

  const openPayment = (order) => {
    setPaymentOrder(order);
    setPaymentAmount(String(Math.max(0, orderTotal(order) - order.paidAmount)));
  };

  const savePayment = (event) => {
    event.preventDefault();

    const amount = Number(paymentAmount);
    const remaining = orderTotal(paymentOrder) - paymentOrder.paidAmount;

    if (!Number.isFinite(amount) || amount <= 0 || amount > remaining) {
      window.alert(`Enter an amount greater than zero and no more than ${money(remaining)}.`);
      return;
    }

    setOrders((previous) =>
      previous.map((order) => {
        if (order.id !== paymentOrder.id) return order;

        const paidAmount = order.paidAmount + amount;

        return {
          ...order,
          paidAmount,
          paymentStatus:
            paidAmount >= orderTotal(order) ? "Paid" : "Partially Paid",
        };
      })
    );

    setPaymentOrder(null);
  };

  const toggleSupplierStatus = (supplier) => {
    setSuppliers((previous) =>
      previous.map((item) =>
        item.id === supplier.id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );
  };

  const orderStatusClass = (status) =>
    status.toLowerCase().replaceAll(" ", "-");

  return (
    <div className="purchases-page">
      <div className="purchases-heading">
        <div>
          <span className="purchases-eyebrow">PROCUREMENT MANAGEMENT</span>
          <h1>Suppliers & Purchases</h1>
          <p>Manage supplier relationships, purchase orders and incoming stock.</p>
        </div>

        <div className="purchases-heading-actions">
          {activeTab === "orders" ? (
            <button className="purchases-primary-btn" onClick={openNewOrder}>
              <Plus size={17} />
              New Purchase Order
            </button>
          ) : (
            <button className="purchases-primary-btn" onClick={openNewSupplier}>
              <Plus size={17} />
              Add Supplier
            </button>
          )}
        </div>
      </div>

      <div className="purchases-stats">
        <div className="purchases-stat-card">
          <div className="purchases-stat-icon suppliers">
            <Users size={20} />
          </div>
          <div>
            <span>Active Suppliers</span>
            <strong>{stats.suppliers}</strong>
          </div>
        </div>

        <div className="purchases-stat-card">
          <div className="purchases-stat-icon orders">
            <ShoppingCart size={20} />
          </div>
          <div>
            <span>Purchase Orders</span>
            <strong>{stats.orders}</strong>
          </div>
        </div>

        <div className="purchases-stat-card">
          <div className="purchases-stat-icon received">
            <PackageCheck size={20} />
          </div>
          <div>
            <span>Received Orders</span>
            <strong>{stats.received}</strong>
          </div>
        </div>

        <div className="purchases-stat-card">
          <div className="purchases-stat-icon pending">
            <IndianRupee size={20} />
          </div>
          <div>
            <span>Supplier Balance Due</span>
            <strong>{money(stats.pendingAmount)}</strong>
          </div>
        </div>
      </div>

      <div className="purchases-tabs">
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => {
            setActiveTab("orders");
            setSearch("");
          }}
        >
          <ShoppingCart size={16} />
          Purchase Orders
        </button>
        <button
          className={activeTab === "suppliers" ? "active" : ""}
          onClick={() => {
            setActiveTab("suppliers");
            setSearch("");
          }}
        >
          <Truck size={16} />
          Suppliers
        </button>
      </div>

      <section className="purchases-panel">
        <div className="purchases-panel-heading">
          <div>
            <h2>{activeTab === "orders" ? "Purchase Orders" : "Supplier Directory"}</h2>
            <p>
              {activeTab === "orders"
                ? "Create, receive and track supplier purchases."
                : "Manage supplier contact and business information."}
            </p>
          </div>
        </div>

        <div className="purchases-filters">
          <div className="purchases-search">
            <Search size={17} />
            <input
              placeholder={
                activeTab === "orders"
                  ? "Search order number or supplier..."
                  : "Search supplier, contact or phone..."
              }
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {activeTab === "orders" && (
            <select
              value={orderStatusFilter}
              onChange={(event) => setOrderStatusFilter(event.target.value)}
            >
              <option value="All">All Order Status</option>
              <option value="Ordered">Ordered</option>
              <option value="Received">Received</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          )}
        </div>

        {activeTab === "orders" ? (
          <div className="purchases-table-wrap">
            <table className="purchases-table">
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>SUPPLIER</th>
                  <th>ORDER DATE</th>
                  <th>EXPECTED DELIVERY</th>
                  <th>ORDER TOTAL</th>
                  <th>ORDER STATUS</th>
                  <th>PAYMENT</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="purchase-order-id">{order.id}</td>
                    <td>{getSupplier(order.supplierId)?.name || "Unknown supplier"}</td>
                    <td>{dateLabel(order.date)}</td>
                    <td>{dateLabel(order.expectedDate)}</td>
                    <td className="purchase-total">{money(orderTotal(order))}</td>
                    <td>
                      <span className={`purchase-status ${orderStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span className={`purchase-status ${orderStatusClass(order.paymentStatus)}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <div className="purchase-actions">
                        <button
                          title="View order"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye size={16} />
                        </button>
                        {order.paymentStatus !== "Paid" && (
                          <button
                            className="purchase-pay-action"
                            onClick={() => openPayment(order)}
                          >
                            Pay
                          </button>
                        )}
                        {order.status === "Ordered" && (
                          <button
                            className="purchase-receive-action"
                            onClick={() => receiveOrder(order)}
                          >
                            Receive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="8" className="purchases-empty">
                      No purchase orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="purchases-table-wrap">
            <table className="purchases-table">
              <thead>
                <tr>
                  <th>SUPPLIER</th>
                  <th>CONTACT PERSON</th>
                  <th>PHONE</th>
                  <th>EMAIL</th>
                  <th>GST NUMBER</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>
                      <div className="supplier-name-cell">
                        <div className="supplier-avatar">
                          {supplier.name.slice(0, 1).toUpperCase()}
                        </div>
                        <strong>{supplier.name}</strong>
                      </div>
                    </td>
                    <td>{supplier.contactPerson || "—"}</td>
                    <td>{supplier.phone}</td>
                    <td>{supplier.email || "—"}</td>
                    <td>{supplier.gstNumber || "—"}</td>
                    <td>
                      <span className={`purchase-status ${supplier.status.toLowerCase()}`}>
                        {supplier.status}
                      </span>
                    </td>
                    <td>
                      <div className="purchase-actions">
                        <button
                          title="Edit supplier"
                          onClick={() => openEditSupplier(supplier)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="purchase-toggle-action"
                          onClick={() => toggleSupplierStatus(supplier)}
                        >
                          {supplier.status === "Active" ? "Disable" : "Enable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredSuppliers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="purchases-empty">
                      No suppliers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="purchases-table-footer">
          {activeTab === "orders" ? (
            <>Showing <strong>{filteredOrders.length}</strong> purchase orders</>
          ) : (
            <>Showing <strong>{filteredSuppliers.length}</strong> suppliers</>
          )}
          <span>Sample data for frontend demonstration.</span>
        </div>
      </section>

      {showSupplierForm && (
        <div
          className="purchase-modal-overlay"
          onMouseDown={() => setShowSupplierForm(false)}
        >
          <div
            className="purchase-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="purchase-modal-heading">
              <div>
                <span>SUPPLIER MANAGEMENT</span>
                <h2>{editingSupplierId ? "Edit Supplier" : "Add Supplier"}</h2>
              </div>
              <button onClick={() => setShowSupplierForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveSupplier}>
              <div className="purchase-form-grid">
                <label>
                  Supplier Name *
                  <input
                    value={supplierForm.name}
                    onChange={(event) =>
                      setSupplierForm({ ...supplierForm, name: event.target.value })
                    }
                    placeholder="Business name"
                  />
                </label>

                <label>
                  Contact Person
                  <input
                    value={supplierForm.contactPerson}
                    onChange={(event) =>
                      setSupplierForm({
                        ...supplierForm,
                        contactPerson: event.target.value,
                      })
                    }
                    placeholder="Contact person"
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    value={supplierForm.phone}
                    onChange={(event) =>
                      setSupplierForm({ ...supplierForm, phone: event.target.value })
                    }
                    placeholder="10-digit mobile number"
                    maxLength={10}
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={supplierForm.email}
                    onChange={(event) =>
                      setSupplierForm({ ...supplierForm, email: event.target.value })
                    }
                    placeholder="supplier@example.com"
                  />
                </label>

                <label>
                  GST Number
                  <input
                    value={supplierForm.gstNumber}
                    onChange={(event) =>
                      setSupplierForm({ ...supplierForm, gstNumber: event.target.value })
                    }
                    placeholder="GSTIN (optional)"
                  />
                </label>

                <label>
                  Status
                  <select
                    value={supplierForm.status}
                    onChange={(event) =>
                      setSupplierForm({ ...supplierForm, status: event.target.value })
                    }
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </label>

                <label className="purchase-full-width">
                  Address
                  <textarea
                    rows="3"
                    value={supplierForm.address}
                    onChange={(event) =>
                      setSupplierForm({ ...supplierForm, address: event.target.value })
                    }
                    placeholder="Supplier address"
                  />
                </label>
              </div>

              {supplierError && (
                <div className="purchase-form-error">{supplierError}</div>
              )}

              <div className="purchase-modal-actions">
                <button
                  type="button"
                  className="purchase-cancel-btn"
                  onClick={() => setShowSupplierForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="purchases-primary-btn">
                  {editingSupplierId ? "Save Changes" : "Add Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showOrderForm && (
        <div
          className="purchase-modal-overlay"
          onMouseDown={() => setShowOrderForm(false)}
        >
          <div
            className="purchase-modal purchase-order-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="purchase-modal-heading">
              <div>
                <span>PROCUREMENT</span>
                <h2>New Purchase Order</h2>
              </div>
              <button onClick={() => setShowOrderForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveOrder}>
              <div className="purchase-form-grid">
                <label>
                  Supplier *
                  <select
                    required
                    value={orderForm.supplierId}
                    onChange={(event) =>
                      setOrderForm({ ...orderForm, supplierId: event.target.value })
                    }
                  >
                    <option value="">Select supplier</option>
                    {suppliers
                      .filter((supplier) => supplier.status === "Active")
                      .map((supplier) => (
                        <option key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </option>
                      ))}
                  </select>
                </label>

                <label>
                  Order Date *
                  <input
                    type="date"
                    required
                    value={orderForm.date}
                    onChange={(event) =>
                      setOrderForm({ ...orderForm, date: event.target.value })
                    }
                  />
                </label>

                <label>
                  Expected Delivery
                  <input
                    type="date"
                    min={orderForm.date}
                    value={orderForm.expectedDate}
                    onChange={(event) =>
                      setOrderForm({
                        ...orderForm,
                        expectedDate: event.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <div className="purchase-items-heading">
                <strong>Purchase Items</strong>
                <button type="button" onClick={addOrderItem}>
                  <Plus size={15} />
                  Add Item
                </button>
              </div>

              <div className="purchase-order-items">
                {orderForm.items.map((item, index) => (
                  <div className="purchase-order-item" key={index}>
                    <label>
                      Product
                      <select
                        value={item.productId}
                        onChange={(event) =>
                          updateOrderItem(index, "productId", event.target.value)
                        }
                      >
                        <option value="">Select product</option>
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name} ({product.sku})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Quantity
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(event) =>
                          updateOrderItem(index, "quantity", event.target.value)
                        }
                      />
                    </label>

                    <label>
                      Unit Cost (₹)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitCost}
                        onChange={(event) =>
                          updateOrderItem(index, "unitCost", event.target.value)
                        }
                      />
                    </label>

                    <button
                      type="button"
                      className="purchase-remove-item"
                      title="Remove item"
                      disabled={orderForm.items.length === 1}
                      onClick={() => removeOrderItem(index)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <label className="purchase-notes-label">
                Notes
                <textarea
                  rows="2"
                  value={orderForm.notes}
                  onChange={(event) =>
                    setOrderForm({ ...orderForm, notes: event.target.value })
                  }
                  placeholder="Additional purchase notes..."
                />
              </label>

              <div className="purchase-order-total">
                <span>Purchase Order Total</span>
                <strong>{money(orderFormTotal)}</strong>
              </div>

              {orderError && (
                <div className="purchase-form-error">{orderError}</div>
              )}

              <div className="purchase-modal-actions">
                <button
                  type="button"
                  className="purchase-cancel-btn"
                  onClick={() => setShowOrderForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="purchases-primary-btn">
                  Create Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          className="purchase-modal-overlay"
          onMouseDown={() => setSelectedOrder(null)}
        >
          <div
            className="purchase-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="purchase-modal-heading">
              <div>
                <span>PURCHASE DETAILS</span>
                <h2>{selectedOrder.id}</h2>
                <p>{getSupplier(selectedOrder.supplierId)?.name}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="purchase-detail-meta">
              <div>
                <CalendarDays size={16} />
                <span>Order Date</span>
                <strong>{dateLabel(selectedOrder.date)}</strong>
              </div>
              <div>
                <Truck size={16} />
                <span>Expected Delivery</span>
                <strong>{dateLabel(selectedOrder.expectedDate)}</strong>
              </div>
            </div>

            <div className="purchase-detail-items">
              <strong>Ordered Products</strong>
              {selectedOrder.items.map((item, index) => {
                const product = getProduct(item.productId);
                return (
                  <div key={index}>
                    <span>{product?.name || "Product"}</span>
                    <span>
                      {item.quantity} × {money(item.unitCost)}
                    </span>
                    <strong>{money(item.quantity * item.unitCost)}</strong>
                  </div>
                );
              })}
            </div>

            <div className="purchase-detail-total">
              <span>Order Total</span>
              <strong>{money(orderTotal(selectedOrder))}</strong>
            </div>

            <div className="purchase-detail-total">
              <span>Paid Amount</span>
              <strong>{money(selectedOrder.paidAmount)}</strong>
            </div>

            <div className="purchase-detail-total">
              <span>Balance Due</span>
              <strong>
                {money(orderTotal(selectedOrder) - selectedOrder.paidAmount)}
              </strong>
            </div>

            {selectedOrder.notes && (
              <p className="purchase-detail-notes">
                Notes: {selectedOrder.notes}
              </p>
            )}

            <div className="purchase-modal-actions">
              <button
                className="purchase-cancel-btn"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
              {selectedOrder.status === "Ordered" && (
                <button
                  className="purchases-primary-btn"
                  onClick={() => receiveOrder(selectedOrder)}
                >
                  <PackageCheck size={16} />
                  Receive Stock
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {paymentOrder && (
        <div
          className="purchase-modal-overlay"
          onMouseDown={() => setPaymentOrder(null)}
        >
          <div
            className="purchase-modal purchase-payment-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="purchase-modal-heading">
              <div>
                <span>SUPPLIER PAYMENT</span>
                <h2>Record Payment</h2>
                <p>{paymentOrder.id}</p>
              </div>
              <button onClick={() => setPaymentOrder(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="purchase-payment-summary">
              <div>
                <span>Order Total</span>
                <strong>{money(orderTotal(paymentOrder))}</strong>
              </div>
              <div>
                <span>Already Paid</span>
                <strong>{money(paymentOrder.paidAmount)}</strong>
              </div>
              <div>
                <span>Balance Due</span>
                <strong>
                  {money(orderTotal(paymentOrder) - paymentOrder.paidAmount)}
                </strong>
              </div>
            </div>

            <form onSubmit={savePayment}>
              <label>
                Payment Amount (₹)
                <input
                  type="number"
                  min="0.01"
                  max={orderTotal(paymentOrder) - paymentOrder.paidAmount}
                  step="0.01"
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  required
                />
              </label>

              <div className="purchase-modal-actions">
                <button
                  type="button"
                  className="purchase-cancel-btn"
                  onClick={() => setPaymentOrder(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="purchases-primary-btn">
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
