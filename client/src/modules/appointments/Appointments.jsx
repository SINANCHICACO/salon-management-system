import { useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Phone,
  UserRound,
  Scissors,
  Calendar,
  X,
  AlertCircle,
} from "lucide-react";

import "./Appointments.css";
import AppointmentCalendar from "./AppointmentCalendar";
import {
  getEmployeeScheduleMessage,
  validateAppointmentAvailability,
} from "./appointmentAvailability";

const SERVICES = [
  { name: "Haircut", duration: 45, price: 500 },
  { name: "Hair Styling", duration: 60, price: 1200 },
  { name: "Hair Coloring", duration: 120, price: 2500 },
  { name: "Hair Spa", duration: 60, price: 1500 },
  { name: "Facial Treatment", duration: 60, price: 1800 },
  { name: "Beard Grooming", duration: 30, price: 350 },
  { name: "Manicure", duration: 45, price: 700 },
  { name: "Pedicure", duration: 45, price: 800 },
];

const EMPLOYEES = [
  "Priya Nair",
  "Arjun Kumar",
  "Sneha Rao",
];

const STATUSES = [
  "Booked",
  "Checked In",
  "In Service",
  "Completed",
  "Cancelled",
  "No Show",
];

const INITIAL_APPOINTMENTS = [
  {
    id: 1,
    customer: "Ananya Sharma",
    phone: "9876543210",
    service: "Hair Styling",
    employee: "Priya Nair",
    date: "2026-11-25",
    time: "09:00",
    duration: 60,
    amount: 1200,
    status: "Booked",
  },
  {
    id: 2,
    customer: "Rahul Nair",
    phone: "9876543211",
    service: "Haircut",
    employee: "Arjun Kumar",
    date: "2026-11-25",
    time: "10:00",
    duration: 45,
    amount: 500,
    status: "Checked In",
  },
  {
    id: 3,
    customer: "Meera Kapoor",
    phone: "9876543212",
    service: "Facial Treatment",
    employee: "Sneha Rao",
    date: "2026-11-25",
    time: "11:00",
    duration: 60,
    amount: 1800,
    status: "In Service",
  },
  {
    id: 4,
    customer: "Aditya Menon",
    phone: "9876543213",
    service: "Beard Grooming",
    employee: "Arjun Kumar",
    date: "2026-11-25",
    time: "12:00",
    duration: 30,
    amount: 350,
    status: "Completed",
  },
  {
    id: 5,
    customer: "Diya Thomas",
    phone: "9876543214",
    service: "Hair Coloring",
    employee: "Priya Nair",
    date: "2026-11-25",
    time: "13:00",
    duration: 120,
    amount: 2500,
    status: "Booked",
  },
  {
    id: 6,
    customer: "Vishnu Raj",
    phone: "9876543215",
    service: "Hair Spa",
    employee: "Sneha Rao",
    date: "2026-11-25",
    time: "14:00",
    duration: 60,
    amount: 1500,
    status: "Cancelled",
  },
  {
    id: 7,
    customer: "Sara Joseph",
    phone: "9876543216",
    service: "Manicure",
    employee: "Sneha Rao",
    date: "2026-11-26",
    time: "10:00",
    duration: 45,
    amount: 700,
    status: "Booked",
  },
];

const TODAY = "2026-11-25";

const EMPTY_FORM = {
  customer: "",
  phone: "",
  service: "",
  employee: "",
  date: TODAY,
  time: "09:00",
};


function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

