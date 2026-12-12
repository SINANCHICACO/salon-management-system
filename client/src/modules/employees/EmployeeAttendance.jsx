
import { useEffect, useMemo, useState } from "react";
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

import {
  getAttendance,
  checkInEmployee,
  checkOutEmployee,
  markEmployeeAbsent,
} from "../../services/employeeAttendanceService";

import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequestStatus,
} from "../../services/leaveRequestService";

import "./EmployeeAttendance.css";

// Get today's date in local timezone
const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const EMPTY_LEAVE = {
  employeeId: "",
  leaveType: "Casual Leave",
  fromDate: today(),
  toDate: today(),
  reason: "",
};

const formatTime = (value) => value || "—";

const formatDate = (value) => {
  if (!value) return "—";

  const dateString =
    typeof value === "string" ? value.slice(0, 10) : "";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function currentTime() {
  return new Date().toTimeString().slice(0, 5);
}

function getStatusClass(status) {
  return (status || "").toLowerCase().replaceAll(" ", "-");
}

export default function EmployeeAttendance() {
  const [selectedDate, setSelectedDate] = useState(today());

  const [attendance, setAttendance] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("attendance");

  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState(EMPTY_LEAVE);

  const [loadingAttendance, setLoadingAttendance] = useState(true);
  const [loadingLeaves, setLoadingLeaves] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  // Fetch attendance for selected date
  const loadAttendance = async () => {
    try {
      setLoadingAttendance(true);
      setPageError("");

      const response = await getAttendance(selectedDate);
      setAttendance(response.attendance || []);
    } catch (error) {
      console.error("Attendance loading error:", error);

      setPageError(
        error.response?.data?.message ||
          "Unable to load attendance. Please try again."
      );

      setAttendance([]);
    } finally {
      setLoadingAttendance(false);
    }
  };

  // Fetch leave requests
  const loadLeaveRequests = async () => {
    try {
      setLoadingLeaves(true);

      const response = await getLeaveRequests();
      setLeaveRequests(response.requests || []);
    } catch (error) {
      console.error("Leave requests loading error:", error);

      setPageError(
        error.response?.data?.message ||
          "Unable to load leave requests."
      );

      setLeaveRequests([]);
    } finally {
      setLoadingLeaves(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, [selectedDate]);

  useEffect(() => {
    loadLeaveRequests();
  }, []);

  // Attendance statistics
  const stats = useMemo(() => {
    const present = attendance.filter(
      (item) =>
        item.status === "Present" || item.status === "Late"
    ).length;

    const late = attendance.filter(
      (item) => item.status === "Late"
    ).length;

    const absent = attendance.filter(
      (item) => item.status === "Absent"
    ).length;

    const notMarked = attendance.filter(
      (item) => item.status === "Not Marked"
    ).length;

    return { present, late, absent, notMarked };
  }, [attendance]);

  // Search and status filtering
  const filteredRecords = useMemo(() => {
    return attendance.filter((employee) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        employee.employee?.toLowerCase().includes(searchValue) ||
        employee.role?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        employee.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [attendance, search, statusFilter]);

  // Check in employee
  const handleCheckIn = async (employee) => {
    if (employee.checkIn || employee.status === "Absent") return;

    try {
      setSaving(true);

      await checkInEmployee({
        employeeId: employee.employeeId,
        date: selectedDate,
        checkIn: currentTime(),
      });

      await loadAttendance();
    } catch (error) {
      console.error("Check-in error:", error);

      window.alert(
        error.response?.data?.message ||
          "Unable to check in employee."
      );
    } finally {
      setSaving(false);
    }
  };

  // Check out employee
  const handleCheckOut = async (employee) => {
    if (!employee.checkIn || employee.checkOut) return;

    try {
      setSaving(true);

      await checkOutEmployee({
        employeeId: employee.employeeId,
        date: selectedDate,
        checkOut: currentTime(),
      });

      await loadAttendance();
    } catch (error) {
      console.error("Check-out error:", error);

      window.alert(
        error.response?.data?.message ||
          "Unable to check out employee."
      );
    } finally {
      setSaving(false);
    }
  };

  // Mark employee absent
  const markAbsent = async (employee) => {
    const confirmed = window.confirm(
      `Mark ${employee.employee} as absent for ${formatDate(
        selectedDate
      )}?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await markEmployeeAbsent({
        employeeId: employee.employeeId,
        date: selectedDate,
      });

      await loadAttendance();
    } catch (error) {
      console.error("Mark absent error:", error);

      window.alert(
        error.response?.data?.message ||
          "Unable to mark employee absent."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open leave request form
  const openLeaveForm = () => {
    setLeaveForm({
      ...EMPTY_LEAVE,
      fromDate: today(),
      toDate: today(),
    });

    setShowLeaveForm(true);
  };

  // Submit leave request
  const submitLeaveRequest = async (event) => {
    event.preventDefault();

    if (!leaveForm.employeeId || !leaveForm.reason.trim()) {
      window.alert("Please complete all required fields.");
      return;
    }

    if (leaveForm.toDate < leaveForm.fromDate) {
      window.alert(
        "The leave end date cannot be before the start date."
      );
      return;
    }

    try {
      setSaving(true);

      await createLeaveRequest({
        employeeId: leaveForm.employeeId,
        leaveType: leaveForm.leaveType,
        fromDate: leaveForm.fromDate,
        toDate: leaveForm.toDate,
        reason: leaveForm.reason.trim(),
      });

      await loadLeaveRequests();

      setShowLeaveForm(false);
      setLeaveForm({
        ...EMPTY_LEAVE,
        fromDate: today(),
        toDate: today(),
      });
      setActiveTab("leaves");
    } catch (error) {
      console.error("Create leave request error:", error);

      window.alert(
        error.response?.data?.message ||
          "Unable to submit leave request."
      );
    } finally {
      setSaving(false);
    }
  };

  // Approve or reject leave request
  const updateLeaveStatus = async (id, status) => {
    try {
      setSaving(true);

      await updateLeaveRequestStatus(id, status);
      await loadLeaveRequests();
    } catch (error) {
      console.error("Update leave status error:", error);

      window.alert(
        error.response?.data?.message ||
          "Unable to update leave request."
      );
    } finally {
      setSaving(false);
    }
  };

  const pendingLeaveCount = leaveRequests.filter(
    (item) => item.status === "Pending"
  ).length;

  return (
    <div className="attendance-page">
      {/* PAGE HEADER — MATCHES EMPLOYEE SCHEDULE */}
      <div className="attendance-heading">
        <div>
          <div className="page-breadcrumb">
            Employees <span>/</span> Attendance & Leave
          </div>

          

          <h1>Attendance & Leave</h1>

          <p>
            Track staff attendance, working hours and leave requests.
          </p>
        </div>

        <button
          className="attendance-primary-btn"
          onClick={openLeaveForm}
        >
          <Plus size={17} />
          Apply Leave
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {pageError && (
        <div className="attendance-error">
          {pageError}

          <button
            type="button"
            onClick={() => {
              loadAttendance();
              loadLeaveRequests();
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* ATTENDANCE STATISTICS */}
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

      {/* TABS */}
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

          {pendingLeaveCount > 0 && (
            <span className="attendance-tab-count">
              {pendingLeaveCount}
            </span>
          )}
        </button>
      </div>

      {/* DAILY ATTENDANCE */}
      {activeTab === "attendance" && (
        <section className="attendance-panel">
          <div className="attendance-toolbar">
            <div>
              <h2>Daily Attendance</h2>
              <p>
                Check in, check out or update employee attendance.
              </p>
            </div>

            <label className="attendance-date-control">
              <CalendarDays size={17} />

              <input
                type="date"
                value={selectedDate}
                max={today()}
                onChange={(event) =>
                  setSelectedDate(event.target.value)
                }
              />
            </label>
          </div>

          {/* FILTERS */}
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
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
              <option value="Not Marked">Not Marked</option>
            </select>
          </div>

          {/* ATTENDANCE TABLE */}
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
                {loadingAttendance ? (
                  <tr>
                    <td colSpan="5" className="attendance-empty">
                      Loading attendance...
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredRecords.map((employee) => (
                      <tr key={employee.employeeId}>
                        <td>
                          <div className="attendance-employee">
                            <div className="attendance-avatar">
                              {employee.employee
                                ?.split(" ")
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join("")}
                            </div>

                            <div>
                              <strong>{employee.employee}</strong>
                              <span>{employee.role}</span>
                            </div>
                          </div>
                        </td>

                        <td>{formatTime(employee.checkIn)}</td>
                        <td>{formatTime(employee.checkOut)}</td>

                        <td>
                          <span
                            className={`attendance-status ${getStatusClass(
                              employee.status
                            )}`}
                          >
                            {employee.status}
                          </span>
                        </td>

                        <td>
                          <div className="attendance-actions">
                            <button
                              className="attendance-checkin"
                              disabled={
                                saving ||
                                Boolean(employee.checkIn) ||
                                employee.status === "Absent"
                              }
                              onClick={() => handleCheckIn(employee)}
                            >
                              <LogIn size={14} />
                              Check In
                            </button>

                            <button
                              className="attendance-checkout"
                              disabled={
                                saving ||
                                !employee.checkIn ||
                                Boolean(employee.checkOut)
                              }
                              onClick={() => handleCheckOut(employee)}
                            >
                              <LogOut size={14} />
                              Check Out
                            </button>

                            <button
                              className="attendance-absent"
                              disabled={
                                saving ||
                                Boolean(employee.checkIn) ||
                                employee.status === "Absent"
                              }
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
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="attendance-footer">
            <div>
              Attendance date:{" "}
              <strong>{formatDate(selectedDate)}</strong>
            </div>

            <span>
              Late status is calculated using each employee's saved shift.
            </span>
          </div>
        </section>
      )}

      {/* LEAVE REQUESTS */}
      {activeTab === "leaves" && (
        <section className="attendance-panel">
          <div className="attendance-toolbar">
            <div>
              <h2>Leave Requests</h2>
              <p>
                Review and manage employee leave applications.
              </p>
            </div>

            <button
              className="attendance-primary-btn"
              onClick={openLeaveForm}
            >
              <Plus size={16} />
              New Request
            </button>
          </div>

          <div className="leave-list">
            {loadingLeaves ? (
              <div className="attendance-empty">
                Loading leave requests...
              </div>
            ) : (
              <>
                {leaveRequests.map((request) => (
                  <div className="leave-card" key={request._id}>
                    <div className="leave-card-main">
                      <div className="attendance-avatar">
                        {(request.employee || "Unknown")
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")}
                      </div>

                      <div>
                        <strong>
                          {request.employee || "Unknown Employee"}
                        </strong>

                        <span>{request.leaveType}</span>

                        <p>
                          {formatDate(request.fromDate)} –{" "}
                          {formatDate(request.toDate)}
                        </p>

                        <small>{request.reason}</small>
                      </div>
                    </div>

                    <div className="leave-card-actions">
                      <span
                        className={`attendance-status ${getStatusClass(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>

                      {request.status === "Pending" && (
                        <>
                          <button
                            className="leave-approve"
                            disabled={saving}
                            onClick={() =>
                              updateLeaveStatus(
                                request._id,
                                "Approved"
                              )
                            }
                          >
                            Approve
                          </button>

                          <button
                            className="leave-reject"
                            disabled={saving}
                            onClick={() =>
                              updateLeaveStatus(
                                request._id,
                                "Rejected"
                              )
                            }
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                {leaveRequests.length === 0 && (
                  <div className="attendance-empty">
                    No leave requests yet.
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {/* NEW LEAVE REQUEST MODAL */}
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

              <button
                type="button"
                onClick={() => setShowLeaveForm(false)}
              >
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
                    setLeaveForm({
                      ...leaveForm,
                      employeeId: event.target.value,
                    })
                  }
                >
                  <option value="">Select employee</option>

                  {attendance.map((employee) => (
                    <option
                      key={employee.employeeId}
                      value={employee.employeeId}
                    >
                      {employee.employee}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Leave Type

                <select
                  value={leaveForm.leaveType}
                  onChange={(event) =>
                    setLeaveForm({
                      ...leaveForm,
                      leaveType: event.target.value,
                    })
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
                      setLeaveForm({
                        ...leaveForm,
                        fromDate: event.target.value,
                        toDate:
                          leaveForm.toDate < event.target.value
                            ? event.target.value
                            : leaveForm.toDate,
                      })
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
                      setLeaveForm({
                        ...leaveForm,
                        toDate: event.target.value,
                      })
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
                    setLeaveForm({
                      ...leaveForm,
                      reason: event.target.value,
                    })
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

                <button
                  type="submit"
                  className="attendance-primary-btn"
                  disabled={saving || attendance.length === 0}
                >
                  {saving ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
