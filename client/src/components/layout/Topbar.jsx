
import { useEffect, useState } from "react";

import {
  Menu,
  Search,
  Bell,
  LogOut,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";

import NotificationPanel from "./NotificationPanel";

import "./Topbar.css";

export default function Topbar({ onMenuClick }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const { unreadCount } = useNotifications();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const [notificationOpen, setNotificationOpen] = useState(false);

  // ==========================================
  // LIVE CLOCK
  // ==========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  // ==========================================
  // DATE AND TIME FORMATTING
  // ==========================================

  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatTime = (date) =>
    date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  // ==========================================
  // CALENDAR DATA
  // ==========================================

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  // ==========================================
  // CHANGE CALENDAR MONTH
  // ==========================================

  const changeMonth = (direction) => {
    setCalendarMonth(
      new Date(year, month + direction, 1)
    );
  };

  // ==========================================
  // CHECK SAME DATE
  // ==========================================

  const isSameDay = (date1, date2) =>
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear();

  // ==========================================
  // SELECT DATE
  // ==========================================

  const handleDateSelect = (day) => {
    if (!day) return;

    setSelectedDate(new Date(year, month, day));
    setCalendarOpen(false);
  };

  // ==========================================
  // TOGGLE NOTIFICATIONS
  // ==========================================

  const toggleNotifications = () => {
    setNotificationOpen((previous) => !previous);
    setCalendarOpen(false);
  };

  return (
    <header className="topbar">

      {/* LEFT SECTION */}

      <div className="topbar-left">

        <button
          className="topbar-menu-btn"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          type="button"
        >
          <Menu size={23} />
        </button>

        {/* SEARCH */}

        <div className="topbar-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search..."
          />

          <span className="search-shortcut">
            Ctrl K
          </span>
        </div>

      </div>

      {/* RIGHT SECTION */}

      <div className="topbar-right">

        {/* NOTIFICATIONS */}

        <div className="notification-wrapper">

          <button
            className="topbar-notification-btn"
            type="button"
            onClick={toggleNotifications}
            aria-label={`Notifications${
              unreadCount > 0
                ? `, ${unreadCount} unread`
                : ""
            }`}
            aria-expanded={notificationOpen}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <NotificationPanel
              onClose={() => setNotificationOpen(false)}
            />
          )}

        </div>

        {/* DATE AND TIME */}

        <div className="topbar-date-wrapper">

          <button
            className={`topbar-date-card ${
              calendarOpen ? "active" : ""
            }`}
            onClick={() => {
              setCalendarOpen((previous) => !previous);
              setNotificationOpen(false);
            }}
            type="button"
            aria-expanded={calendarOpen}
          >

            <div className="date-card-icon">
              <CalendarDays size={19} />
            </div>

            <div className="date-card-details">

              <strong>
                {formatDate(selectedDate)}
              </strong>

              <span>
                <Clock size={12} />
                {formatTime(currentTime)}
              </span>

            </div>

          </button>

          {calendarOpen && (
            <>

              <div
                className="calendar-backdrop"
                onClick={() => setCalendarOpen(false)}
              />

              <div className="topbar-calendar">

                {/* CALENDAR HEADER */}

                <div className="calendar-header">

                  <div>
                    <strong>
                      {calendarMonth.toLocaleDateString(
                        "en-IN",
                        {
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </strong>

                    <span>Select a date</span>
                  </div>

                  <button
                    className="calendar-close"
                    onClick={() => setCalendarOpen(false)}
                    type="button"
                    aria-label="Close calendar"
                  >
                    <X size={17} />
                  </button>

                </div>

                {/* MONTH NAVIGATION */}

                <div className="calendar-navigation">

                  <button
                    onClick={() => changeMonth(-1)}
                    type="button"
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() => {
                      setCalendarMonth(new Date());
                    }}
                    type="button"
                  >
                    Today
                  </button>

                  <button
                    onClick={() => changeMonth(1)}
                    type="button"
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>

                </div>

                {/* CALENDAR GRID */}

                <div className="calendar-grid">

                  {[
                    "Sun",
                    "Mon",
                    "Tue",
                    "Wed",
                    "Thu",
                    "Fri",
                    "Sat",
                  ].map((day) => (
                    <span
                      className="calendar-weekday"
                      key={day}
                    >
                      {day}
                    </span>
                  ))}

                  {calendarDays.map((day, index) => {

                    if (!day) {
                      return (
                        <span
                          className="calendar-empty"
                          key={`empty-${index}`}
                        />
                      );
                    }

                    const date = new Date(
                      year,
                      month,
                      day
                    );

                    const today = isSameDay(
                      date,
                      new Date()
                    );

                    const selected = isSameDay(
                      date,
                      selectedDate
                    );

                    return (
                      <button
                        key={day}
                        type="button"
                        className={`calendar-day ${
                          today ? "today" : ""
                        } ${
                          selected ? "selected" : ""
                        }`}
                        onClick={() =>
                          handleDateSelect(day)
                        }
                      >
                        {day}
                      </button>
                    );
                  })}

                </div>

                {/* CALENDAR FOOTER */}

                <div className="calendar-footer">

                  <span>Selected date</span>

                  <strong>
                    {formatDate(selectedDate)}
                  </strong>

                </div>

              </div>

            </>
          )}

        </div>

        {/* LOGOUT */}

        <button
          className="topbar-logout-btn"
          onClick={handleLogout}
          type="button"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>

      </div>

    </header>
  );
}
