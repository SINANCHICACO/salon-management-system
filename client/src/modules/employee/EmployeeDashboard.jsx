
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  ClipboardCheck,
  Wallet,
  UserRound,
  Scissors,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";
import { useActiveBusiness } from "../../context/ActiveBusinessContext";
import api from "../../services/api";
import "./EmployeeDashboard.css";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function EmployeeDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { activeBusiness, businessLogos = {} } = useActiveBusiness();

const businessLogo =
  activeBusiness?.logo ||
  businessLogos[activeBusiness?._id] ||
  "";
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/employee-dashboard");
      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="employee-dashboard-loading">
        <RefreshCw size={25} className="employee-loading-icon" />
        <p>Preparing your workspace...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employee-dashboard-error">
        <AlertCircle size={30} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>

        <button type="button" onClick={loadDashboard}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const {
    employee,
    date,
    appointments,
    attendance,
    schedule,
    payroll,
    stats,
  } = dashboard;

  const today = new Date();
  const todayDay = today.getDay();

  return (
    <div className="employee-dashboard">

      {/* PAGE HEADING */}
      <div className="employee-dashboard-heading">
        <div>
          <span className="employee-dashboard-eyebrow">
            MY WORKSPACE
          </span>

          <h1>My Dashboard</h1>

          <p>
            Here's your work overview for today.
          </p>
        </div>

        <div className="employee-dashboard-date">
          <CalendarDays size={17} />
          <span>{formatDate(date)}</span>
        </div>
      </div>

      {/* EMPLOYEE WELCOME CARD */}
      <section className="employee-welcome-card">
        <div className="employee-welcome-content">
          <span>
            {activeBusiness?.name
              ? activeBusiness.name.toUpperCase()
              : "YOUR EMPLOYEE WORKSPACE"}
          </span>

          <h2>
            Hello, {employee?.name?.split(" ")[0] || "there"}!
          </h2>

          <p>
            Welcome to {activeBusiness?.name || "your salon"}.
            Stay on top of your schedule, appointments and daily work.
          </p>

          <div className="employee-welcome-role">
            <UserRound size={15} />
            {employee?.role || "Employee"}

            {employee?.department && (
              <>
                <span className="employee-role-dot">•</span>
                {employee.department}
              </>
            )}
          </div>
        </div>

        <div className="employee-welcome-decoration">
          {businessLogo ? (
            <img
              src={businessLogo}
              alt={`${activeBusiness?.name || "Salon"} logo`}
              className="employee-welcome-business-logo"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <Scissors size={82} strokeWidth={1.1} />
          )}
        </div>
      </section>

      {/* STAT CARDS */}
      <section className="employee-stat-grid">

      {true && (
          <div className="employee-stat-card">
            <div className="employee-stat-icon appointments">
              <CalendarDays size={21} />
            </div>

            <div>
              <span>Today's Appointments</span>
              <h3>{stats?.todayAppointments ?? 0}</h3>
              <small>Assigned to you</small>
            </div>
          </div>
        )}

{true && (
          <div className="employee-stat-card">
            <div className="employee-stat-icon attendance">
              <ClipboardCheck size={21} />
            </div>

            <div>
              <span>Attendance Today</span>
              <h3>{attendance?.status || "Not Marked"}</h3>
              <small>
                {attendance?.checkIn
                  ? `Check-in: ${attendance.checkIn}`
                  : "No check-in recorded"}
              </small>
            </div>
          </div>
        )}

{true && (
          <div className="employee-stat-card">
            <div className="employee-stat-icon schedule">
              <Clock size={21} />
            </div>

            <div>
              <span>Today's Working Hours</span>
              <h3>
  {!schedule
    ? "Not Assigned"
    : schedule.workingDays?.includes(todayDay)
      ? `${schedule.start} – ${schedule.end}`
      : "Day Off"}
</h3>
<small>
  {!schedule
    ? "No schedule assigned"
    : schedule.workingDays?.includes(todayDay)
      ? "Your scheduled shift"
      : "No scheduled shift today"}
</small>
            </div>
          </div>
        )}

{true && (
          <div className="employee-stat-card">
            <div className="employee-stat-icon payroll">
              <Wallet size={21} />
            </div>

            <div>
              <span>Estimated Net Salary</span>
              <h3>
  {payroll
    ? formatCurrency(payroll.netSalary)
    : "Not Generated"}
</h3>
              <small>
                {payroll?.paymentStatus || "Current month"}
              </small>
            </div>
          </div>
        )}
      </section>

      {/* MAIN DASHBOARD CONTENT */}
      <div className="employee-dashboard-grid">

        {/* APPOINTMENTS */}
        {appointments !== null && (
          <section className="employee-dashboard-panel employee-appointments-panel">
            <div className="employee-panel-heading">
              <div>
                <h3>Today's Appointments</h3>
                <p>Your assigned appointments</p>
              </div>

              <span className="employee-panel-count">
                {appointments.length}
              </span>
            </div>

            {appointments.length === 0 ? (
              <div className="employee-empty-state">
                <CalendarDays size={30} />
                <strong>No appointments today</strong>
                <span>Your schedule is clear for now.</span>
              </div>
            ) : (
              <div className="employee-appointment-list">
                {appointments.map((appointment) => (
                  <div
                    className="employee-appointment-item"
                    key={appointment._id}
                  >
                    <div className="employee-appointment-time">
                      <Clock size={15} />
                      <span>{appointment.time}</span>
                    </div>

                    <div className="employee-appointment-details">
                      <strong>{appointment.customer}</strong>
                      <span>{appointment.service}</span>
                    </div>

                    <span
                      className={`employee-appointment-status ${String(
                        appointment.status
                      )
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {appointment.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ATTENDANCE */}
        {attendance !== null && (
          <section className="employee-dashboard-panel">
            <div className="employee-panel-heading">
              <div>
                <h3>My Attendance</h3>
                <p>Your attendance for today</p>
              </div>

              <ClipboardCheck size={21} />
            </div>

            <div className="employee-attendance-overview">
              <div className="employee-attendance-status">
                <span>Status</span>

                <strong>{attendance?.status || "Not Marked"}</strong>
              </div>

              <div className="employee-attendance-times">
                <div>
                  <span>Check In</span>
                  <strong>{attendance?.checkIn || "--:--"}</strong>
                </div>

                <div>
                  <span>Check Out</span>
                  <strong>{attendance?.checkOut || "--:--"}</strong>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SCHEDULE */}
        {true && (
          <section className="employee-dashboard-panel">
            <div className="employee-panel-heading">
              <div>
                <h3>My Weekly Schedule</h3>
                <p>Your assigned working days</p>
              </div>

              <Clock size={21} />
            </div>

            {schedule ? (
  <>
    <div className="employee-working-hours">
      <div>
        <span>Working Hours</span>
        <strong>
          {schedule.start} – {schedule.end}
        </strong>
      </div>

      <div>
        <span>Break Time</span>
        <strong>
          {schedule.breakStart || "--:--"} – {schedule.breakEnd || "--:--"}
        </strong>
      </div>
    </div>

    <div className="employee-week-days">
      {dayNames.map((day, index) => {
        const isWorking = schedule.workingDays?.includes(index);

        return (
          <div
            key={day}
            className={`employee-week-day ${
              isWorking ? "working" : ""
            }`}
            title={day}
          >
            <span>{day.slice(0, 3)}</span>

            <div>
              {isWorking ? (
                <CheckCircle2 size={15} />
              ) : (
                "–"
              )}
            </div>
          </div>
        );
      })}
    </div>
  </>
) : (
  <div className="employee-empty-state">
    <Clock size={28} />
    <strong>No schedule assigned</strong>
    <span>Your working schedule has not been assigned yet.</span>
  </div>
)}
          </section>
        )}

        {/* PAYROLL */}
        {true && (
          <section className="employee-dashboard-panel">
            <div className="employee-panel-heading">
              <div>
                <h3>My Payroll</h3>
                <p>Your current month salary overview</p>
              </div>

              <CircleDollarSign size={22} />
            </div>

            {payroll ? (
              <div className="employee-payroll-overview">
                <div className="employee-payroll-main">
                  <span>Estimated Net Salary</span>
                  <strong>{formatCurrency(payroll.netSalary)}</strong>
                </div>

                <div className="employee-payroll-row">
                  <span>Basic Salary</span>
                  <strong>{formatCurrency(payroll.basicSalary)}</strong>
                </div>

                <div className="employee-payroll-row">
                  <span>Commission</span>
                  <strong>{formatCurrency(payroll.commission)}</strong>
                </div>

                <div className="employee-payroll-row">
                  <span>Bonus</span>
                  <strong>{formatCurrency(payroll.bonus)}</strong>
                </div>

                <div className="employee-payroll-row">
                  <span>Deductions</span>
                  <strong>{formatCurrency(payroll.deductions)}</strong>
                </div>

                <div className="employee-payroll-footer">
                  <span>Payment Status</span>
                  <strong>{payroll.paymentStatus}</strong>
                </div>
              </div>
            ) : (
              <div className="employee-empty-state">
                <Wallet size={28} />
                <strong>No payroll record yet</strong>
                <span>
                  Your current month's payroll hasn't been created.
                </span>
              </div>
            )}
          </section>
        )}
      </div>

      {/* REFRESH */}
      <div className="employee-dashboard-refresh">
        <button type="button" onClick={loadDashboard}>
          <RefreshCw size={15} />
          Refresh Dashboard
        </button>
      </div>
    </div>
  );
}
