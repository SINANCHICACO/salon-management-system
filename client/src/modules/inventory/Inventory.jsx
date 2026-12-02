
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Package,
  Boxes,
  AlertTriangle,
  IndianRupee,
  Pencil,
  ArrowDownToLine,
  ArrowUpFromLine,
  X,
  Download,
  SlidersHorizontal,
} from "lucide-react";
import "./Inventory.css";

const CATEGORIES = [
  "Hair Care",
  "Skin Care",
  "Nail Care",
  "Spa Products",
  "Color & Chemical",
  "Tools & Equipment",
  "Retail Products",
  "Other",
];

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Professional Shampoo",
    sku: "HAIR-001",
    barcode: "890100000001",
    category: "Hair Care",
    brand: "Salon Pro",
    unit: "Bottle",
    costPrice: 350,
    sellingPrice: 550,
    quantity: 24,
    minimumStock: 8,
    status: "Active",
  },
  {
    id: 2,
    name: "Keratin Hair Mask",
    sku: "HAIR-002",
    barcode: "890100000002",
    category: "Hair Care",
    brand: "Keratin Care",
    unit: "Jar",
    costPrice: 600,
    sellingPrice: 950,
    quantity: 5,
    minimumStock: 8,
    status: "Active",
  },
  {
    id: 3,
    name: "Vitamin C Facial Serum",
    sku: "SKIN-001",
    barcode: "890100000003",
    category: "Skin Care",
    brand: "Glow Studio",
    unit: "Bottle",
    costPrice: 420,
    sellingPrice: 700,
    quantity: 18,
    minimumStock: 5,
    status: "Active",
  },
  {
    id: 4,
    name: "Hair Color - Natural Black",
    sku: "COL-001",
    barcode: "890100000004",
    category: "Color & Chemical",
    brand: "Color Expert",
    unit: "Tube",
    costPrice: 180,
    sellingPrice: 300,
    quantity: 3,
    minimumStock: 10,
    status: "Active",
  },
  {
    id: 5,
    name: "Nail Polish - Red",
    sku: "NAIL-001",
    barcode: "890100000005",
    category: "Nail Care",
    brand: "Nail Studio",
    unit: "Bottle",
    costPrice: 90,
    sellingPrice: 160,
    quantity: 32,
    minimumStock: 10,
    status: "Active",
  },
  {
    id: 6,
    name: "Disposable Face Towels",
    sku: "SPA-001",
    barcode: "890100000006",
    category: "Spa Products",
    brand: "Spa Essentials",
    unit: "Pack",
    costPrice: 120,
    sellingPrice: 180,
    quantity: 0,
    minimumStock: 5,
    status: "Active",
  },
  {
    id: 7,
    name: "Professional Hair Dryer",
    sku: "TOOL-001",
    barcode: "890100000007",
    category: "Tools & Equipment",
    brand: "Style Tech",
    unit: "Piece",
    costPrice: 1800,
    sellingPrice: 2500,
    quantity: 4,
    minimumStock: 2,
    status: "Active",
  },
];

