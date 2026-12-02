
import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  UserCheck,
  UserX,
  LogIn,
  LogOut,
  Search,
  Plus,
  X,
  ClipboardList,
  CalendarClock,
} from "lucide-react";
import "./EmployeeAttendance.css";

const EMPLOYEES = [
  { id: 1, name: "Priya Nair", role: "Senior Stylist" },
  { id: 2, name: "Arjun Kumar", role: "Hair Stylist" },
  { id: 3, name: "Sneha Rao", role: "Beauty Therapist" },
  { id: 4, name: "Rahul Menon", role: "Receptionist" },
  { id: 5, name: "Anjali Das", role: "Nail Technician" },
];

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
};

const formatTime = (value) => value || "—";

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const INITIAL_ATTENDANCE = [
  {
    employeeId: 1,
    date: today(),
    checkIn: "09:02",
    checkOut: "",
    status: "Present",
  },
  {
    employeeId: 2,
    date: today(),
    checkIn: "09:25",
    checkOut: "",
    status: "Late",
  },
  {
    employeeId: 3,
    date: today(),
    checkIn: "08:58",
    checkOut: "",
    status: "Present",
  },
  {
    employeeId: 4,
    date: today(),
    checkIn: "",
    checkOut: "",
    status: "Not Marked",
  },
  {
    employeeId: 5,
    date: today(),
    checkIn: "",
    checkOut: "",
    status: "Not Marked",
  },
];

const EMPTY_LEAVE = {
  employeeId: "",
  leaveType: "Casual Leave",
  fromDate: today(),
  toDate: today(),
  reason: "",
};

function currentTime() {
  return new Date().toTimeString().slice(0, 5);
}

function getStatusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

