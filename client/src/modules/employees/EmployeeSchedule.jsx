
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Save,
  UserRound,
  Coffee,
  CalendarX,
  Plus,
  Trash2,
} from "lucide-react";

import "./EmployeeSchedule.css";

import {
  getEmployeeSchedules,
  saveEmployeeSchedule,
} from "../../services/employeeScheduleService";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DEFAULT_SCHEDULE = {
  workingDays: [1, 2, 3, 4, 5, 6],
  start: "09:00",
  end: "18:00",
  breakStart: "13:00",
  breakEnd: "14:00",
  unavailableDates: [],
};

// Normalize schedule data received from backend
const normalizeSchedule = (schedule) => ({
  workingDays: schedule?.workingDays || [1, 2, 3, 4, 5, 6],
  start: schedule?.start || "09:00",
  end: schedule?.end || "18:00",
  breakStart: schedule?.breakStart || "13:00",
  breakEnd: schedule?.breakEnd || "14:00",
  unavailableDates: schedule?.unavailableDates || [],
});

export default function EmployeeSchedule() {
  const [employees, setEmployees] = useState([]);
  const [schedules, setSchedules] = useState({});

  const [selectedEmployee, setSelectedEmployee] = useState("");

  const [leaveDate, setLeaveDate] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load employees and their schedules
  const loadSchedules = async () => {
    try {
      setMessage("");

      const response = await getEmployeeSchedules();

      const scheduleList =
        response.schedules ||
        response.data?.schedules ||
        [];

      const employeeList = scheduleList.map((item) => ({
        id: item.employee.id || item.employee._id,
        name: item.employee.name,
        role: item.employee.role,
        department: item.employee.department,
      }));

      const scheduleData = {};

      scheduleList.forEach((item) => {
        const employeeId =
          item.employee.id || item.employee._id;

        scheduleData[employeeId] = normalizeSchedule(
          item.schedule
        );
      });

      setEmployees(employeeList);
      setSchedules(scheduleData);

      // Keep the currently selected employee if still available
      setSelectedEmployee((previous) => {
        const stillExists = employeeList.some(
          (employee) => employee.id === previous
        );

        if (stillExists) return previous;

        return employeeList.length > 0
          ? employeeList[0].id
          : "";
      });
    } catch (error) {
      console.error("Load employee schedules error:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to load employee schedules. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  // Currently selected employee's schedule
  const schedule = schedules[selectedEmployee] || DEFAULT_SCHEDULE;

  // Update schedule locally before saving
  const updateSchedule = (field, value) => {
    setSchedules((previous) => ({
      ...previous,
      [selectedEmployee]: {
        ...(previous[selectedEmployee] || DEFAULT_SCHEDULE),
        [field]: value,
      },
    }));

    setMessage("");
  };

  // Toggle working days
  const toggleWorkingDay = (dayIndex) => {
    const currentDays = schedule.workingDays;

    const updatedDays = currentDays.includes(dayIndex)
      ? currentDays.filter((day) => day !== dayIndex)
      : [...currentDays, dayIndex].sort((a, b) => a - b);

    updateSchedule("workingDays", updatedDays);
  };

  // Add unavailable date
  const addLeaveDate = () => {
    if (!leaveDate) {
      setMessage("Please select a leave date.");
      return;
    }

    if (schedule.unavailableDates.includes(leaveDate)) {
      setMessage("This date is already added.");
      return;
    }

    updateSchedule("unavailableDates", [
      ...schedule.unavailableDates,
      leaveDate,
    ]);

    setLeaveDate("");
    setMessage("Unavailable date added. Save the schedule to apply changes.");
  };

  // Remove unavailable date
  const removeLeaveDate = (date) => {
    updateSchedule(
      "unavailableDates",
      schedule.unavailableDates.filter(
        (item) => item !== date
      )
    );
  };

  // Save schedule to MongoDB
  const saveSchedule = async () => {
    if (!selectedEmployee) {
      setMessage("Please select an employee.");
      return;
    }

    if (schedule.start >= schedule.end) {
      setMessage(
        "Shift end time must be later than start time."
      );
      return;
    }

    if (
      schedule.breakStart >= schedule.breakEnd ||
      schedule.breakStart < schedule.start ||
      schedule.breakEnd > schedule.end
    ) {
      setMessage(
        "Please enter a valid break within the employee shift."
      );
      return;
    }

    if (schedule.workingDays.length === 0) {
      setMessage("Select at least one working day.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const scheduleData = {
        workingDays: schedule.workingDays,
        start: schedule.start,
        end: schedule.end,
        breakStart: schedule.breakStart,
        breakEnd: schedule.breakEnd,
        unavailableDates: schedule.unavailableDates,
      };

      await saveEmployeeSchedule(
        selectedEmployee,
        scheduleData
      );

      setMessage("Employee schedule saved successfully.");
    } catch (error) {
      console.error("Save employee schedule error:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to save employee schedule. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="employee-schedule-page">
        <div className="employee-schedule-header">
          <div>
            <div className="page-breadcrumb">
              Employees <span>/</span> Schedule Management
            </div>

            <h1>Employee Schedule</h1>
            <p>Loading employee schedules...</p>
          </div>
        </div>
      </div>
    );
  }

  // No employees available
  if (employees.length === 0) {
    return (
      <div className="employee-schedule-page">
        <div className="employee-schedule-header">
          <div>
            <div className="page-breadcrumb">
              Employees <span>/</span> Schedule Management
            </div>

            <h1>Employee Schedule</h1>

            <p>
              Manage employee shifts, breaks and unavailable dates.
            </p>
          </div>
        </div>

        <section className="employee-schedule-panel">
          <div className="schedule-section-heading">
            <UserRound size={19} />
            <h2>No Employees Available</h2>
          </div>

          <p className="schedule-description">
            Add an active employee in Employee Management before
            creating their schedule.
          </p>

          {message && (
            <div className="schedule-message">
              {message}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="employee-schedule-page">
      <div className="employee-schedule-header">
        <div>
          <div className="page-breadcrumb">
            Employees <span>/</span> Schedule Management
          </div>

          <h1>Employee Schedule</h1>

          <p>
            Manage employee shifts, breaks and unavailable dates.
          </p>
        </div>
      </div>

      <div className="employee-schedule-layout">
        {/* Employee Selector */}
        <section className="employee-schedule-panel employee-selector-panel">
          <div className="schedule-section-heading">
            <UserRound size={19} />
            <h2>Select Employee</h2>
          </div>

          {employees.map((employee) => (
            <button
              key={employee.id}
              className={`employee-select-item ${
                selectedEmployee === employee.id ? "active" : ""
              }`}
              onClick={() => {
                setSelectedEmployee(employee.id);
                setLeaveDate("");
                setMessage("");
              }}
            >
              <span className="employee-avatar">
                {employee.name.charAt(0)}
              </span>

              <span>{employee.name}</span>
            </button>
          ))}
        </section>

        {/* Schedule Settings */}
        <div className="employee-schedule-main">
          {/* Working Days */}
          <section className="employee-schedule-panel">
            <div className="schedule-section-heading">
              <CalendarDays size={19} />
              <h2>Working Days</h2>
            </div>

            <p className="schedule-description">
              Select the days this employee is available for appointments.
            </p>

            <div className="working-days-grid">
              {DAYS.map((day, index) => (
                <button
                  key={day}
                  type="button"
                  className={`working-day-button ${
                    schedule.workingDays.includes(index)
                      ? "active"
                      : ""
                  }`}
                  onClick={() => toggleWorkingDay(index)}
                >
                  <span>{day.slice(0, 3)}</span>

                  <small>
                    {schedule.workingDays.includes(index)
                      ? "Working"
                      : "Off"}
                  </small>
                </button>
              ))}
            </div>
          </section>

          {/* Shift Timings */}
          <section className="employee-schedule-panel">
            <div className="schedule-section-heading">
              <Clock size={19} />
              <h2>Shift Timings</h2>
            </div>

            <div className="schedule-time-grid">
              <label>
                Shift Start

                <input
                  type="time"
                  value={schedule.start}
                  onChange={(event) =>
                    updateSchedule("start", event.target.value)
                  }
                />
              </label>

              <label>
                Shift End

                <input
                  type="time"
                  value={schedule.end}
                  onChange={(event) =>
                    updateSchedule("end", event.target.value)
                  }
                />
              </label>
            </div>
          </section>

          {/* Break Timings */}
          <section className="employee-schedule-panel">
            <div className="schedule-section-heading">
              <Coffee size={19} />
              <h2>Break Timings</h2>
            </div>

            <div className="schedule-time-grid">
              <label>
                Break Start

                <input
                  type="time"
                  value={schedule.breakStart}
                  onChange={(event) =>
                    updateSchedule("breakStart", event.target.value)
                  }
                />
              </label>

              <label>
                Break End

                <input
                  type="time"
                  value={schedule.breakEnd}
                  onChange={(event) =>
                    updateSchedule("breakEnd", event.target.value)
                  }
                />
              </label>
            </div>
          </section>

          {/* Leave and Unavailable Dates */}
          <section className="employee-schedule-panel">
            <div className="schedule-section-heading">
              <CalendarX size={19} />
              <h2>Leave & Unavailable Dates</h2>
            </div>

            <p className="schedule-description">
              Add dates when this employee cannot accept appointments.
            </p>

            <div className="leave-date-input">
              <input
                type="date"
                value={leaveDate}
                onChange={(event) =>
                  setLeaveDate(event.target.value)
                }
              />

              <button type="button" onClick={addLeaveDate}>
                <Plus size={16} />
                Add Date
              </button>
            </div>

            <div className="leave-date-list">
              {schedule.unavailableDates.length === 0 ? (
                <p className="no-leave-dates">
                  No unavailable dates added.
                </p>
              ) : (
                schedule.unavailableDates
                  .slice()
                  .sort()
                  .map((date) => (
                    <div className="leave-date-item" key={date}>
                      <span>{date}</span>

                      <button
                        type="button"
                        onClick={() => removeLeaveDate(date)}
                        title="Remove date"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
              )}
            </div>
          </section>

          {/* Save Message */}
          {message && (
            <div className="schedule-message">
              {message}
            </div>
          )}

          {/* Save Button */}
          <div className="schedule-save-row">
            <button
              className="schedule-save-button"
              onClick={saveSchedule}
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Schedule"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
