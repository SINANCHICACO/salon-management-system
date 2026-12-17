
import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  UserCheck,
  UserX,
  RefreshCw,
  Search,
  Building2,
} from "lucide-react";

import { getOverallDashboard } from "../../services/dashboardService";
import "./CustomersEmployees.css";

const number = (value) =>
  Number(value || 0).toLocaleString("en-IN");

export default function CustomersEmployees() {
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
          response?.message || "Unable to load people data."
        );
      }

      setData(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load customers and employees."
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

  const filteredBusinesses = businesses.filter((business) =>
    business.businessName?.toLowerCase().includes(search.toLowerCase())
  );

  const cards = [
    {
      title: "Total Customers",
      value: summary.totalCustomers,
      active: summary.totalActiveCustomers,
      inactive: summary.totalInactiveCustomers,
      icon: Users,
    },
    {
      title: "Total Employees",
      value: summary.totalEmployees,
      active: summary.totalActiveEmployees,
      inactive: summary.totalInactiveEmployees,
      icon: UserRound,
    },
  ];

  if (loading && !data) {
    return (
      <div className="people-page">
        <div className="people-loading">
          <RefreshCw className="spin" size={24} />
          <p>Loading customers and employees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="people-page">
      <div className="people-header">
        <div>
          <span className="people-eyebrow">OVERALL BUSINESS</span>
          <h1>Customers & Employees</h1>
          <p>
            A combined view of customers and staff across all your salons.
          </p>
        </div>

        <div className="people-actions">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="people-period"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <button
            type="button"
            className="people-refresh"
            onClick={loadData}
            disabled={loading}
            title="Refresh"
          >
            <RefreshCw size={17} className={loading ? "spin" : ""} />
          </button>
        </div>
      </div>

      {error && (
        <div className="people-error">
          {error}
          <button type="button" onClick={loadData}>
            Try again
          </button>
        </div>
      )}

      <div className="people-summary-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="people-summary-card" key={card.title}>
              <div className="people-card-top">
                <div className="people-card-icon">
                  <Icon size={21} />
                </div>
                <span>{card.title}</span>
              </div>

              <h2>{number(card.value)}</h2>

              <div className="people-card-status">
                <span className="people-active">
                  <UserCheck size={14} />
                  {number(card.active)} Active
                </span>

                <span className="people-inactive">
                  <UserX size={14} />
                  {number(card.inactive)} Inactive
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="people-section">
        <div className="people-section-header">
          <div>
            <h2>Salon-wise People Overview</h2>
            <p>Customer and employee distribution by business.</p>
          </div>

          <div className="people-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search salon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="people-table-wrapper">
          <table className="people-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Total Customers</th>
                <th>Active Customers</th>
                <th>Inactive Customers</th>
                <th>Total Employees</th>
                <th>Active Employees</th>
                <th>Inactive Employees</th>
              </tr>
            </thead>

            <tbody>
              {filteredBusinesses.map((business) => (
                <tr key={business.businessId}>
                  <td>
                    <div className="people-business-name">
                      <span className="people-business-icon">
                        <Building2 size={17} />
                      </span>
                      <div>
                        <strong>{business.businessName}</strong>
                        <small>{business.businessType || "Salon"}</small>
                      </div>
                    </div>
                  </td>

                  <td>{number(business.customers)}</td>
                  <td>
                    <span className="people-count active-count">
                      {number(business.activeCustomers)}
                    </span>
                  </td>
                  <td>
                    <span className="people-count inactive-count">
                      {number(business.inactiveCustomers)}
                    </span>
                  </td>
                  <td>{number(business.employees)}</td>
                  <td>
                    <span className="people-count active-count">
                      {number(business.activeEmployees)}
                    </span>
                  </td>
                  <td>
                    <span className="people-count inactive-count">
                      {number(business.inactiveEmployees)}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredBusinesses.length === 0 && (
                <tr>
                  <td colSpan="7" className="people-empty">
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
                  <td>{number(summary.totalCustomers)}</td>
                  <td>{number(summary.totalActiveCustomers)}</td>
                  <td>{number(summary.totalInactiveCustomers)}</td>
                  <td>{number(summary.totalEmployees)}</td>
                  <td>{number(summary.totalActiveEmployees)}</td>
                  <td>{number(summary.totalInactiveEmployees)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="people-note">
        <UserCheck size={17} />
        <span>
          People totals include all records across your active businesses.
          The date filter applies to the other date-based Overall Dashboard
          reports, not these lifetime customer and employee counts.
        </span>
      </div>
    </div>
  );
}