export default function EmployeeAttendance() {
  const [selectedDate, setSelectedDate] = useState(today());
  const [attendance, setAttendance] = useState(INITIAL_ATTENDANCE);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("attendance");
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState(EMPTY_LEAVE);
  const [leaveRequests, setLeaveRequests] = useState([
    {
      id: 1,
      employeeId: 5,
      leaveType: "Casual Leave",
      fromDate: today(),
      toDate: today(),
      reason: "Personal work",
      status: "Pending",
    },
  ]);

  const todayRecords = useMemo(() => {
    return EMPLOYEES.map((employee) => {
      const record = attendance.find(
        (item) =>
          item.employeeId === employee.id && item.date === selectedDate
      );

      return {
        ...employee,
        checkIn: record?.checkIn || "",
        checkOut: record?.checkOut || "",
        status: record?.status || "Not Marked",
      };
    });
  }, [attendance, selectedDate]);

  const stats = useMemo(() => {
    const present = todayRecords.filter(
      (item) => item.status === "Present" || item.status === "Late"
    ).length;

    const late = todayRecords.filter((item) => item.status === "Late").length;
    const absent = todayRecords.filter((item) => item.status === "Absent").length;
    const notMarked = todayRecords.filter(
      (item) => item.status === "Not Marked"
    ).length;

    return { present, late, absent, notMarked };
  }, [todayRecords]);

  const filteredRecords = todayRecords.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(search.toLowerCase()) ||
      employee.role.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || employee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const updateAttendance = (employeeId, updates) => {
    setAttendance((previous) => {
      const existing = previous.find(
        (item) => item.employeeId === employeeId && item.date === selectedDate
      );

      if (existing) {
        return previous.map((item) =>
          item.employeeId === employeeId && item.date === selectedDate
            ? { ...item, ...updates }
            : item
        );
      }

      return [
        ...previous,
        {
          employeeId,
          date: selectedDate,
          checkIn: "",
          checkOut: "",
          status: "Not Marked",
          ...updates,
        },
      ];
    });
  };

  const handleCheckIn = (employee) => {
    if (employee.checkIn) return;

    const time = currentTime();
    const status = time > "09:15" ? "Late" : "Present";

    updateAttendance(employee.id, {
      checkIn: time,
      status,
    });
  };

  const handleCheckOut = (employee) => {
    if (!employee.checkIn || employee.checkOut) return;

    updateAttendance(employee.id, {
      checkOut: currentTime(),
    });
  };

  const markAbsent = (employee) => {
    if (
      !window.confirm(`Mark ${employee.name} as absent for ${formatDate(selectedDate)}?`)
    ) {
      return;
    }

    updateAttendance(employee.id, {
      checkIn: "",
      checkOut: "",
      status: "Absent",
    });
  };

  const openLeaveForm = () => {
    setLeaveForm(EMPTY_LEAVE);
    setShowLeaveForm(true);
  };

  const submitLeaveRequest = (event) => {
    event.preventDefault();

    if (!leaveForm.employeeId || !leaveForm.reason.trim()) return;

    if (leaveForm.toDate < leaveForm.fromDate) {
      window.alert("The leave end date cannot be before the start date.");
      return;
    }

    setLeaveRequests((previous) => [
      {
        ...leaveForm,
        id: Date.now(),
        employeeId: Number(leaveForm.employeeId),
        reason: leaveForm.reason.trim(),
        status: "Pending",
      },
      ...previous,
    ]);

    setShowLeaveForm(false);
    setActiveTab("leaves");
  };

  const updateLeaveStatus = (id, status) => {
    setLeaveRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );
  };

  const getEmployeeName = (id) =>
    EMPLOYEES.find((employee) => employee.id === id)?.name || "Unknown";

  return (
    <div className="attendance-page">
      <div className="attendance-heading">
        <div>
          <span className="attendance-eyebrow">TEAM MANAGEMENT</span>
          <h1>Attendance & Leave</h1>
          <p>Track staff attendance, working hours and leave requests.</p>
        </div>

        <button className="attendance-primary-btn" onClick={openLeaveForm}>
          <Plus size={17} />
          Apply Leave
        </button>
      </div>

      <div className="attendance-stats">
        <div className="attendance-stat-card">
          <div className="attendance-stat-icon present">
            <UserCheck size={20} />
          </div>
          <div>
            <span>Present</span>
            <strong>{stats.present}</strong>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon late">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Late Arrivals</span>
            <strong>{stats.late}</strong>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon absent">
            <UserX size={20} />
          </div>
          <div>
            <span>Absent</span>
            <strong>{stats.absent}</strong>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon unmarked">
            <ClipboardList size={20} />
          </div>
          <div>
            <span>Not Marked</span>
            <strong>{stats.notMarked}</strong>
          </div>
        </div>
      </div>

      <div className="attendance-tabs">
        <button
          className={activeTab === "attendance" ? "active" : ""}
          onClick={() => setActiveTab("attendance")}
        >
          <CalendarDays size={16} />
          Daily Attendance
        </button>
        <button
          className={activeTab === "leaves" ? "active" : ""}
          onClick={() => setActiveTab("leaves")}
        >
          <CalendarClock size={16} />
          Leave Requests
          {leaveRequests.filter((item) => item.status === "Pending").length > 0 && (
            <span className="attendance-tab-count">
              {leaveRequests.filter((item) => item.status === "Pending").length}
            </span>
          )}
        </button>
      </div>

      {activeTab === "attendance" && (
        <section className="attendance-panel">
          <div className="attendance-toolbar">
            <div>
              <h2>Daily Attendance</h2>
              <p>Check in, check out or update employee attendance.</p>
            </div>

            <label className="attendance-date-control">
              <CalendarDays size={17} />
              <input
                type="date"
                value={selectedDate}
                max={today()}
                onChange={(event) => setSelectedDate(event.target.value)}
              />
            </label>
          </div>

          <div className="attendance-filters">
            <div className="attendance-search">
              <Search size={17} />
              <input
                placeholder="Search employees..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
              <option value="Not Marked">Not Marked</option>
            </select>
          </div>

          <div className="attendance-table-wrap">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>CHECK IN</th>
                  <th>CHECK OUT</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="attendance-employee">
                        <div className="attendance-avatar">
                          {employee.name
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div>
                          <strong>{employee.name}</strong>
                          <span>{employee.role}</span>
                        </div>
                      </div>
                    </td>

                    <td>{formatTime(employee.checkIn)}</td>
                    <td>{formatTime(employee.checkOut)}</td>
                    <td>
                      <span
                        className={`attendance-status ${getStatusClass(employee.status)}`}
                      >
                        {employee.status}
                      </span>
                    </td>
                    <td>
                      <div className="attendance-actions">
                        <button
                          className="attendance-checkin"
                          disabled={Boolean(employee.checkIn) || employee.status === "Absent"}
                          onClick={() => handleCheckIn(employee)}
                        >
                          <LogIn size={14} />
                          Check In
                        </button>
                        <button
                          className="attendance-checkout"
                          disabled={!employee.checkIn || Boolean(employee.checkOut)}
                          onClick={() => handleCheckOut(employee)}
                        >
                          <LogOut size={14} />
                          Check Out
                        </button>
                        <button
                          className="attendance-absent"
                          disabled={Boolean(employee.checkIn)}
                          onClick={() => markAbsent(employee)}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan="5" className="attendance-empty">
                      No employees match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="attendance-footer">
            Attendance date: <strong>{formatDate(selectedDate)}</strong>
            <span>Check-in after 9:15 AM is marked late in this demo.</span>
          </div>
        </section>
      )}

      {activeTab === "leaves" && (
        <section className="attendance-panel">
          <div className="attendance-toolbar">
            <div>
              <h2>Leave Requests</h2>
              <p>Review and manage employee leave applications.</p>
            </div>
            <button className="attendance-primary-btn" onClick={openLeaveForm}>
              <Plus size={16} />
              New Request
            </button>
          </div>

          <div className="leave-list">
            {leaveRequests.map((request) => (
              <div className="leave-card" key={request.id}>
                <div className="leave-card-main">
                  <div className="attendance-avatar">
                    {getEmployeeName(request.employeeId)
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div>
                    <strong>{getEmployeeName(request.employeeId)}</strong>
                    <span>{request.leaveType}</span>
                    <p>
                      {formatDate(request.fromDate)} – {formatDate(request.toDate)}
                    </p>
                    <small>{request.reason}</small>
                  </div>
                </div>

                <div className="leave-card-actions">
                  <span
                    className={`attendance-status ${getStatusClass(request.status)}`}
                  >
                    {request.status}
                  </span>

                  {request.status === "Pending" && (
                    <>
                      <button
                        className="leave-approve"
                        onClick={() => updateLeaveStatus(request.id, "Approved")}
                      >
                        Approve
                      </button>
                      <button
                        className="leave-reject"
                        onClick={() => updateLeaveStatus(request.id, "Rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}

            {leaveRequests.length === 0 && (
              <div className="attendance-empty">No leave requests yet.</div>
            )}
          </div>
        </section>
      )}

      {showLeaveForm && (
        <div
          className="attendance-modal-overlay"
          onMouseDown={() => setShowLeaveForm(false)}
        >
          <div
            className="attendance-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="attendance-modal-header">
              <div>
                <span>LEAVE MANAGEMENT</span>
                <h2>New Leave Request</h2>
              </div>
              <button onClick={() => setShowLeaveForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitLeaveRequest}>
              <label>
                Employee *
                <select
                  required
                  value={leaveForm.employeeId}
                  onChange={(event) =>
                    setLeaveForm({ ...leaveForm, employeeId: event.target.value })
                  }
                >
                  <option value="">Select employee</option>
                  {EMPLOYEES.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Leave Type
                <select
                  value={leaveForm.leaveType}
                  onChange={(event) =>
                    setLeaveForm({ ...leaveForm, leaveType: event.target.value })
                  }
                >
                  <option>Casual Leave</option>
                  <option>Sick Leave</option>
                  <option>Paid Leave</option>
                  <option>Unpaid Leave</option>
                  <option>Emergency Leave</option>
                </select>
              </label>

              <div className="leave-date-grid">
                <label>
                  From Date *
                  <input
                    type="date"
                    required
                    value={leaveForm.fromDate}
                    onChange={(event) =>
                      setLeaveForm({ ...leaveForm, fromDate: event.target.value })
                    }
                  />
                </label>
                <label>
                  To Date *
                  <input
                    type="date"
                    required
                    min={leaveForm.fromDate}
                    value={leaveForm.toDate}
                    onChange={(event) =>
                      setLeaveForm({ ...leaveForm, toDate: event.target.value })
                    }
                  />
                </label>
              </div>

              <label>
                Reason *
                <textarea
                  required
                  rows="3"
                  placeholder="Enter reason for leave..."
                  value={leaveForm.reason}
                  onChange={(event) =>
                    setLeaveForm({ ...leaveForm, reason: event.target.value })
                  }
                />
              </label>

              <div className="attendance-modal-actions">
                <button
                  type="button"
                  className="attendance-cancel-btn"
                  onClick={() => setShowLeaveForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="attendance-primary-btn">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
