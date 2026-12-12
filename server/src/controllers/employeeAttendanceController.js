
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import EmployeeAttendance from "../models/EmployeeAttendance.js";
import EmployeeSchedule from "../models/EmployeeSchedule.js";

// Default shift start if an employee has no saved schedule
const DEFAULT_SHIFT_START = "09:00";
const GRACE_PERIOD_MINUTES = 15;

// Validate date in YYYY-MM-DD format
const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().split("T")[0] === date
  );
};

// Validate time in HH:mm format
const isValidTime = (time) => {
  if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return false;
  }

  return true;
};

// Convert HH:mm into minutes
const timeToMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// Calculate attendance status using the employee's shift
const calculateAttendanceStatus = (checkIn, shiftStart) => {
  const validShiftStart = isValidTime(shiftStart)
    ? shiftStart
    : DEFAULT_SHIFT_START;

  const checkInMinutes = timeToMinutes(checkIn);
  const shiftStartMinutes = timeToMinutes(validShiftStart);

  const latestAllowedTime = shiftStartMinutes + GRACE_PERIOD_MINUTES;

  return checkInMinutes > latestAllowedTime ? "Late" : "Present";
};

// Get employee's saved shift start time
const getEmployeeShiftStart = async (businessId, employeeId) => {
  const schedule = await EmployeeSchedule.findOne({
    business: businessId,
    employee: employeeId,
  });

  return isValidTime(schedule?.start)
    ? schedule.start
    : DEFAULT_SHIFT_START;
};

// Handle duplicate attendance records
const isDuplicateError = (error) => error?.code === 11000;

// Get attendance for a selected date
export const getAttendance = async (req, res) => {
  try {
    const date =
      req.query.date || new Date().toISOString().split("T")[0];

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date. Use YYYY-MM-DD format",
      });
    }

    const employees = await Employee.find({
      business: req.business._id,
      status: "Active",
    }).sort({ name: 1 });

    const attendanceRecords = await EmployeeAttendance.find({
      business: req.business._id,
      date,
    });

    const attendanceMap = new Map(
      attendanceRecords.map((record) => [
        record.employee.toString(),
        record,
      ])
    );

    const attendance = employees.map((employee) => {
      const record = attendanceMap.get(employee._id.toString());

      return {
        _id: record?._id || null,
        employeeId: employee._id,
        employee: employee.name,
        role: employee.role,
        date,
        checkIn: record?.checkIn || "",
        checkOut: record?.checkOut || "",
        status: record?.status || "Not Marked",
      };
    });

    return res.status(200).json({
      success: true,
      date,
      attendance,
    });
  } catch (error) {
    console.error("Get attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance",
    });
  }
};

// Check in an employee
export const checkInEmployee = async (req, res) => {
  try {
    const { employeeId, date, checkIn } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !isValidDate(date) ||
      !isValidTime(checkIn)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid employee, date and check-in time are required",
      });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      business: req.business._id,
      status: "Active",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    // Prevent overwriting an existing attendance record
    const existingAttendance = await EmployeeAttendance.findOne({
      business: req.business._id,
      employee: employeeId,
      date,
    });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,
        message:
          existingAttendance.status === "Absent"
            ? "Employee is already marked absent"
            : "Attendance has already been marked for this employee",
      });
    }

    // Get the employee's scheduled shift start
    const shiftStart = await getEmployeeShiftStart(
      req.business._id,
      employeeId
    );

    // Calculate Present or Late dynamically
    const status = calculateAttendanceStatus(checkIn, shiftStart);

    const attendance = await EmployeeAttendance.create({
      business: req.business._id,
      employee: employeeId,
      date,
      checkIn,
      checkOut: "",
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Employee checked in successfully",
      attendance,
    });
  } catch (error) {
    if (isDuplicateError(error)) {
      return res.status(409).json({
        success: false,
        message: "Attendance has already been marked for this employee",
      });
    }

    console.error("Check-in error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check in employee",
    });
  }
};

// Check out an employee
export const checkOutEmployee = async (req, res) => {
  try {
    const { employeeId, date, checkOut } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !isValidDate(date) ||
      !isValidTime(checkOut)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid employee, date and check-out time are required",
      });
    }

    // Confirm employee belongs to this business
    const employee = await Employee.findOne({
      _id: employeeId,
      business: req.business._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const attendance = await EmployeeAttendance.findOne({
      business: req.business._id,
      employee: employeeId,
      date,
    });

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: "Employee must check in before checking out",
      });
    }

    if (attendance.status === "Absent") {
      return res.status(400).json({
        success: false,
        message: "Absent attendance cannot be checked out",
      });
    }

    if (attendance.checkOut) {
      return res.status(409).json({
        success: false,
        message: "Employee has already checked out",
      });
    }

    // Check-out must be later than check-in
    if (
      timeToMinutes(checkOut) <= timeToMinutes(attendance.checkIn)
    ) {
      return res.status(400).json({
        success: false,
        message: "Check-out time must be later than check-in time",
      });
    }

    attendance.checkOut = checkOut;
    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Employee checked out successfully",
      attendance,
    });
  } catch (error) {
    console.error("Check-out error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check out employee",
    });
  }
};

// Mark an employee absent
export const markEmployeeAbsent = async (req, res) => {
  try {
    const { employeeId, date } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !isValidDate(date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid employee and date are required",
      });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      business: req.business._id,
      status: "Active",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    // Prevent overwriting existing attendance
    const existingAttendance = await EmployeeAttendance.findOne({
      business: req.business._id,
      employee: employeeId,
      date,
    });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,
        message: "Attendance has already been marked for this employee",
      });
    }

    const attendance = await EmployeeAttendance.create({
      business: req.business._id,
      employee: employeeId,
      date,
      checkIn: "",
      checkOut: "",
      status: "Absent",
    });

    return res.status(201).json({
      success: true,
      message: "Employee marked absent",
      attendance,
    });
  } catch (error) {
    if (isDuplicateError(error)) {
      return res.status(409).json({
        success: false,
        message: "Attendance has already been marked for this employee",
      });
    }

    console.error("Mark absent error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark employee absent",
    });
  }
};
