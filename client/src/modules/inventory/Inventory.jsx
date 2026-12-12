
import { useEffect, useMemo, useState, useCallback } from "react";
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
  History,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import "./Inventory.css";

import {
  getInventory,
  createInventory,
  updateInventory,
  adjustInventoryStock,
} from "../../services/inventoryService";

import {
  getStockMovements,
} from "../../services/stockMovementService";

// ==========================================
// CONSTANTS
// ==========================================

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

const EMPTY_ADJUSTMENT = {
  type: "Stock In",
  quantity: "",
  note: "",
};

// ==========================================
// HELPERS
// ==========================================

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDateTime = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function getStockStatus(product) {
  if (product.quantity <= 0) return "Out of Stock";

  if (product.quantity <= product.minimumStock) {
    return "Low Stock";
  }

  return "In Stock";
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function Inventory() {
  // ----------------------------------------
  // INVENTORY STATES
  // ----------------------------------------

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [showInactive, setShowInactive] = useState(false);

  // ----------------------------------------
  // PRODUCT MODAL STATES
  // ----------------------------------------

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  // ----------------------------------------
  // STOCK ADJUSTMENT STATES
  // ----------------------------------------

  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [adjustment, setAdjustment] = useState(EMPTY_ADJUSTMENT);
  const [adjustmentSaving, setAdjustmentSaving] = useState(false);

  // ----------------------------------------
  // STOCK MOVEMENT HISTORY STATES
  // ----------------------------------------

  const [movements, setMovements] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const [movementType, setMovementType] = useState("All");
  const [movementProduct, setMovementProduct] = useState("All");
  const [movementStartDate, setMovementStartDate] = useState("");
  const [movementEndDate, setMovementEndDate] = useState("");

  const [movementPage, setMovementPage] = useState(1);
  const [movementTotalPages, setMovementTotalPages] = useState(1);
  const [movementTotal, setMovementTotal] = useState(0);

  const MOVEMENT_LIMIT = 10;

  // ==========================================
  // LOAD INVENTORY
  // ==========================================

  const loadInventory = useCallback(async () => {
    try {
      setPageError("");

      const response = await getInventory();

      const items =
        response.products ||
        response.data?.products ||
        [];

      setProducts(
        items.map((product) => ({
          ...product,
          id: product._id || product.id,
          barcode: product.barcode || "",
          brand: product.brand || "",
          unit: product.unit || "Piece",
        }))
      );
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
          "Unable to load inventory. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // LOAD STOCK MOVEMENT HISTORY
  // ==========================================

  const loadMovementHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const params = {
        page: movementPage,
        limit: MOVEMENT_LIMIT,
      };

      if (movementType !== "All") {
        params.type = movementType;
      }

      if (movementProduct !== "All") {
        params.productId = movementProduct;
      }

      if (movementStartDate) {
        params.startDate = movementStartDate;
      }

      if (movementEndDate) {
        params.endDate = movementEndDate;
      }

      const response = await getStockMovements(params);

      setMovements(response.movements || []);
      setMovementTotal(response.total || 0);
      setMovementTotalPages(
        Math.max(1, response.totalPages || 1)
      );
    } catch (error) {
      setHistoryError(
        error.response?.data?.message ||
          "Unable to load stock movement history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [
    movementPage,
    movementType,
    movementProduct,
    movementStartDate,
    movementEndDate,
  ]);

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  useEffect(() => {
    loadMovementHistory();
  }, [loadMovementHistory]);

  // ==========================================
  // INVENTORY STATISTICS
  // ==========================================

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
      (sum, product) =>
        sum + product.quantity * product.costPrice,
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

  // ==========================================
  // FILTER INVENTORY PRODUCTS
  // ==========================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (!showInactive && product.status !== "Active") {
        return false;
      }

      const searchText = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchText) ||
        product.sku.toLowerCase().includes(searchText) ||
        (product.barcode || "").toLowerCase().includes(searchText) ||
        product.brand.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const stockStatus = getStockStatus(product);

      const matchesStock =
        stockFilter === "All" ||
        stockStatus === stockFilter;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [
    products,
    search,
    categoryFilter,
    stockFilter,
    showInactive,
  ]);

  // ==========================================
  // PRODUCT MODAL
  // ==========================================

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

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE PRODUCT
  // ==========================================

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    setFormError("");

    if (
      !form.name.trim() ||
      !form.sku.trim() ||
      !form.category.trim()
    ) {
      setFormError(
        "Product name, SKU and category are required."
      );
      return;
    }

    const numericFields = [
      "costPrice",
      "sellingPrice",
      "quantity",
      "minimumStock",
    ];

    for (const field of numericFields) {
      if (
        form[field] === "" ||
        !Number.isFinite(Number(form[field])) ||
        Number(form[field]) < 0
      ) {
        setFormError(
          "Enter valid non-negative values for all price and stock fields."
        );
        return;
      }
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      !Number.isInteger(Number(form.minimumStock))
    ) {
      setFormError(
        "Stock quantity and minimum stock must be whole numbers."
      );
      return;
    }

    const duplicateSku = products.some(
      (product) =>
        product.sku.trim().toLowerCase() ===
          form.sku.trim().toLowerCase() &&
        product.id !== editingId
    );

    if (duplicateSku) {
      setFormError(
        "This SKU is already assigned to another product."
      );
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
      setFormError(
        "This barcode is already assigned to another product."
      );
      return;
    }

    const productData = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      barcode: form.barcode.trim(),
      category: form.category.trim(),
      brand: form.brand.trim(),
      unit: form.unit,
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      quantity: Number(form.quantity),
      minimumStock: Number(form.minimumStock),
      status: form.status,
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateInventory(editingId, productData);
      } else {
        await createInventory(productData);
      }

      await loadInventory();
      closeProductModal();
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          "Unable to save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // STOCK ADJUSTMENT MODAL
  // ==========================================

  const openAdjustment = (product, type) => {
    setAdjustingProduct(product);

    setAdjustment({
      type,
      quantity: "",
      note: "",
    });
  };

  const closeAdjustment = () => {
    setAdjustingProduct(null);
    setAdjustment(EMPTY_ADJUSTMENT);
  };

  // ==========================================
  // SAVE STOCK ADJUSTMENT
  // ==========================================

  const saveAdjustment = async (event) => {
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
      window.alert(
        "Stock out quantity cannot exceed available stock."
      );
      return;
    }

    try {
      setAdjustmentSaving(true);

      await adjustInventoryStock(adjustingProduct.id, {
        type: adjustment.type,
        quantity: amount,
        reason: adjustment.note,
      });

      await Promise.all([
        loadInventory(),
        loadMovementHistory(),
      ]);

      closeAdjustment();
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to adjust stock. Please try again."
      );
    } finally {
      setAdjustmentSaving(false);
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE PRODUCT
  // ==========================================

  const toggleProductStatus = async (product) => {
    const nextStatus =
      product.status === "Active" ? "Inactive" : "Active";

    try {
      await updateInventory(product.id, {
        status: nextStatus,
      });

      await loadInventory();
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to update product status."
      );
    }
  };

  // ==========================================
  // STOCK HISTORY FILTERS
  // ==========================================

  const resetMovementFilters = () => {
    setMovementType("All");
    setMovementProduct("All");
    setMovementStartDate("");
    setMovementEndDate("");
    setMovementPage(1);
  };

  const handleMovementTypeChange = (value) => {
    setMovementType(value);
    setMovementPage(1);
  };

  const handleMovementProductChange = (value) => {
    setMovementProduct(value);
    setMovementPage(1);
  };

  const handleMovementStartDateChange = (value) => {
    setMovementStartDate(value);
    setMovementPage(1);
  };

  const handleMovementEndDateChange = (value) => {
    setMovementEndDate(value);
    setMovementPage(1);
  };

  // ==========================================
  // EXPORT INVENTORY CSV
  // ==========================================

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

  // ==========================================
  // EXPORT STOCK HISTORY CSV
  // ==========================================

  const exportMovementCsv = () => {
    const headers = [
      "Product",
      "SKU",
      "Movement Type",
      "Previous Quantity",
      "Adjusted Quantity",
      "New Quantity",
      "Reason",
      "Performed By",
      "Date",
    ];

    const rows = movements.map((movement) => [
      movement.product?.name || "Deleted Product",
      movement.product?.sku || "",
      movement.type,
      movement.previousQuantity,
      movement.quantity,
      movement.newQuantity,
      movement.reason,
      movement.performedBy?.name || "Unknown",
      formatDateTime(movement.createdAt),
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
    link.download = "stock-movement-history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="inventory-page">
<div className="inventory-breadcrumb">
  <span>Stock Management</span>
  <span className="inventory-breadcrumb-separator">/</span>
  <strong>Inventory</strong>
</div>
      {/* ======================================
          PAGE HEADING
      ====================================== */}

      <div className="inventory-heading">
        <div>
          <span className="inventory-eyebrow">
            STOCK MANAGEMENT
          </span>

          <h1>Inventory</h1>

          <p>
            Manage salon products, supplies and stock availability.
          </p>
        </div>

        <div className="inventory-heading-actions">
          <button
            className="inventory-export-btn"
            onClick={exportCsv}
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            className="inventory-primary-btn"
            onClick={openAddProduct}
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>
      </div>

      {/* ======================================
          INVENTORY ERROR
      ====================================== */}

      {pageError && (
        <div className="inventory-alert">
          <AlertTriangle size={18} />

          <div>
            <strong>Inventory could not be loaded</strong>
            <span>{pageError}</span>
          </div>

          <button type="button" onClick={loadInventory}>
            Retry
          </button>
        </div>
      )}

      {/* ======================================
          INVENTORY STATISTICS
      ====================================== */}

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

      {/* ======================================
          LOW STOCK ALERT
      ====================================== */}

      {(stats.lowStock > 0 || stats.outOfStock > 0) && (
        <div className="inventory-alert">
          <AlertTriangle size={18} />

          <div>
            <strong>Stock attention required</strong>

            <span>
              {stats.lowStock} low-stock item(s) and{" "}
              {stats.outOfStock} out-of-stock item(s).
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

      {/* ======================================
          PRODUCT INVENTORY
      ====================================== */}

      <section className="inventory-panel">

        <div className="inventory-panel-heading">
          <div>
            <h2>Product Inventory</h2>

            <p>
              View and manage your salon's stock records.
            </p>
          </div>

          <label className="inventory-inactive-toggle">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(event) =>
                setShowInactive(event.target.checked)
              }
            />

            Show inactive
          </label>
        </div>

        {/* FILTERS */}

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
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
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
            onChange={(event) =>
              setStockFilter(event.target.value)
            }
          >
            <option value="All">All Stock</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

        </div>

        {/* PRODUCT TABLE */}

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

              {loading && (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    Loading inventory...
                  </td>
                </tr>
              )}

              {!loading &&
                filteredProducts.map((product) => {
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

                            <span>
                              {product.brand || "No brand"} ·{" "}
                              {product.unit}
                            </span>
                          </div>

                        </div>
                      </td>

                      <td className="inventory-sku">
                        {product.sku}
                      </td>

                      <td>{product.category}</td>

                      <td>
                        {formatCurrency(product.costPrice)}
                      </td>

                      <td>
                        {formatCurrency(product.sellingPrice)}
                      </td>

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
                            onClick={() =>
                              openAdjustment(product, "Stock In")
                            }
                          >
                            <ArrowDownToLine size={16} />
                          </button>

                          <button
                            title="Stock out"
                            onClick={() =>
                              openAdjustment(product, "Stock Out")
                            }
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
                            title={
                              product.status === "Active"
                                ? "Deactivate"
                                : "Activate"
                            }
                            onClick={() =>
                              toggleProductStatus(product)
                            }
                          >
                            {product.status === "Active"
                              ? "Disable"
                              : "Enable"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}

              {!loading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    <Package size={30} />

                    <strong>No products found</strong>

                    <span>
                      Try changing your search or filters.
                    </span>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}

        <div className="inventory-table-footer">
          Showing <strong>{filteredProducts.length}</strong> of{" "}
          <strong>{products.length}</strong> products

          <span>
            Stock value is calculated using cost price.
          </span>
        </div>

      </section>

      {/* ======================================
          STOCK MOVEMENT HISTORY
      ====================================== */}

      <section className="inventory-panel inventory-history-panel">

        <div className="inventory-panel-heading">

          <div>
            <h2>
              <History
                size={19}
                style={{
                  display: "inline-block",
                  verticalAlign: "middle",
                  marginRight: "8px",
                }}
              />
              Stock Movement History
            </h2>

            <p>
              Track every stock-in and stock-out adjustment.
            </p>
          </div>

          <div className="inventory-heading-actions">

            <button
              type="button"
              className="inventory-export-btn"
              onClick={exportMovementCsv}
              disabled={movements.length === 0}
            >
              <Download size={16} />
              Export History
            </button>

            <button
              type="button"
              className="inventory-export-btn"
              onClick={() => {
                loadMovementHistory();
                loadInventory();
              }}
              disabled={historyLoading}
            >
              <RefreshCw
                size={15}
                className={historyLoading ? "inventory-spinning" : ""}
              />
              Refresh
            </button>

          </div>

        </div>

        {/* HISTORY FILTERS */}

        <div className="inventory-filters inventory-history-filters">

          <label className="inventory-filter-select">
            <SlidersHorizontal size={15} />

            <select
              value={movementType}
              onChange={(event) =>
                handleMovementTypeChange(event.target.value)
              }
            >
              <option value="All">All Movements</option>
              <option value="Stock In">Stock In</option>
              <option value="Stock Out">Stock Out</option>
            </select>
          </label>

          <select
            className="inventory-stock-filter"
            value={movementProduct}
            onChange={(event) =>
              handleMovementProductChange(event.target.value)
            }
          >
            <option value="All">All Products</option>

            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          <label className="inventory-history-date">
            <span>From</span>
            <input
              type="date"
              value={movementStartDate}
              max={movementEndDate || undefined}
              onChange={(event) =>
                handleMovementStartDateChange(event.target.value)
              }
            />
          </label>

          <label className="inventory-history-date">
            <span>To</span>
            <input
              type="date"
              value={movementEndDate}
              min={movementStartDate || undefined}
              onChange={(event) =>
                handleMovementEndDateChange(event.target.value)
              }
            />
          </label>

          <button
            type="button"
            className="inventory-export-btn"
            onClick={resetMovementFilters}
          >
            Clear Filters
          </button>

        </div>

        {/* HISTORY ERROR */}

        {historyError && (
          <div className="inventory-alert">
            <AlertTriangle size={18} />

            <div>
              <strong>History could not be loaded</strong>
              <span>{historyError}</span>
            </div>

            <button
              type="button"
              onClick={loadMovementHistory}
            >
              Retry
            </button>
          </div>
        )}

        {/* HISTORY TABLE */}

        <div className="inventory-table-wrap">

          <table className="inventory-table inventory-history-table">

            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>MOVEMENT</th>
                <th>PREVIOUS STOCK</th>
                <th>ADJUSTED</th>
                <th>NEW STOCK</th>
                <th>REASON</th>
                <th>PERFORMED BY</th>
                <th>DATE & TIME</th>
              </tr>
            </thead>

            <tbody>

              {historyLoading && (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    Loading stock movement history...
                  </td>
                </tr>
              )}

              {!historyLoading &&
                !historyError &&
                movements.map((movement) => (
                  <tr key={movement._id}>

                    <td>
                      <div className="inventory-product-cell">

                        <div className="inventory-product-icon">
                          <Package size={17} />
                        </div>

                        <div>
                          <strong>
                            {movement.product?.name ||
                              "Deleted Product"}
                          </strong>

                          <span>
                            {movement.product?.sku || "No SKU"}
                          </span>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span
                        className={`inventory-stock-status ${
                          movement.type === "Stock In"
                            ? "in-stock"
                            : "out-of-stock"
                        }`}
                      >
                        {movement.type}
                      </span>
                    </td>

                    <td>
                      {movement.previousQuantity}
                    </td>

                    <td>
                      <strong
                        className={
                          movement.type === "Stock In"
                            ? "inventory-movement-positive"
                            : "inventory-movement-negative"
                        }
                      >
                        {movement.type === "Stock In" ? "+" : "-"}
                        {movement.quantity}
                      </strong>
                    </td>

                    <td>
                      <strong className="inventory-quantity">
                        {movement.newQuantity}
                      </strong>
                    </td>

                    <td>
                      {movement.reason || "-"}
                    </td>

                    <td>
                      {movement.performedBy?.name || "Unknown"}
                    </td>

                    <td>
                      <span className="inventory-history-datetime">
                        {formatDateTime(movement.createdAt)}
                      </span>
                    </td>

                  </tr>
                ))}

              {!historyLoading &&
                !historyError &&
                movements.length === 0 && (
                  <tr>
                    <td colSpan="8" className="inventory-empty">

                      <History size={30} />

                      <strong>No stock movements found</strong>

                      <span>
                        Stock adjustments will appear here once you
                        record Stock In or Stock Out operations.
                      </span>

                    </td>
                  </tr>
                )}

            </tbody>

          </table>

        </div>

        {/* HISTORY FOOTER / PAGINATION */}

        <div className="inventory-table-footer">

          <span>
            Showing <strong>{movements.length}</strong> of{" "}
            <strong>{movementTotal}</strong> movements
          </span>

          <div className="inventory-history-pagination">

            <button
              type="button"
              className="inventory-export-btn"
              disabled={
                movementPage <= 1 || historyLoading
              }
              onClick={() =>
                setMovementPage((previous) =>
                  Math.max(1, previous - 1)
                )
              }
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span>
              Page <strong>{movementPage}</strong> of{" "}
              <strong>{movementTotalPages}</strong>
            </span>

            <button
              type="button"
              className="inventory-export-btn"
              disabled={
                movementPage >= movementTotalPages ||
                historyLoading
              }
              onClick={() =>
                setMovementPage((previous) =>
                  Math.min(movementTotalPages, previous + 1)
                )
              }
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      </section>

      {/* ======================================
          ADD / EDIT PRODUCT MODAL
      ====================================== */}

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

                <h2>
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>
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
                    required
                  />
                </label>

                <label>
                  SKU *

                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleFormChange}
                    placeholder="e.g. HAIR-003"
                    required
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
                    required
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
                    required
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
                    required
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
                    required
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
                <div className="inventory-form-error">
                  {formError}
                </div>
              )}

              <div className="inventory-modal-actions">

                <button
                  type="button"
                  className="inventory-cancel-btn"
                  onClick={closeProductModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Product"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* ======================================
          STOCK ADJUSTMENT MODAL
      ====================================== */}

      {adjustingProduct && (
        <div
          className="inventory-modal-overlay"
          onMouseDown={closeAdjustment}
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

              <button onClick={closeAdjustment}>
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
                    setAdjustment({
                      ...adjustment,
                      type: event.target.value,
                    })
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
                    setAdjustment({
                      ...adjustment,
                      quantity: event.target.value,
                    })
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
                    setAdjustment({
                      ...adjustment,
                      note: event.target.value,
                    })
                  }
                  placeholder="Reason for stock adjustment..."
                />
              </label>

              <div className="inventory-modal-actions">

                <button
                  type="button"
                  className="inventory-cancel-btn"
                  onClick={closeAdjustment}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-primary-btn"
                  disabled={adjustmentSaving}
                >
                  {adjustmentSaving
                    ? "Saving..."
                    : "Save Adjustment"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