const EMPTY_FORM = {
  name: "",
  sku: "",
  barcode: "",
  category: "Hair Care",
  brand: "",
  unit: "Piece",
  costPrice: "",
  sellingPrice: "",
  quantity: "",
  minimumStock: "",
  status: "Active",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

function getStockStatus(product) {
  if (product.quantity <= 0) return "Out of Stock";
  if (product.quantity <= product.minimumStock) return "Low Stock";
  return "In Stock";
}

export default function Inventory() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [showInactive, setShowInactive] = useState(false);

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [adjustment, setAdjustment] = useState({
    type: "Stock In",
    quantity: "",
    note: "",
  });

  const stats = useMemo(() => {
    const activeProducts = products.filter(
      (product) => product.status === "Active"
    );

    const lowStock = activeProducts.filter(
      (product) =>
        product.quantity > 0 &&
        product.quantity <= product.minimumStock
    ).length;

    const outOfStock = activeProducts.filter(
      (product) => product.quantity <= 0
    ).length;

    const stockValue = activeProducts.reduce(
      (sum, product) => sum + product.quantity * product.costPrice,
      0
    );

    const totalUnits = activeProducts.reduce(
      (sum, product) => sum + product.quantity,
      0
    );

    return {
      totalProducts: activeProducts.length,
      lowStock,
      outOfStock,
      stockValue,
      totalUnits,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (!showInactive && product.status !== "Active") return false;

      const searchText = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchText) ||
        product.sku.toLowerCase().includes(searchText) ||
        product.barcode.toLowerCase().includes(searchText) ||
        product.brand.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "All" || product.category === categoryFilter;

      const currentStockStatus = getStockStatus(product);
      const matchesStock =
        stockFilter === "All" || currentStockStatus === stockFilter;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, categoryFilter, stockFilter, showInactive]);

  const openAddProduct = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowProductModal(true);
  };

  const openEditProduct = (product) => {
    setEditingId(product.id);
    setForm({
      ...product,
      costPrice: String(product.costPrice),
      sellingPrice: String(product.sellingPrice),
      quantity: String(product.quantity),
      minimumStock: String(product.minimumStock),
    });
    setFormError("");
    setShowProductModal(true);
  };

  const closeProductModal = () => {
    setShowProductModal(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSaveProduct = (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim() || !form.sku.trim()) {
      setFormError("Product name and SKU are required.");
      return;
    }

    const numericFields = [
      "costPrice",
      "sellingPrice",
      "quantity",
      "minimumStock",
    ];

    for (const field of numericFields) {
      if (form[field] === "" || !Number.isFinite(Number(form[field])) || Number(form[field]) < 0) {
        setFormError("Enter valid non-negative values for all price and stock fields.");
        return;
      }
    }

    if (!Number.isInteger(Number(form.quantity)) ||
        !Number.isInteger(Number(form.minimumStock))) {
      setFormError("Stock quantity and minimum stock must be whole numbers.");
      return;
    }

    const duplicateSku = products.some(
      (product) =>
        product.sku.trim().toLowerCase() === form.sku.trim().toLowerCase() &&
        product.id !== editingId
    );

    if (duplicateSku) {
      setFormError("This SKU is already assigned to another product.");
      return;
    }

    const duplicateBarcode =
      form.barcode.trim() &&
      products.some(
        (product) =>
          product.barcode === form.barcode.trim() &&
          product.id !== editingId
      );

    if (duplicateBarcode) {
      setFormError("This barcode is already assigned to another product.");
      return;
    }

    const productData = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      brand: form.brand.trim(),
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      quantity: Number(form.quantity),
      minimumStock: Number(form.minimumStock),
    };

    if (editingId) {
      setProducts((previous) =>
        previous.map((product) =>
          product.id === editingId
            ? { ...product, ...productData }
            : product
        )
      );
    } else {
      setProducts((previous) => [
        ...previous,
        { ...productData, id: Date.now() },
      ]);
    }

    closeProductModal();
  };

  const openAdjustment = (product, type) => {
    setAdjustingProduct(product);
    setAdjustment({
      type,
      quantity: "",
      note: "",
    });
  };

  const saveAdjustment = (event) => {
    event.preventDefault();

    const amount = Number(adjustment.quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      window.alert("Enter a whole number greater than zero.");
      return;
    }

    if (
      adjustment.type === "Stock Out" &&
      amount > adjustingProduct.quantity
    ) {
      window.alert("Stock out quantity cannot exceed available stock.");
      return;
    }

    setProducts((previous) =>
      previous.map((product) => {
        if (product.id !== adjustingProduct.id) return product;

        return {
          ...product,
          quantity:
            adjustment.type === "Stock In"
              ? product.quantity + amount
              : product.quantity - amount,
        };
      })
    );

    setAdjustingProduct(null);
  };

  const toggleProductStatus = (product) => {
    setProducts((previous) =>
      previous.map((item) =>
        item.id === product.id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );
  };

  const exportCsv = () => {
    const headers = [
      "Product",
      "SKU",
      "Barcode",
      "Category",
      "Brand",
      "Cost Price",
      "Selling Price",
      "Quantity",
      "Minimum Stock",
      "Stock Status",
    ];

    const rows = filteredProducts.map((product) => [
      product.name,
      product.sku,
      product.barcode,
      product.category,
      product.brand,
      product.costPrice,
      product.sellingPrice,
      product.quantity,
      product.minimumStock,
      getStockStatus(product),
    ]);

    const escapeCell = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCell).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "salon-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="inventory-page">
      <div className="inventory-heading">
        <div>
          <span className="inventory-eyebrow">STOCK MANAGEMENT</span>
          <h1>Inventory</h1>
          <p>Manage salon products, supplies and stock availability.</p>
        </div>

        <div className="inventory-heading-actions">
          <button className="inventory-export-btn" onClick={exportCsv}>
            <Download size={16} />
            Export CSV
          </button>
          <button className="inventory-primary-btn" onClick={openAddProduct}>
            <Plus size={17} />
            Add Product
          </button>
        </div>
      </div>

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <div className="inventory-stat-icon products">
            <Package size={20} />
          </div>
          <div>
            <span>Active Products</span>
            <strong>{stats.totalProducts}</strong>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon units">
            <Boxes size={20} />
          </div>
          <div>
            <span>Total Stock Units</span>
            <strong>{stats.totalUnits}</strong>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon warning">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span>Low Stock Items</span>
            <strong>{stats.lowStock}</strong>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon value">
            <IndianRupee size={20} />
          </div>
          <div>
            <span>Stock Value</span>
            <strong>{formatCurrency(stats.stockValue)}</strong>
          </div>
        </div>
      </div>

      {(stats.lowStock > 0 || stats.outOfStock > 0) && (
        <div className="inventory-alert">
          <AlertTriangle size={18} />
          <div>
            <strong>Stock attention required</strong>
            <span>
              {stats.lowStock} low-stock item(s) and {stats.outOfStock} out-of-stock item(s).
              Review these products and restock when needed.
            </span>
          </div>
          <button
            onClick={() => setStockFilter("Low Stock")}
            type="button"
          >
            View Low Stock
          </button>
        </div>
      )}

      <section className="inventory-panel">
        <div className="inventory-panel-heading">
          <div>
            <h2>Product Inventory</h2>
            <p>View and manage your salon's stock records.</p>
          </div>

          <label className="inventory-inactive-toggle">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(event) => setShowInactive(event.target.checked)}
            />
            Show inactive
          </label>
        </div>

        <div className="inventory-filters">
          <div className="inventory-search">
            <Search size={17} />
            <input
              placeholder="Search product, SKU, barcode or brand..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <label className="inventory-filter-select">
            <SlidersHorizontal size={15} />
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <select
            className="inventory-stock-filter"
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
          >
            <option value="All">All Stock</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div className="inventory-table-wrap">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>SKU</th>
                <th>CATEGORY</th>
                <th>COST PRICE</th>
                <th>SELLING PRICE</th>
                <th>QUANTITY</th>
                <th>STOCK STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="inventory-product-cell">
                        <div className="inventory-product-icon">
                          <Package size={17} />
                        </div>
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.brand || "No brand"} · {product.unit}</span>
                        </div>
                      </div>
                    </td>
                    <td className="inventory-sku">{product.sku}</td>
                    <td>{product.category}</td>
                    <td>{formatCurrency(product.costPrice)}</td>
                    <td>{formatCurrency(product.sellingPrice)}</td>
                    <td>
                      <strong className="inventory-quantity">
                        {product.quantity}
                      </strong>
                      <span className="inventory-minimum">
                        Min: {product.minimumStock}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`inventory-stock-status ${
                          stockStatus === "In Stock"
                            ? "in-stock"
                            : stockStatus === "Low Stock"
                              ? "low-stock"
                              : "out-of-stock"
                        }`}
                      >
                        {stockStatus}
                      </span>
                    </td>
                    <td>
                      <div className="inventory-row-actions">
                        <button
                          title="Stock in"
                          onClick={() => openAdjustment(product, "Stock In")}
                        >
                          <ArrowDownToLine size={16} />
                        </button>
                        <button
                          title="Stock out"
                          onClick={() => openAdjustment(product, "Stock Out")}
                        >
                          <ArrowUpFromLine size={16} />
                        </button>
                        <button
                          title="Edit product"
                          onClick={() => openEditProduct(product)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="inventory-status-action"
                          title={product.status === "Active" ? "Deactivate" : "Activate"}
                          onClick={() => toggleProductStatus(product)}
                        >
                          {product.status === "Active" ? "Disable" : "Enable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    <Package size={30} />
                    <strong>No products found</strong>
                    <span>Try changing your search or filters.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="inventory-table-footer">
          Showing <strong>{filteredProducts.length}</strong> of{" "}
          <strong>{products.length}</strong> products
          <span>Stock value is calculated using cost price.</span>
        </div>
      </section>

      {showProductModal && (
        <div
          className="inventory-modal-overlay"
          onMouseDown={closeProductModal}
        >
          <div
            className="inventory-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="inventory-modal-heading">
              <div>
                <span>PRODUCT MANAGEMENT</span>
                <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
              </div>
              <button onClick={closeProductModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <div className="inventory-form-grid">
                <label>
                  Product Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    placeholder="Enter product name"
                  />
                </label>

                <label>
                  SKU *
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleFormChange}
                    placeholder="e.g. HAIR-003"
                  />
                </label>

                <label>
                  Barcode
                  <input
                    name="barcode"
                    value={form.barcode}
                    onChange={handleFormChange}
                    placeholder="Enter barcode"
                  />
                </label>

                <label>
                  Brand
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleFormChange}
                    placeholder="Enter brand"
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Unit
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleFormChange}
                  >
                    <option>Piece</option>
                    <option>Bottle</option>
                    <option>Tube</option>
                    <option>Jar</option>
                    <option>Pack</option>
                    <option>Box</option>
                    <option>Liter</option>
                    <option>Milliliter</option>
                    <option>Gram</option>
                    <option>Kilogram</option>
                  </select>
                </label>

                <label>
                  Cost Price (₹) *
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="costPrice"
                    value={form.costPrice}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Selling Price (₹) *
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="sellingPrice"
                    value={form.sellingPrice}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Current Quantity *
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Minimum Stock Alert *
                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="minimumStock"
                    value={form.minimumStock}
                    onChange={handleFormChange}
                  />
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </label>
              </div>

              {formError && (
                <div className="inventory-form-error">{formError}</div>
              )}

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-cancel-btn"
                  onClick={closeProductModal}
                >
                  Cancel
                </button>
                <button type="submit" className="inventory-primary-btn">
                  {editingId ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {adjustingProduct && (
        <div
          className="inventory-modal-overlay"
          onMouseDown={() => setAdjustingProduct(null)}
        >
          <div
            className="inventory-modal inventory-adjust-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="inventory-modal-heading">
              <div>
                <span>STOCK MOVEMENT</span>
                <h2>{adjustment.type}</h2>
                <p>{adjustingProduct.name}</p>
              </div>
              <button onClick={() => setAdjustingProduct(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="inventory-current-stock">
              <span>Current available stock</span>
              <strong>
                {adjustingProduct.quantity} {adjustingProduct.unit}
              </strong>
            </div>

            <form onSubmit={saveAdjustment}>
              <label>
                Adjustment Type
                <select
                  value={adjustment.type}
                  onChange={(event) =>
                    setAdjustment({ ...adjustment, type: event.target.value })
                  }
                >
                  <option>Stock In</option>
                  <option>Stock Out</option>
                </select>
              </label>

              <label>
                Quantity *
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={adjustment.quantity}
                  onChange={(event) =>
                    setAdjustment({ ...adjustment, quantity: event.target.value })
                  }
                  placeholder="Enter quantity"
                  required
                />
              </label>

              <label>
                Note
                <textarea
                  rows="3"
                  value={adjustment.note}
                  onChange={(event) =>
                    setAdjustment({ ...adjustment, note: event.target.value })
                  }
                  placeholder="Reason for stock adjustment..."
                />
              </label>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-cancel-btn"
                  onClick={() => setAdjustingProduct(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="inventory-primary-btn">
                  Save Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
