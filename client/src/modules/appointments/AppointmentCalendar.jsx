
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
} from "lucide-react";

import "./AppointmentCalendar.css";

const HOURS = Array.from({ length: 13 }, (_, index) => index + 8);

function dateToString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(value) {
  return new Date(`${value}T00:00:00`);
}

function formatTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getWeekDates(dateString) {
  const date = parseDate(dateString);
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());

  return Array.from({ length: 7 }, (_, index) => {
    const current = new Date(start);
    current.setDate(start.getDate() + index);
    return current;
  });
}

function getMonthDates(dateString) {
  const selected = parseDate(dateString);
  const first = new Date(
    selected.getFullYear(),
    selected.getMonth(),
    1
  );

  const start = new Date(first);
  start.setDate(1 - first.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const current = new Date(start);
    current.setDate(start.getDate() + index);
    return current;
  });
}

function AppointmentCard({ appointment, onClick, compact = false }) {
  return (
    <button
      type="button"
      className={`calendar-appointment calendar-status-${appointment.status
        .toLowerCase()
        .replaceAll(" ", "-")} ${compact ? "compact" : ""}`}
      onClick={() => onClick(appointment)}
      title={`${appointment.customer} · ${appointment.service}`}
    >
      <strong>{formatTime(appointment.time)}</strong>
      <span>{appointment.customer}</span>
      {!compact && <small>{appointment.service}</small>}
    </button>
  );
}

export default function AppointmentCalendar({
  appointments,
  view,
  selectedDate,
  onDateChange,
  onAppointmentClick,
}) {
  const selected = parseDate(selectedDate);

  const changeDate = (direction) => {
    const next = new Date(selected);

    if (view === "Day") {
      next.setDate(next.getDate() + direction);
    } else if (view === "Week") {
      next.setDate(next.getDate() + direction * 7);
    } else {
      next.setMonth(next.getMonth() + direction);
    }

    onDateChange(dateToString(next));
  };

  const goToToday = () => {
    onDateChange(dateToString(new Date()));
  };

  const heading =
    view === "Month"
      ? selected.toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        })
      : view === "Week"
      ? (() => {
          const dates = getWeekDates(selectedDate);
          const first = dates[0];
          const last = dates[6];

          return `${first.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })} – ${last.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}`;
        })()
      : selected.toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        });

  const getAppointmentsForDate = (date) => {
    const key = dateToString(date);

    return appointments
      .filter((item) => item.date === key)
      .sort((a, b) => a.time.localeCompare(b.time));
  };

  return (
    <section className="visual-calendar">
      <div className="visual-calendar-header">
        <div className="visual-calendar-title">
          <div className="visual-calendar-icon">
            <CalendarDays size={19} />
          </div>

          <div>
            <h3>{heading}</h3>
            <p>Salon appointment calendar</p>
          </div>
        </div>

        <div className="calendar-navigation">
          <button type="button" onClick={() => changeDate(-1)}>
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            className="calendar-today-button"
            onClick={goToToday}
          >
            Today
          </button>

          <button type="button" onClick={() => changeDate(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* DAY VIEW */}
      {view === "Day" && (
        <div className="day-calendar">
          {HOURS.map((hour) => {
            const hourAppointments = getAppointmentsForDate(
              selected
            ).filter(
              (item) => Number(item.time.split(":")[0]) === hour
            );

            const label = new Date();
            label.setHours(hour, 0, 0, 0);

            return (
              <div className="day-calendar-row" key={hour}>
                <div className="day-calendar-time">
                  {label.toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    hour12: true,
                  })}
                </div>

                <div className="day-calendar-events">
                  {hourAppointments.length > 0 ? (
                    hourAppointments.map((appointment) => (
                      <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        onClick={onAppointmentClick}
                      />
                    ))
                  ) : (
                    <span className="calendar-empty-slot">
                      No appointment
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* WEEK VIEW */}
      {view === "Week" && (
        <div className="week-calendar-wrapper">
          <div className="week-calendar">
            {getWeekDates(selectedDate).map((date) => {
              const key = dateToString(date);
              const dailyAppointments =
                getAppointmentsForDate(date);

              const isSelected = key === selectedDate;

              return (
                <div className="week-calendar-column" key={key}>
                  <button
                    type="button"
                    className={`week-calendar-day ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() => onDateChange(key)}
                  >
                    <span>
                      {date.toLocaleDateString("en-IN", {
                        weekday: "short",
                      })}
                    </span>
                    <strong>{date.getDate()}</strong>
                  </button>

                  <div className="week-calendar-events">
                    {dailyAppointments.length > 0 ? (
                      dailyAppointments.map((appointment) => (
                        <AppointmentCard
                          key={appointment.id}
                          appointment={appointment}
                          onClick={onAppointmentClick}
                          compact
                        />
                      ))
                    ) : (
                      <span className="week-empty">
                        No bookings
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTH VIEW */}
      {view === "Month" && (
        <div className="month-calendar">
          <div className="month-calendar-weekdays">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <div key={day}>{day}</div>
              )
            )}
          </div>

          <div className="month-calendar-grid">
            {getMonthDates(selectedDate).map((date) => {
              const key = dateToString(date);
              const dailyAppointments =
                getAppointmentsForDate(date);

              const isCurrentMonth =
                date.getMonth() === selected.getMonth();

              const isSelected = key === selectedDate;

              return (
                <button
                  type="button"
                  key={key}
                  className={`month-calendar-cell ${
                    !isCurrentMonth ? "outside-month" : ""
                  } ${isSelected ? "selected" : ""}`}
                  onClick={() => onDateChange(key)}
                >
                  <span className="month-date-number">
                    {date.getDate()}
                  </span>

                  <span className="month-booking-count">
                    {dailyAppointments.length > 0
                      ? `${dailyAppointments.length} booking${
                          dailyAppointments.length > 1 ? "s" : ""
                        }`
                      : ""}
                  </span>

                  <span className="month-booking-dots">
                    {dailyAppointments.slice(0, 3).map((item) => (
                      <span
                        key={item.id}
                        className={`month-dot calendar-status-${item.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="visual-calendar-footer">
        <span>
          <Clock size={14} />
          {appointments.filter(
            (item) => item.date === selectedDate
          ).length}{" "}
          appointments on selected date
        </span>
        <span>Salon schedule</span>
      </div>
    </section>
  );
}