function formatTime(time) {
  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function StatusBadge({ status }) {
  return (
    <span
      className={`appointment-status status-${status
        .toLowerCase()
        .replaceAll(" ", "-")}`}
    >
      <span className="status-dot" />
      {status}
    </span>
  );
}

function getService(serviceName) {
  return SERVICES.find((service) => service.name === serviceName);
}

export default function Appointments() {
  const [appointments, setAppointments] = useState(
    INITIAL_APPOINTMENTS
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [view, setView] = useState("Day");
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [selectedEmployee, setSelectedEmployee] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const selectedService = getService(formData.service);

  // SUMMARY CARDS
  const stats = useMemo(() => {
    const daily = appointments.filter(
      (item) => item.date === selectedDate
    );

    return {
      total: daily.length,
      booked: daily.filter(
        (item) => item.status === "Booked"
      ).length,
      completed: daily.filter(
        (item) => item.status === "Completed"
      ).length,
      cancelled: daily.filter(
        (item) => item.status === "Cancelled"
      ).length,
    };
  }, [appointments, selectedDate]);

  // FILTER APPOINTMENTS
  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((item) => {
        if (view === "Day") {
          return item.date === selectedDate;
        }

        if (view === "Week") {
          const start = new Date(`${selectedDate}T00:00:00`);
          start.setDate(start.getDate() - start.getDay());

          const end = new Date(start);
          end.setDate(start.getDate() + 6);

          const itemDate = new Date(`${item.date}T00:00:00`);

          return itemDate >= start && itemDate <= end;
        }

        return item.date.slice(0, 7) === selectedDate.slice(0, 7);
      })
      .filter((item) =>
        selectedEmployee === "All" || item.employee === selectedEmployee
      )
      .filter((item) => {
        const value = search.toLowerCase();

        return (
          item.customer.toLowerCase().includes(value) ||
          item.service.toLowerCase().includes(value) ||
          item.employee.toLowerCase().includes(value) ||
          item.phone.includes(value)
        );
      })
      .filter(
        (item) =>
          statusFilter === "All" ||
          item.status === statusFilter
      )
      .sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
      );
  }, [appointments, search, statusFilter, view, selectedDate, selectedEmployee]);

  // CHECK EMPLOYEE AVAILABILITY
  const findConflict = (form, service, excludedId = null) => {
    if (!form.employee || !form.date || !form.time || !service) {
      return null;
    }

    const newStart = toMinutes(form.time);
    const newEnd = newStart + service.duration;

    return appointments.find((item) => {
      if (item.id === excludedId) return false;
      if (item.employee !== form.employee) return false;
      if (item.date !== form.date) return false;

      if (
        item.status === "Cancelled" ||
        item.status === "No Show"
      ) {
        return false;
      }

      const existingStart = toMinutes(item.time);
      const existingEnd = existingStart + item.duration;

      // Overlap occurs when the new booking starts before
      // the existing booking ends and ends after it starts.
      return (
        newStart < existingEnd &&
        newEnd > existingStart
      );
    });
  };

  const openNewAppointment = (walkIn = false) => {
  setEditingId(null);
  setIsWalkIn(walkIn);

  setFormData({
    ...EMPTY_FORM,
    date: selectedDate,
  });

  setFormError("");
  setShowForm(true);
};
  const openEditAppointment = (appointment) => {
    setEditingId(appointment.id);

    setFormData({
      customer: appointment.customer,
      phone: appointment.phone,
      service: appointment.service,
      employee: appointment.employee,
      date: appointment.date,
      time: appointment.time,
    });

    setFormError("");
    setSelectedAppointment(null);
    setShowForm(true);
  };

  const handleFormChange = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
  };

  // CREATE OR RESCHEDULE
  const handleSaveAppointment = (event) => {
    event.preventDefault();
    setFormError("");

    const service = getService(formData.service);

    if (!service) {
      setFormError("Please select a valid service.");
      return;
    }

    if (!formData.customer.trim()) {
      setFormError("Please enter the customer name.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setFormError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!formData.employee || !formData.date || !formData.time) {
      setFormError("Please complete all appointment details.");
      return;
    }

    const startMinutes = toMinutes(formData.time);
    const endMinutes = startMinutes + service.duration;

    if (startMinutes < 0 || endMinutes > 24 * 60) {
      setFormError("This service would finish after midnight.");
      return;
    }

    // Check salon opening hours, employee shift, weekly off, break and leave.
    const availabilityError = validateAppointmentAvailability({
      employee: formData.employee,
      date: formData.date,
      time: formData.time,
      duration: service.duration,
    });

    if (availabilityError) {
      setFormError(availabilityError);
      return;
    }

    const conflict = findConflict(formData, service, editingId);

    if (conflict) {
      setFormError(
        `${formData.employee} already has an appointment with ${conflict.customer} from ${formatTime(conflict.time)}. Please choose another time or employee.`
      );
      return;
    }

    if (editingId) {
      setAppointments((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...formData,
                customer: formData.customer.trim(),
                phone: formData.phone.trim(),
                duration: service.duration,
                amount: service.price,
                bookingType: "Appointment",
              }
            : item
        )
      );
    } else {
      const newAppointment = {
  id: Date.now(),
  ...formData,
  customer: formData.customer.trim(),
  phone: formData.phone.trim(),
  duration: service.duration,
  amount: service.price,
  status: isWalkIn ? "Checked In" : "Booked",
  bookingType: isWalkIn ? "Walk-in" : "Appointment",
};

      setAppointments((previous) => [
        ...previous,
        newAppointment,
      ]);
    }

    setSelectedDate(formData.date);
    setView("Day");
    setStatusFilter("All");
    setSearch("");
    setShowForm(false);
    setEditingId(null);
  };

  // UPDATE STATUS
  const updateStatus = (id, status) => {
    setAppointments((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    setSelectedAppointment(null);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError("");
  };

  return (
    <div className="appointments-page">

      {/* HEADER */}
      <div className="appointments-header">
        <div>
          <div className="page-breadcrumb">
            Overview <span>/</span> Appointments
          </div>

          <h1>Appointments</h1>

          <p>
            Manage bookings, schedules and customer visits.
          </p>
        </div>

        <div className="appointment-header-actions">
  <button
    className="walkin-button"
    onClick={() => openNewAppointment(true)}
  >
    <UserRound size={17} />
    Walk-in
  </button>

  <button
    className="primary-button"
    onClick={() => openNewAppointment(false)}
  >
    <Plus size={18} />
    New Appointment
  </button>
</div>
      </div>

      {/* SUMMARY */}
      <div className="appointment-stats">
        <div className="appointment-stat-card">
          <div className="stat-icon stat-icon-purple">
            <CalendarDays size={20} />
          </div>
          <div>
            <span>Total Appointments</span>
            <h2>{stats.total}</h2>
            <small>For selected day</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="stat-icon stat-icon-blue">
            <Clock size={20} />
          </div>
          <div>
            <span>Booked</span>
            <h2>{stats.booked}</h2>
            <small>Awaiting customer visit</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="stat-icon stat-icon-green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{stats.completed}</h2>
            <small>Successfully completed</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="stat-icon stat-icon-red">
            <XCircle size={20} />
          </div>
          <div>
            <span>Cancelled</span>
            <h2>{stats.cancelled}</h2>
            <small>Cancelled bookings</small>
          </div>
        </div>
      </div>

      {/* APPOINTMENT PANEL */}
      <div className="appointments-panel">
        <div className="appointments-toolbar">
          <div className="appointments-toolbar-left">
            <h2>Appointment Schedule</h2>
            <p>View and manage your salon bookings.</p>
          </div>

          <div className="calendar-controls">
            <select
              className="employee-calendar-filter"
              value={selectedEmployee}
              onChange={(event) => setSelectedEmployee(event.target.value)}
              aria-label="Filter calendar by employee"
            >
              <option value="All">All Employees</option>
              {EMPLOYEES.map((employee) => (
                <option key={employee} value={employee}>{employee}</option>
              ))}
            </select>

            <div className="view-switcher">
              {["Day", "Week", "Month"].map((item) => (
                <button
                  key={item}
                  className={view === item ? "active" : ""}
                  onClick={() => setView(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="date-control">
              <Calendar size={16} />
              <input
                type="date"
                value={selectedDate}
                onChange={(event) =>
                  setSelectedDate(event.target.value)
                }
              />
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <div className="appointment-filters">
          <div className="appointment-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search customer, service or employee..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="appointment-filter-select">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>

        {/* VISUAL APPOINTMENT CALENDAR */}
<AppointmentCalendar
  appointments={appointments.filter((item) => {
    const matchesEmployee =
      selectedEmployee === "All" ||
      item.employee === selectedEmployee;

    if (!matchesEmployee) return false;

    if (view === "Day") {
      return item.date === selectedDate;
    }

    if (view === "Week") {
      const date = new Date(`${selectedDate}T00:00:00`);
      const start = new Date(date);
      start.setDate(date.getDate() - date.getDay());

      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      const itemDate = new Date(`${item.date}T00:00:00`);

      return itemDate >= start && itemDate <= end;
    }

    return item.date.slice(0, 7) === selectedDate.slice(0, 7);
  })}
  view={view}
  selectedDate={selectedDate}
  onDateChange={setSelectedDate}
  onAppointmentClick={setSelectedAppointment}
/>

        {/* TABLE */}
        <div className="appointment-table-wrapper">
          <table className="appointment-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Employee</th>
                <th>Date & Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="appointment-customer">
                      <div className="customer-avatar">
                        {item.customer.charAt(0)}
                      </div>
                      <div>
                        <strong>{item.customer}</strong>
                        <span>{item.phone}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="service-name">
                      {item.service}
                    </span>
                    <small className="service-duration">
                      {item.duration} minutes
                    </small>
                  </td>

                  <td>{item.employee}</td>

                  <td>
                    <strong>{formatDate(item.date)}</strong>
                    <small className="appointment-time">
                      {formatTime(item.time)}
                    </small>
                  </td>

                  <td className="appointment-amount">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </td>

                  <td>
                    <StatusBadge status={item.status} />
                  </td>

                  <td>
                    <button
                      className="appointment-action-button"
                      onClick={() =>
                        setSelectedAppointment(item)
                      }
                      title="View appointment actions"
                    >
                      <MoreHorizontal size={19} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className="appointment-empty">
                      <CalendarDays size={30} />
                      <strong>No appointments found</strong>
                      <span>
                        Try changing your search or filters.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="appointment-table-footer">
          Showing {filteredAppointments.length} appointment(s)
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div
          className="appointment-modal-overlay"
          onClick={closeForm}
        >
          <div
            className="appointment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="appointment-modal-header">
              <div>
                <h2>
  {editingId
    ? "Reschedule Appointment"
    : isWalkIn
    ? "Register Walk-in Customer"
    : "New Appointment"}
</h2>
                <p>
                  {editingId
                    ? "Update the booking details and schedule."
                    : "Create a new customer booking."}
                </p>
              </div>

              <button type="button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment}>
              <div className="appointment-form-grid">
                <label>
                  Customer Name *
                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={formData.customer}
                    onChange={(event) =>
                      handleFormChange("customer", event.target.value)
                    }
                    required
                  />
                </label>

                <label>
                  Mobile Number *
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={formData.phone}
                    onChange={(event) =>
                      handleFormChange(
                        "phone",
                        event.target.value.replace(/\D/g, "")
                      )
                    }
                    required
                  />
                </label>

                <label>
                  Service *
                  <select
                    value={formData.service}
                    onChange={(event) =>
                      handleFormChange("service", event.target.value)
                    }
                    required
                  >
                    <option value="">Select service</option>
                    {SERVICES.map((service) => (
                      <option key={service.name} value={service.name}>
                        {service.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Employee *
                  <select
                    value={formData.employee}
                    onChange={(event) =>
                      handleFormChange("employee", event.target.value)
                    }
                    required
                  >
                    <option value="">Select employee</option>
                    {EMPLOYEES.map((employee) => (
                      <option key={employee} value={employee}>
                        {employee}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Appointment Date *
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(event) =>
                      handleFormChange("date", event.target.value)
                    }
                    required
                  />
                </label>

                <label>
                  Appointment Time *
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(event) =>
                      handleFormChange("time", event.target.value)
                    }
                    required
                  />
                </label>
              </div>

              <div className="availability-hint">
                <Clock size={16} />
                <span>
                  {getEmployeeScheduleMessage(formData.employee, formData.date)}
                </span>
              </div>

              {/* SERVICE PRICE AND DURATION */}
              {selectedService && (
                <div className="selected-service-summary">
                  <div>
                    <span>Service Price</span>
                    <strong>
                      ₹{selectedService.price.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>{selectedService.duration} minutes</strong>
                  </div>

                  <div>
                    <span>Estimated End</span>
                    <strong>
                      {formatTime(
                        `${String(
                          Math.floor(
                            (toMinutes(formData.time) +
                              selectedService.duration) / 60
                          )
                        ).padStart(2, "0")}:${String(
                          (toMinutes(formData.time) +
                            selectedService.duration) % 60
                        ).padStart(2, "0")}`
                      )}
                    </strong>
                  </div>
                </div>
              )}

              {/* VALIDATION MESSAGE */}
              {formError && (
                <div className="appointment-form-error">
                  <AlertCircle size={17} />
                  <span>{formError}</span>
                </div>
              )}

              <div className="appointment-modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  <CalendarPlus size={17} />
                  {editingId
  ? "Save Changes"
  : isWalkIn
  ? "Register & Check In"
  : "Create Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPOINTMENT DETAILS */}
      {selectedAppointment && (
        <div
          className="appointment-modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="appointment-modal appointment-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="appointment-modal-header">
              <div>
                <h2>Appointment Details</h2>
                <p>Manage this customer booking.</p>
              </div>

              <button
                onClick={() => setSelectedAppointment(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="appointment-detail-content">
              <div className="detail-row">
                <UserRound size={18} />
                <div>
                  <span>Customer</span>
                  <strong>{selectedAppointment.customer}</strong>
                </div>
              </div>

              <div className="detail-row">
                <Phone size={18} />
                <div>
                  <span>Mobile</span>
                  <strong>{selectedAppointment.phone}</strong>
                </div>
              </div>

              <div className="detail-row">
                <Scissors size={18} />
                <div>
                  <span>Service</span>
                  <strong>{selectedAppointment.service}</strong>
                </div>
              </div>

              <div className="detail-row">
                <Clock size={18} />
                <div>
                  <span>Duration</span>
                  <strong>{selectedAppointment.duration} minutes</strong>
                </div>
              </div>

              <div className="detail-row">
                <Calendar size={18} />
                <div>
                  <span>Date & Time</span>
                  <strong>
                    {formatDate(selectedAppointment.date)} ·{" "}
                    {formatTime(selectedAppointment.time)}
                  </strong>
                </div>
              </div>

              <div className="detail-row">
                <UserRound size={18} />
                <div>
                  <span>Employee</span>
                  <strong>{selectedAppointment.employee}</strong>
                </div>
              </div>

              <div className="detail-row">
                <Scissors size={18} />
                <div>
                  <span>Service Amount</span>
                  <strong>
                    ₹{selectedAppointment.amount.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <div className="detail-row">
                <CheckCircle2 size={18} />
                <div>
                  <span>Current Status</span>
                  <StatusBadge status={selectedAppointment.status} />
                </div>
              </div>
            </div>

            <label className="status-update-label">
              Update Appointment Status
              <select
                value={selectedAppointment.status}
                onChange={(event) =>
                  updateStatus(
                    selectedAppointment.id,
                    event.target.value
                  )
                }
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <div className="appointment-modal-footer">
              <button
                className="secondary-button"
                onClick={() => setSelectedAppointment(null)}
              >
                Close
              </button>

              <button
                className="secondary-button"
                onClick={() => openEditAppointment(selectedAppointment)}
                disabled={
                  selectedAppointment.status === "Cancelled" ||
                  selectedAppointment.status === "Completed"
                }
              >
                Reschedule
              </button>

              {selectedAppointment.status !== "Cancelled" &&
                selectedAppointment.status !== "Completed" && (
                  <button
                    className="danger-button"
                    onClick={() =>
                      updateStatus(
                        selectedAppointment.id,
                        "Cancelled"
                      )
                    }
                  >
                    Cancel Appointment
                  </button>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
