
import { useEffect, useState } from "react";
import {
  Package,
  Boxes,
  IndianRupee,
  AlertTriangle,
  PackageX,
  ShoppingCart,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Building2,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./InventoryPurchases.css";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function InventoryPurchases() {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("month");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOverallDashboard({ period });

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to load inventory data."
        );
      }

      setData(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load inventory and purchase data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [period]);

  const summary = data?.summary || {};
  const businesses = data?.businessBreakdown || [];
  const purchaseSummary = data?.purchaseSummary || {};
  const purchaseStatuses = purchaseSummary.statuses || {};

  const filteredBusinesses = businesses.filter((business) =>
    business.businessName
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  const purchaseStatusCards = [
    {
      title: "Paid",
      value: purchaseStatuses.Paid?.amount || 0,
      count: purchaseStatuses.Paid?.count || 0,
      icon: CheckCircle2,
      className: "paid",
    },
    {
      title: "Partial",
      value: purchaseStatuses.Partial?.amount || 0,
      count: purchaseStatuses.Partial?.count || 0,
      icon: Clock,
      className: "partial",
    },
    {
      title: "Unpaid",
      value: purchaseStatuses.Unpaid?.amount || 0,
      count: purchaseStatuses.Unpaid?.count || 0,
      icon: AlertTriangle,
      className: "unpaid",
    },
  ];

  if (loading && !data) {
    return (
      <div className="inventory-overview-page">
        <div className="inventory-loading">
          <RefreshCw className="inventory-spin" size={24} />
          <p>Loading inventory and purchase overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inventory-overview-page">
      {/* HEADER */}
      <div className="inventory-page-header">
        <div>
          <span className="inventory-eyebrow">
            OVERALL BUSINESS
          </span>

          <h1>Inventory & Purchases</h1>

          <p>
            Monitor stock levels, inventory value and purchases across all salons.
          </p>
        </div>

        <div className="inventory-header-actions">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="inventory-period"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <button
            type="button"
            className="inventory-refresh"
            onClick={loadData}
            disabled={loading}
            title="Refresh"
          >
            <RefreshCw
              size={17}
              className={loading ? "inventory-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="inventory-error">
          <span>{error}</span>
          <button type="button" onClick={loadData}>
            Try again
          </button>
        </div>
      )}

      {/* INVENTORY SUMMARY */}
      <div className="inventory-summary-grid">
        <div className="inventory-summary-card primary">
          <div className="inventory-card-top">
            <div className="inventory-card-icon">
              <Package size={21} />
            </div>
            <span>Total Products</span>
          </div>

          <h2>{formatNumber(summary.totalProducts)}</h2>
          <p>Active inventory products</p>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-card-top">
            <div className="inventory-card-icon stock-icon">
              <Boxes size={21} />
            </div>
            <span>Total Stock Quantity</span>
          </div>

          <h2>{formatNumber(summary.totalStockQuantity)}</h2>
          <p>Units available across salons</p>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-card-top">
            <div className="inventory-card-icon value-icon">
              <IndianRupee size={21} />
            </div>
            <span>Stock Value</span>
          </div>

          <h2>{formatCurrency(summary.totalStockValue)}</h2>
          <p>Calculated using product cost price</p>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-card-top">
            <div className="inventory-card-icon low-icon">
              <AlertTriangle size={21} />
            </div>
            <span>Low Stock Items</span>
          </div>

          <h2>{formatNumber(summary.totalLowStockItems)}</h2>
          <p>Products at or below minimum stock</p>
        </div>

        <div className="inventory-summary-card">
          <div className="inventory-card-top">
            <div className="inventory-card-icon out-icon">
              <PackageX size={21} />
            </div>
            <span>Out of Stock</span>
          </div>

          <h2>{formatNumber(summary.totalOutOfStockItems)}</h2>
          <p>Products with zero quantity</p>
        </div>
      </div>

      {/* PURCHASE SUMMARY */}
      <div className="inventory-section">
        <div className="inventory-section-header">
          <div>
            <h2>Purchase Overview</h2>
            <p>Purchase value and payments across all salons.</p>
          </div>
        </div>

        <div className="purchase-total-grid">
          <div className="purchase-total-card">
            <div className="purchase-total-icon">
              <ShoppingCart size={20} />
            </div>
            <span>Total Purchases</span>
            <h3>{formatCurrency(purchaseSummary.totalPurchases)}</h3>
          </div>

          <div className="purchase-total-card">
            <div className="purchase-total-icon paid">
              <CheckCircle2 size={20} />
            </div>
            <span>Amount Paid</span>
            <h3>{formatCurrency(purchaseSummary.totalPaid)}</h3>
          </div>

          <div className="purchase-total-card">
            <div className="purchase-total-icon pending">
              <Clock size={20} />
            </div>
            <span>Pending Amount</span>
            <h3>{formatCurrency(purchaseSummary.totalPending)}</h3>
          </div>
        </div>

        <div className="purchase-status-grid">
          {purchaseStatusCards.map((status) => {
            const Icon = status.icon;

            return (
              <div
                className="purchase-status-card"
                key={status.title}
              >
                <div className={`purchase-status-icon ${status.className}`}>
                  <Icon size={19} />
                </div>

                <div>
                  <span>{status.title} Purchases</span>
                  <h3>{formatCurrency(status.value)}</h3>
                  <small>
                    {formatNumber(status.count)} purchase records
                  </small>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BUSINESS BREAKDOWN */}
      <div className="inventory-section">
        <div className="inventory-section-header inventory-business-header">
          <div>
            <h2>Salon-wise Inventory & Purchases</h2>
            <p>
              Compare current stock and purchase activity by business.
            </p>
          </div>

          <div className="inventory-search">
            <Search size={16} />

            <input
              type="text"
              placeholder="Search salon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Products</th>
                <th>Stock Quantity</th>
                <th>Stock Value</th>
                <th>Low Stock</th>
                <th>Out of Stock</th>
                <th>Purchase Value</th>
                <th>Purchase Paid</th>
              </tr>
            </thead>

            <tbody>
              {filteredBusinesses.map((business) => (
                <tr key={business.businessId}>
                  <td>
                    <div className="inventory-business-name">
                      <span className="inventory-business-icon">
                        <Building2 size={17} />
                      </span>

                      <div>
                        <strong>{business.businessName}</strong>
                        <small>
                          {business.businessType || "Salon"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{formatNumber(business.totalProducts)}</td>
                  <td>{formatNumber(business.totalQuantity)}</td>
                  <td>{formatCurrency(business.stockValue)}</td>

                  <td>
                    <span className="inventory-count low">
                      {formatNumber(business.lowStockItems)}
                    </span>
                  </td>

                  <td>
                    <span className="inventory-count out">
                      {formatNumber(business.outOfStockItems)}
                    </span>
                  </td>

                  <td>{formatCurrency(business.totalPurchases)}</td>
                  <td>{formatCurrency(business.totalPurchasePaid)}</td>
                </tr>
              ))}

              {filteredBusinesses.length === 0 && (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    {businesses.length
                      ? "No salons match your search."
                      : "No active businesses found."}
                  </td>
                </tr>
              )}
            </tbody>

            {filteredBusinesses.length > 0 && (
              <tfoot>
                <tr>
                  <td>Combined Total</td>
                  <td>{formatNumber(summary.totalProducts)}</td>
                  <td>{formatNumber(summary.totalStockQuantity)}</td>
                  <td>{formatCurrency(summary.totalStockValue)}</td>
                  <td>{formatNumber(summary.totalLowStockItems)}</td>
                  <td>{formatNumber(summary.totalOutOfStockItems)}</td>
                  <td>{formatCurrency(purchaseSummary.totalPurchases)}</td>
                  <td>{formatCurrency(purchaseSummary.totalPaid)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="inventory-note">
        <Package size={17} />
        <span>
          Inventory figures represent current active stock. Purchase figures
          use the selected date range. Stock value is based on cost price,
          not selling price.
        </span>
      </div>
    </div>
  );
}
