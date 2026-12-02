
import {
  Store,
  Users,
  CreditCard,
  Wallet,
  CheckCircle2,
  TrendingUp,
  Activity,
  MapPin,
} from "lucide-react";
import "./Overview.css";

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="overview-stat-card">
      <div className="overview-stat-top">
        <span>{title}</span>
        <div className="overview-stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const className = String(status || "Unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`overview-status ${className}`}>
      {status || "Unknown"}
    </span>
  );
}

function DashboardPanel({ title, subtitle, children, action }) {
  return (
    <section className="overview-panel">
      <div className="overview-panel-heading">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>

      {children}
    </section>
  );
}

export default function Overview({ data }) {
  const salons = data?.salons || [];
  const admins = data?.admins || [];
  const subscriptions = data?.subscriptions || [];
  const payments = data?.payments || [];
  const logs = data?.logs || [];

  const activeSalons = salons.filter(
    (salon) => salon.status === "Active"
  ).length;

  const activeSubscriptions = subscriptions.filter(
    (subscription) => subscription.status === "Active"
  ).length;

  const totalRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  return (
    <div className="overview-page">
      <div className="overview-welcome">
        <div>
          <span className="overview-eyebrow">
            PLATFORM OVERVIEW
          </span>
          <h2>Welcome back, Super Admin</h2>
          <p>
            Here's what's happening across your salon platform.
          </p>
        </div>

        <div className="overview-date">
          <Activity size={17} />
          <span>Platform control centre</span>
        </div>
      </div>

      <div className="overview-stats-grid">
        <StatCard
          title="Total Salons"
          value={salons.length}
          icon={Store}
          description="Registered salons"
        />

        <StatCard
          title="Active Salons"
          value={activeSalons}
          icon={CheckCircle2}
          description="Currently active"
        />

        <StatCard
          title="Salon Admins"
          value={admins.length}
          icon={Users}
          description="Registered administrators"
        />

        <StatCard
          title="Active Subscriptions"
          value={activeSubscriptions}
          icon={CreditCard}
          description="Currently active plans"
        />

        <StatCard
          title="Recorded Revenue"
          value={currency(totalRevenue)}
          icon={Wallet}
          description="Payments marked as paid"
        />
      </div>

      <div className="overview-content-grid">
        <DashboardPanel
          title="Recently Registered Salons"
          subtitle="Latest salons added to the platform"
          action={
            <span className="overview-count">
              {salons.length} total
            </span>
          }
        >
          {salons.length === 0 ? (
            <div className="overview-empty">
              No salons registered yet.
            </div>
          ) : (
            <div className="overview-salon-list">
              {salons.slice(0, 5).map((salon) => (
                <div className="overview-salon-row" key={salon.id}>
                  <div className="overview-salon-avatar">
                    <Store size={19} />
                  </div>

                  <div className="overview-salon-details">
                    <strong>{salon.name}</strong>
                    <span>
                      <MapPin size={13} />
                      {salon.city || "Location not added"}
                    </span>
                  </div>

                  <div className="overview-salon-meta">
                    <span className="overview-plan">
                      {salon.plan || "No plan"}
                    </span>
                    <StatusBadge status={salon.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Platform Summary"
          subtitle="Current platform activity"
        >
          <div className="overview-summary-list">
            <div>
              <span>Total registered salons</span>
              <strong>{salons.length}</strong>
            </div>

            <div>
              <span>Inactive or trial salons</span>
              <strong>
                {salons.filter(
                  (salon) => salon.status !== "Active"
                ).length}
              </strong>
            </div>

            <div>
              <span>Total administrators</span>
              <strong>{admins.length}</strong>
            </div>

            <div>
              <span>Total subscriptions</span>
              <strong>{subscriptions.length}</strong>
            </div>

            <div>
              <span>Recorded payments</span>
              <strong>{payments.length}</strong>
            </div>

            <div className="overview-revenue-row">
              <span>
                <TrendingUp size={15} />
                Total collected
              </span>
              <strong>{currency(totalRevenue)}</strong>
            </div>
          </div>
        </DashboardPanel>
      </div>

      <DashboardPanel
        title="Recent Platform Activity"
        subtitle="Latest actions performed in the platform"
        action={
          <span className="overview-count">
            {logs.length} activities
          </span>
        }
      >
        {logs.length === 0 ? (
          <div className="overview-empty">
            No platform activity recorded yet.
            <span>
              Actions such as creating salons and plans will appear here.
            </span>
          </div>
        ) : (
          <div className="overview-activity-list">
            {logs.slice(0, 8).map((log) => (
              <div className="overview-activity-row" key={log.id}>
                <div className="overview-activity-icon">
                  <Activity size={17} />
                </div>

                <div className="overview-activity-details">
                  <strong>{log.message}</strong>
                  <span>{log.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </DashboardPanel>
    </div>
  );
}
