import {
  Users,
  CalendarDays,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Clock,
  MoreHorizontal,
} from "lucide-react";

import "./Dashboard.css";

const stats = [
  {
    title: "Total Revenue",
    value: "₹45,850",
    change: "+12.5%",
    positive: true,
    icon: Wallet,
  },
  {
    title: "Appointments",
    value: "124",
    change: "+8.2%",
    positive: true,
    icon: CalendarDays,
  },
  {
    title: "Total Customers",
    value: "1,248",
    change: "+5.4%",
    positive: true,
    icon: Users,
  },
  {
    title: "Average Sales",
    value: "₹1,250",
    change: "-2.1%",
    positive: false,
    icon: TrendingUp,
  },
];

const appointments = [
  {
    name: "Ananya Sharma",
    service: "Haircut & Styling",
    time: "09:30 AM",
    staff: "Priya",
    status: "Completed",
    initials: "AS",
  },
  {
    name: "Rahul Nair",
    service: "Hair Coloring",
    time: "10:00 AM",
    staff: "Arjun",
    status: "In Service",
    initials: "RN",
  },
  {
    name: "Meera Kapoor",
    service: "Facial Treatment",
    time: "11:30 AM",
    staff: "Sneha",
    status: "Confirmed",
    initials: "MK",
  },
  {
    name: "Aditya Menon",
    service: "Beard Grooming",
    time: "12:30 PM",
    staff: "Rahul",
    status: "Confirmed",
    initials: "AM",
  },
];

export default function Dashboard() {
  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <p className="breadcrumb">Overview / Dashboard</p>
          <h1>Good morning, Admin!</h1>
          <p className="page-description">
            Here's what's happening with your salon today.
          </p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          New Appointment
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                <button className="more-button">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="stat-title">{stat.title}</p>

              <div className="stat-bottom">
                <h2>{stat.value}</h2>

                <span className={stat.positive ? "positive" : "negative"}>
                  {stat.positive
                    ? <ArrowUpRight size={15} />
                    : <ArrowDownRight size={15} />}

                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Today's Appointments</h3>
              <p>Manage your daily appointments</p>
            </div>

            <button className="text-button">
              View All
            </button>
          </div>

          <div className="appointment-list">
            {appointments.map((appointment) => (
              <div
                className="appointment-row"
                key={appointment.name}
              >
                <div className="customer-avatar">
                  {appointment.initials}
                </div>

                <div className="appointment-customer">
                  <strong>{appointment.name}</strong>
                  <span>{appointment.service}</span>
                </div>

                <div className="appointment-time">
                  <Clock size={14} />
                  {appointment.time}
                </div>

                <div className="appointment-staff">
                  {appointment.staff}
                </div>

                <span
                  className={`status-badge ${appointment.status
                    .toLowerCase()
                    .replace(" ", "-")}`}
                >
                  {appointment.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Business Overview</h3>
              <p>Monthly performance</p>
            </div>
          </div>

          <div className="business-overview">
            <div className="overview-item">
              <span>Monthly Revenue</span>
              <strong>₹3,85,600</strong>
              <small className="positive">+14.8% this month</small>
            </div>

            <div className="overview-item">
              <span>Monthly Expenses</span>
              <strong>₹1,24,500</strong>
              <small>Operating expenses</small>
            </div>

            <div className="overview-item">
              <span>Estimated Profit</span>
              <strong>₹2,61,100</strong>
              <small className="positive">Before tax</small>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
