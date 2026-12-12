
import mongoose from "mongoose";
import Employee from "../models/Employee.js";
import EmployeeSchedule from "../models/EmployeeSchedule.js";

// Default schedule for employees without a saved schedule
const DEFAULT_SCHEDULE = {
  workingDays: [1, 2, 3, 4, 5, 6],
  start: "09:00",
  end: "18:00",
  breakStart: "13:00",
  breakEnd: "14:00",
  unavailableDates: [],
};

// Validate HH:mm time format
const isValidTime = (time) =>
  typeof time === "string" &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

// Validate schedule data
const validateSchedule = (data) => {
  const {
    workingDays,
    start,
    end,
    breakStart,
    breakEnd,
    unavailableDates,
  } = data;

  if (!Array.isArray(workingDays)) {
    return "Working days must be an array.";
  }

  if (
    workingDays.some(
      (day) =>
        !Number.isInteger(day) ||
        day < 0 ||
        day > 6
    )
  ) {
    return "Invalid working days.";
  }

  if (!isValidTime(start) || !isValidTime(end)) {
    return "Please enter valid shift timings.";
  }

  if (start >= end) {
    return "Shift end time must be later than start time.";
  }

  if (
    !isValidTime(breakStart) ||
    !isValidTime(breakEnd)
  ) {
    return "Please enter valid break timings.";
  }

  if (
    breakStart >= breakEnd ||
    breakStart < start ||
    breakEnd > end
  ) {
    return "Please enter a valid break within the employee shift.";
  }

  if (workingDays.length === 0) {
    return "Select at least one working day.";
  }

  if (!Array.isArray(unavailableDates)) {
    return "Unavailable dates must be an array.";
  }

  const validDates = unavailableDates.every((date) => {
    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return false;
    }

    const parsed = new Date(`${date}T00:00:00.000Z`);

    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === date
    );
  });

  if (!validDates) {
    return "Please provide valid unavailable dates.";
  }

  return null;
};

// Get employees and their schedules
export const getEmployeeSchedules = async (req, res) => {
  try {
    const businessId = req.business._id;

    const employees = await Employee.find({
      business: businessId,
      status: "Active",
    }).sort({ name: 1 });

    const schedules = await EmployeeSchedule.find({
      business: businessId,
    });

    const scheduleMap = new Map(
      schedules.map((schedule) => [
        schedule.employee.toString(),
        schedule,
      ])
    );

    const result = employees.map((employee) => {
      const savedSchedule = scheduleMap.get(
        employee._id.toString()
      );

      return {
        employee: {
          id: employee._id,
          name: employee.name,
          role: employee.role,
          department: employee.department,
          status: employee.status,
        },

        schedule: savedSchedule
          ? {
              workingDays: savedSchedule.workingDays,
              start: savedSchedule.start,
              end: savedSchedule.end,
              breakStart: savedSchedule.breakStart,
              breakEnd: savedSchedule.breakEnd,
              unavailableDates: savedSchedule.unavailableDates,
            }
          : DEFAULT_SCHEDULE,
      };
    });

    return res.status(200).json({
      success: true,
      count: result.length,
      schedules: result,
    });
  } catch (error) {
    console.error("Get employee schedules error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee schedules.",
    });
  }
};

// Create or update an employee schedule
export const saveEmployeeSchedule = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    // Verify that the employee belongs to this salon
    const employee = await Employee.findOne({
      _id: employeeId,
      business: req.business._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found in this salon.",
      });
    }

    const scheduleData = {
      workingDays: req.body.workingDays,
      start: req.body.start,
      end: req.body.end,
      breakStart: req.body.breakStart,
      breakEnd: req.body.breakEnd,
      unavailableDates: req.body.unavailableDates,
    };

    const validationError = validateSchedule(scheduleData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const schedule = await EmployeeSchedule.findOneAndUpdate(
      {
        business: req.business._id,
        employee: employeeId,
      },
      {
        $set: scheduleData,
        $setOnInsert: {
          business: req.business._id,
          employee: employeeId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Employee schedule saved successfully.",
      schedule: {
        employee: {
          id: employee._id,
          name: employee.name,
        },
        workingDays: schedule.workingDays,
        start: schedule.start,
        end: schedule.end,
        breakStart: schedule.breakStart,
        breakEnd: schedule.breakEnd,
        unavailableDates: schedule.unavailableDates,
      },
    });
  } catch (error) {
    console.error("Save employee schedule error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save employee schedule.",
    });
  }
};
