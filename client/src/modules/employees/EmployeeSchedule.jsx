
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

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DEFAULT_SCHEDULES = {
  "Priya Nair": {
    workingDays: [1, 2, 3, 4, 5, 6],
    start: "09:00",
    end: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
    unavailableDates: [],
  },
  "Arjun Kumar": {
    workingDays: [0, 2, 3, 4, 5, 6],
    start: "10:00",
    end: "19:00",
    breakStart: "14:00",
    breakEnd: "15:00",
    unavailableDates: [],
  },
  "Sneha Rao": {
    workingDays: [1, 2, 3, 4, 5, 6],
    start: "09:00",
    end: "18:00",
    breakStart: "13:00",
    breakEnd: "14:00",
    unavailableDates: [],
  },
};

function loadSchedules() {
  try {
    const saved = localStorage.getItem("salonEmployeeSchedules");
    return saved ? JSON.parse(saved) : DEFAULT_SCHEDULES;
  } catch {
    return DEFAULT_SCHEDULES;
  }
}

export default function EmployeeSchedule() {
  const [schedules, setSchedules] = useState(loadSchedules);
  const [selectedEmployee, setSelectedEmployee] = useState("Priya Nair");
  const [leaveDate, setLeaveDate] = useState("");
  const [message, setMessage] = useState("");

  const schedule = schedules[selectedEmployee];

  useEffect(() => {
    localStorage.setItem(
      "salonEmployeeSchedules",
      JSON.stringify(schedules)
    );
  }, [schedules]);

  const updateSchedule = (field, value) => {
    setSchedules((previous) => ({
      ...previous,
      [selectedEmployee]: {
        ...previous[selectedEmployee],
        [field]: value,
      },
    }));
    setMessage("");
  };

  const toggleWorkingDay = (dayIndex) => {
    const currentDays = schedule.workingDays;

    const updatedDays = currentDays.includes(dayIndex)
      ? currentDays.filter((day) => day !== dayIndex)
      : [...currentDays, dayIndex].sort((a, b) => a - b);

    updateSchedule("workingDays", updatedDays);
  };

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
    setMessage("Unavailable date added.");
  };

  const removeLeaveDate = (date) => {
    updateSchedule(
      "unavailableDates",
      schedule.unavailableDates.filter((item) => item !== date)
    );
  };

  const saveSchedule = () => {
    if (schedule.start >= schedule.end) {
      setMessage("Shift end time must be later than start time.");
      return;
    }

    if (
      schedule.breakStart >= schedule.breakEnd ||
      schedule.breakStart < schedule.start ||
      schedule.breakEnd > schedule.end
    ) {
      setMessage("Please enter a valid break within the employee shift.");
      return;
    }

    if (schedule.workingDays.length === 0) {
      setMessage("Select at least one working day.");
      return;
    }

    localStorage.setItem(
      "salonEmployeeSchedules",
      JSON.stringify(schedules)
    );

    setMessage("Employee schedule saved successfully.");
  };

  return (
    <div className="employee-schedule-page">
      <div className="employee-schedule-header">
        <div>
          <div className="page-breadcrumb">
            Employees <span>/</span> Schedule Management
          </div>
          <h1>Employee Schedule</h1>
          <p>Manage employee shifts, breaks and unavailable dates.</p>
        </div>
      </div>

      <div className="employee-schedule-layout">
        <section className="employee-schedule-panel employee-selector-panel">
          <div className="schedule-section-heading">
            <UserRound size={19} />
            <h2>Select Employee</h2>
          </div>

          {Object.keys(schedules).map((employee) => (
            <button
              key={employee}
              className={`employee-select-item ${
                selectedEmployee === employee ? "active" : ""
              }`}
              onClick={() => {
                setSelectedEmployee(employee);
                setMessage("");
              }}
            >
              <span className="employee-avatar">
                {employee.charAt(0)}
              </span>
              <span>{employee}</span>
            </button>
          ))}
        </section>

        <div className="employee-schedule-main">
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
                  className={`working-day-button ${
                    schedule.workingDays.includes(index) ? "active" : ""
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
                onChange={(event) => setLeaveDate(event.target.value)}
              />

              <button onClick={addLeaveDate}>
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

          {message && (
            <div className="schedule-message">{message}</div>
          )}

          <div className="schedule-save-row">
            <button className="schedule-save-button" onClick={saveSchedule}>
              <Save size={17} />
              Save Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
