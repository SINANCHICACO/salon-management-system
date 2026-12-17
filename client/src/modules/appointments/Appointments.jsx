
import { useEffect, useMemo, useState } from "react";
import {
  getAppointments,
  getMyAppointments,
  getMyServices,
  createMyWalkIn,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
} from "../../services/appointmentService";

import { getServices } from "../../services/serviceService";
import { getEmployees } from "../../services/employeeService";

import {
  CalendarDays,
  CalendarPlus,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  ChevronDown,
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

const STATUSES = [
  "Booked",
  "Checked In",
  "In Service",
  "Completed",
  "Cancelled",
  "No Show",
];

const TODAY = new Date().toISOString().slice(0, 10);

const EMPTY_FORM = {
  customer: "",
  phone: "",
  service: "",
  employee: "",
  date: TODAY,
  time: "09:00",
  amount: "",
  duration: "",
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
  if (!time) return "";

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

export default function Appointments({ mode = "owner" }) {
  const isEmployeeView = mode === "employee";
  const [appointments, setAppointments] = useState([]);

  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [savingAppointment, setSavingAppointment] = useState(false);
  const [apiError, setApiError] = useState("");

  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [currentEmployee, setCurrentEmployee] = useState(null);

  const [loadingOptions, setLoadingOptions] = useState(mode !== "employee");
  const [optionsError, setOptionsError] = useState("");

  const activeServices = services.filter(
    (service) => service.status === "Active"
  );

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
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

  // LOAD APPOINTMENTS FROM BACKEND

  const loadAppointments = async () => {
    try {
      setLoadingAppointments(true);
      setApiError("");

      const response = isEmployeeView
        ? await getMyAppointments()
        : await getAppointments();

      if (isEmployeeView && response.employee) {
        setCurrentEmployee(response.employee);
      }

      const records =
        response.appointments ||
        response.data?.appointments ||
        response.data ||
        [];

      if (!Array.isArray(records)) {
        throw new Error("Invalid appointments response from server.");
      }

      const formattedRecords = records.map((item) => ({
        ...item,
        id: item._id || item.id,
      }));

      setAppointments(formattedRecords);
    } catch (error) {
      console.error("Load appointments error:", error);

      setApiError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load appointments. Please try again."
      );
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [isEmployeeView]);

  // LOAD SERVICES AND EMPLOYEES

  useEffect(() => {
    if (isEmployeeView) {
      const loadEmployeeServices = async () => {
        try {
          setLoadingOptions(true);
          setOptionsError("");
          const response = await getMyServices();
          setServices(response.services || []);
        } catch (error) {
          console.error("Load employee services error:", error);
          setOptionsError(
            error.response?.data?.message ||
              "Unable to load salon services."
          );
        } finally {
          setLoadingOptions(false);
        }
      };

      loadEmployeeServices();
      return;
    }

    const loadAppointmentOptions = async () => {
      try {
        setLoadingOptions(true);
        setOptionsError("");

        const [serviceResponse, employeeResponse] =
          await Promise.all([
            getServices(),
            getEmployees(),
          ]);

        setServices(serviceResponse.services || []);
        setEmployees(employeeResponse.employees || []);
      } catch (error) {
        console.error("Load appointment options error:", error);

        setOptionsError(
          error.response?.data?.message ||
            "Unable to load services and employees."
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    loadAppointmentOptions();
  }, [isEmployeeView]);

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
      .filter(
        (item) =>
          selectedEmployee === "All" ||
          item.employee === selectedEmployee
      )
      .filter((item) => {
        const value = search.toLowerCase();

        return (
          item.customer?.toLowerCase().includes(value) ||
          item.service?.toLowerCase().includes(value) ||
          item.employee?.toLowerCase().includes(value) ||
          item.phone?.includes(value)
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
  }, [
    appointments,
    search,
    statusFilter,
    view,
    selectedDate,
    selectedEmployee,
  ]);

  // CHECK EMPLOYEE AVAILABILITY

  const findConflict = (form, service, excludedId = null) => {
    if (!form.employee || !form.date || !form.time || !service) {
      return null;
    }

    const newStart = toMinutes(form.time);
    const newEnd = newStart + service.duration;

    return appointments.find((item) => {
      const itemId = item._id || item.id;

      if (String(itemId) === String(excludedId)) return false;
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

      return (
        newStart < existingEnd &&
        newEnd > existingStart
      );
    });
  };

  // OPEN WALK-IN FORM

  const openNewAppointment = () => {
    setEditingId(null);
    setIsWalkIn(true);

    setFormData({
      ...EMPTY_FORM,
      date: selectedDate,
      employee: isEmployeeView ? currentEmployee?.name || "" : "",
    });

    setFormError("");
    setShowForm(true);
  };

  // OPEN EDIT APPOINTMENT

  const openEditAppointment = (appointment) => {
    setEditingId(appointment._id || appointment.id);

    setIsWalkIn(appointment.bookingType === "Walk-in");

    setFormData({
      customer: appointment.customer || "",
      phone: appointment.phone || "",
      service: appointment.service || "",
      employee: appointment.employee || "",
      date: appointment.date || TODAY,
      time: appointment.time || "09:00",
      amount: String(appointment.amount ?? ""),
      duration: String(appointment.duration ?? ""),
    });

    setFormError("");
    setSelectedAppointment(null);
    setShowForm(true);
  };

  // FORM INPUT CHANGE

  const handleFormChange = (field, value) => {
    setFormData((previous) => {
      if (field === "service") {
        const selected = services.find(
          (service) => service.name === value
        );

        return {
          ...previous,
          service: value,
          amount: selected ? String(selected.price) : "",
          duration: selected ? String(selected.duration) : "",
        };
      }

      return {
        ...previous,
        [field]: value,
      };
    });

    setFormError("");
  };

  // CREATE WALK-IN OR RESCHEDULE APPOINTMENT

  const handleSaveAppointment = async (event) => {
    event.preventDefault();
    setFormError("");

    const duration = Number(formData.duration);
    const amount = Number(formData.amount);

    if (!formData.service) {
      setFormError("Please select a service.");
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

    if (!Number.isFinite(duration) || duration <= 0) {
      setFormError("Enter a valid service duration.");
      return;
    }

    if (!Number.isFinite(amount) || amount < 0) {
      setFormError("Enter a valid service price.");
      return;
    }

    const startMinutes = toMinutes(formData.time);
    const endMinutes = startMinutes + duration;

    if (startMinutes < 0 || endMinutes > 24 * 60) {
      setFormError("This service would finish after midnight.");
      return;
    }

    if (!isEmployeeView) {
      const availabilityError = validateAppointmentAvailability({
        employee: formData.employee,
        date: formData.date,
        time: formData.time,
        duration,
      });

      if (availabilityError) {
        setFormError(availabilityError);
        return;
      }
    }

    const conflict = findConflict(
      formData,
      { duration },
      editingId
    );

    if (conflict) {
      setFormError(
        `${formData.employee} already has an appointment with ${conflict.customer} from ${formatTime(conflict.time)}. Please choose another time or employee.`
      );
      return;
    }

    const appointmentData = {
      customer: formData.customer.trim(),
      phone: formData.phone.trim(),
      service: formData.service,
      employee: formData.employee,
      date: formData.date,
      time: formData.time,
      duration,
      amount,
      bookingType: editingId
        ? "Appointment"
        : "Walk-in",
    };

    try {
      setSavingAppointment(true);

      if (isEmployeeView) {
        await createMyWalkIn({
          customer: formData.customer.trim(),
          phone: formData.phone.trim(),
          service: formData.service,
          date: formData.date,
          time: formData.time,
        });
      } else if (editingId) {
        await updateAppointment(editingId, appointmentData);
      } else {
        await createAppointment(appointmentData);
      }

      await loadAppointments();

      setSelectedDate(formData.date);
      setView("Day");
      setStatusFilter("All");
      setSearch("");

      setShowForm(false);
      setEditingId(null);
      setFormError("");
    } catch (error) {
      console.error("Save appointment error:", error);

      setFormError(
        error.response?.data?.message ||
          "Unable to save appointment. Please try again."
      );
    } finally {
      setSavingAppointment(false);
    }
  };

  // UPDATE APPOINTMENT STATUS

  const updateStatus = async (id, status) => {
    try {
      setApiError("");

      await updateAppointmentStatus(id, status);

      await loadAppointments();

      setSelectedAppointment(null);
    } catch (error) {
      console.error("Update appointment status error:", error);

      setApiError(
        error.response?.data?.message ||
          "Unable to update appointment status."
      );
    }
  };

  // CLOSE FORM

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError("");
  };

  // CALENDAR APPOINTMENTS

  const calendarAppointments = appointments.filter((item) => {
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
  });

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
            {isEmployeeView
              ? "View your assigned bookings and daily schedule."
              : "Manage bookings, schedules and customer visits."}
          </p>
        </div>

        {true && (
          <div className="appointment-header-actions">
            <button
              className="walkin-button"
              onClick={openNewAppointment}
            >
              <UserRound size={17} />
              Walk-in
            </button>
          </div>
        )}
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
            <p>{isEmployeeView ? "Your assigned appointments." : "View and manage your salon bookings."}</p>
          </div>

          <div className="calendar-controls">

            {!isEmployeeView && (
              <select
              className="employee-calendar-filter"
              value={selectedEmployee}
              onChange={(event) =>
                setSelectedEmployee(event.target.value)
              }
              aria-label="Filter calendar by employee"
            >
              <option value="All">All Employees</option>

              {activeEmployees.map((employee) => (
                <option
                  key={employee._id || employee.id}
                  value={employee.name}
                >
                  {employee.name}
                </option>
              ))}
              </select>
            )}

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
              placeholder={isEmployeeView ? "Search customer or service..." : "Search customer, service or employee..."}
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

        {/* API ERROR */}

        {apiError && (
          <div className="appointment-form-error">
            <AlertCircle size={17} />
            <span>{apiError}</span>
          </div>
        )}

        {/* VISUAL APPOINTMENT CALENDAR */}

        {loadingAppointments ? (
          <div className="appointment-empty">
            <strong>Loading appointments...</strong>
          </div>
        ) : (
          <AppointmentCalendar
            appointments={calendarAppointments}
            view={view}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onAppointmentClick={setSelectedAppointment}
          />
        )}

        {/* TABLE */}

        <div className="appointment-table-wrapper">
          <table className="appointment-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                {!isEmployeeView && <th>Employee</th>}
                <th>Date & Time</th>
                {!isEmployeeView && <th>Amount</th>}
                <th>Status</th>
                <th>{isEmployeeView ? "View" : "Action"}</th>
              </tr>
            </thead>

            <tbody>

              {loadingAppointments ? (
                <tr>
                  <td colSpan={isEmployeeView ? 5 : 7}>
                    <div className="appointment-empty">
                      <strong>Loading appointments...</strong>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredAppointments.map((item) => (
                    <tr key={item._id || item.id}>

                      <td>
                        <div className="appointment-customer">
                          <div className="customer-avatar">
                            {item.customer?.charAt(0) || "?"}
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

                      {!isEmployeeView && <td>{item.employee}</td>}

                      <td>
                        <strong>{formatDate(item.date)}</strong>

                        <small className="appointment-time">
                          {formatTime(item.time)}
                        </small>
                      </td>

                      {!isEmployeeView && (
                        <td className="appointment-amount">
                          ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                        </td>
                      )}

                      <td>
                        <StatusBadge status={item.status} />
                      </td>

                      <td>
                        <button
                          className="appointment-action-button"
                          onClick={() =>
                            setSelectedAppointment(item)
                          }
                          title="View appointment details"
                        >
                          <MoreHorizontal size={19} />
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filteredAppointments.length === 0 && (
                    <tr>
                      <td colSpan={isEmployeeView ? 5 : 7}>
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
                </>
              )}

            </tbody>
          </table>
        </div>

        <div className="appointment-table-footer">
          Showing {filteredAppointments.length} appointment(s)
        </div>

      </div>

      {/* CREATE WALK-IN / EDIT MODAL */}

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
                    : "Register Walk-in Customer"}
                </h2>

                <p>
                  {editingId
                    ? "Update the booking details and schedule."
                    : isEmployeeView
                    ? "Register a walk-in customer under your employee account."
                    : "Register a walk-in customer and assign a service."}
                </p>
              </div>

              <button type="button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment}>

              {loadingOptions && (
                <p>Loading salon services and employees...</p>
              )}

              {optionsError && (
                <div className="appointment-form-error">
                  <AlertCircle size={17} />
                  <span>{optionsError}</span>
                </div>
              )}

              <div className="appointment-form-grid">

                <label>
                  Customer Name *

                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={formData.customer}
                    onChange={(event) =>
                      handleFormChange(
                        "customer",
                        event.target.value
                      )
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
                      handleFormChange(
                        "service",
                        event.target.value
                      )
                    }
                    required
                  >
                    <option value="">Select service</option>

                    {activeServices.map((service) => (
                      <option
                        key={service._id || service.id}
                        value={service.name}
                      >
                        {service.name}
                      </option>
                    ))}
                  </select>
                </label>

                {!isEmployeeView && (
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
                      {activeEmployees.map((employee) => (
                        <option
                          key={employee._id || employee.id}
                          value={employee.name}
                        >
                          {employee.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  Appointment Date *

                  <input
                    type="date"
                    value={formData.date}
                    onChange={(event) =>
                      handleFormChange(
                        "date",
                        event.target.value
                      )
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
                      handleFormChange(
                        "time",
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

              </div>

              {!isEmployeeView && (
                <div className="availability-hint">
                  <Clock size={16} />
                  <span>
                    {getEmployeeScheduleMessage(
                      formData.employee,
                      formData.date
                    )}
                  </span>
                </div>
              )}

              {/* SERVICE PRICE AND DURATION */}

              {formData.service && (
                <div className="selected-service-summary">

                  <label>
                    Service Price (₹)

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.amount}
                      onChange={(event) =>
                        handleFormChange("amount", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label>
                    Duration (minutes)

                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={formData.duration}
                      onChange={(event) =>
                        handleFormChange("duration", event.target.value)
                      }
                      required
                    />
                  </label>

                  <div>
                    <span>Estimated End</span>

                    <strong>
                      {formData.time && Number(formData.duration) > 0
                        ? formatTime(
                            `${String(
                              Math.floor(
                                (toMinutes(formData.time) +
                                  Number(formData.duration)) / 60
                              )
                            ).padStart(2, "0")}:${String(
                              (toMinutes(formData.time) +
                                Number(formData.duration)) % 60
                            ).padStart(2, "0")}`
                          )
                        : "--"}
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
                  disabled={savingAppointment}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingAppointment || loadingOptions}
                >
                  <CalendarPlus size={17} />

                  {savingAppointment
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Register & Check In"}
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
                <p>{isEmployeeView ? "Appointment information." : "Manage this customer booking."}</p>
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
                  <strong>
                    {selectedAppointment.duration} minutes
                  </strong>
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

              {!isEmployeeView && (
                <>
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
                        ₹{Number(selectedAppointment.amount || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  </div>
                </>
              )}

              <div className="detail-row">
                <CheckCircle2 size={18} />

                <div>
                  <span>Current Status</span>

                  <StatusBadge status={selectedAppointment.status} />
                </div>
              </div>

            </div>

            {!isEmployeeView && (
              <label className="status-update-label">
              Update Appointment Status

              <select
                value={selectedAppointment.status}
                onChange={(event) =>
                  updateStatus(
                    selectedAppointment._id || selectedAppointment.id,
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
            )}

            <div className="appointment-modal-footer">

              <button
                className="secondary-button"
                onClick={() => setSelectedAppointment(null)}
              >
                Close
              </button>

              {!isEmployeeView && (
                <>
                  <button
                    className="secondary-button"
                    onClick={() =>
                      openEditAppointment(selectedAppointment)
                    }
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
                            selectedAppointment._id || selectedAppointment.id,
                            "Cancelled"
                          )
                        }
                      >
                        Cancel Appointment
                      </button>
                    )}
                </>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
