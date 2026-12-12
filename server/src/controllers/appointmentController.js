
import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";

const ALLOWED_STATUSES = [
  "Booked",
  "Checked In",
  "In Service",
  "Completed",
  "Cancelled",
  "No Show",
];

// ==========================================
// DATE HELPERS
// ==========================================

const normalizeDate = (value) => {
  if (!value) return null;

  const dateString = String(value).trim();

  let year;
  let month;
  let day;

  // YYYY-MM-DD
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateString);

  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    // DD-MM-YYYY or DD/MM/YYYY
    match = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(
      dateString
    );

    if (!match) return null;

    day = Number(match[1]);
    month = Number(match[2]);
    year = Number(match[3]);
  }

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1900 ||
    year > 9999 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  // Validate the actual calendar date without timezone conversion.
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  const formattedMonth = String(month).padStart(2, "0");
  const formattedDay = String(day).padStart(2, "0");

  return `${year}-${formattedMonth}-${formattedDay}`;
};

// ==========================================
// TIME HELPERS
// ==========================================

const isValidTime = (time) => {
  return (
    typeof time === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  );
};

const getMinutes = (time) => {
  if (!isValidTime(time)) return NaN;

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

// ==========================================
// VALIDATE APPOINTMENT
// ==========================================

const validateAppointment = (data = {}) => {
  if (typeof data.customer !== "string" || !data.customer.trim()) {
    return "Customer name is required.";
  }

  if (
    typeof data.phone !== "string" ||
    !/^[0-9]{10}$/.test(data.phone.trim())
  ) {
    return "Enter a valid 10-digit mobile number.";
  }

  if (typeof data.service !== "string" || !data.service.trim()) {
    return "Please select a service.";
  }

  if (typeof data.employee !== "string" || !data.employee.trim()) {
    return "Please select an employee.";
  }

  const normalizedDate = normalizeDate(data.date);

  if (!normalizedDate) {
    return "Please enter a valid calendar date.";
  }

  if (!isValidTime(data.time)) {
    return "Please select a valid appointment time.";
  }

  const duration = Number(data.duration);

  if (!Number.isInteger(duration) || duration < 1) {
    return "Invalid service duration.";
  }

  const amount = Number(data.amount);

  if (!Number.isFinite(amount) || amount < 0) {
    return "Invalid appointment amount.";
  }

  if (
    data.bookingType &&
    !["Appointment", "Walk-in"].includes(data.bookingType)
  ) {
    return "Invalid booking type.";
  }

  return null;
};

// ==========================================
// PREPARE APPOINTMENT DATA
// ==========================================

const prepareAppointmentData = (data) => ({
  customer: data.customer.trim(),
  phone: data.phone.trim(),
  service: data.service.trim(),
  employee: data.employee.trim(),
  date: normalizeDate(data.date),
  time: data.time,
  duration: Number(data.duration),
  amount: Number(data.amount),
  bookingType: data.bookingType || "Appointment",
});

// ==========================================
// CHECK EMPLOYEE APPOINTMENT CONFLICT
// ==========================================

const findEmployeeConflict = async ({
  businessId,
  employee,
  date,
  time,
  duration,
  excludeId = null,
}) => {
  const query = {
    business: businessId,
    employee,
    date,
    status: {
      $nin: ["Cancelled", "No Show"],
    },
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existingAppointments = await Appointment.find(query);

  const newStart = getMinutes(time);
  const newEnd = newStart + duration;

  return existingAppointments.find((appointment) => {
    const existingStart = getMinutes(appointment.time);
    const existingEnd =
      existingStart + Number(appointment.duration);

    if (
      !Number.isFinite(existingStart) ||
      !Number.isFinite(existingEnd)
    ) {
      return false;
    }

    return (
      newStart < existingEnd &&
      newEnd > existingStart
    );
  });
};

// ==========================================
// GET ALL APPOINTMENTS
// ==========================================

export const getAppointments = async (req, res) => {
  try {
    if (!req.business?._id) {
      return res.status(400).json({
        success: false,
        message: "Active business not found.",
      });
    }

    const appointments = await Appointment.find({
      business: req.business._id,
    })
      .sort({ date: 1, time: 1 })
      .lean();

    const formattedAppointments = appointments.map(
      (appointment) => ({
        ...appointment,
        id: appointment._id.toString(),
      })
    );

    return res.status(200).json({
      success: true,
      count: formattedAppointments.length,
      appointments: formattedAppointments,
    });
  } catch (error) {
    console.error("Get appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve appointments.",
    });
  }
};

// ==========================================
// CREATE APPOINTMENT
// ==========================================

export const createAppointment = async (req, res) => {
  try {
    if (!req.business?._id) {
      return res.status(400).json({
        success: false,
        message: "Active business not found.",
      });
    }

    console.log("Create appointment payload:", req.body);

    const validationError = validateAppointment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const appointmentData = prepareAppointmentData(req.body);

    const conflict = await findEmployeeConflict({
      businessId: req.business._id,
      employee: appointmentData.employee,
      date: appointmentData.date,
      time: appointmentData.time,
      duration: appointmentData.duration,
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `${appointmentData.employee} already has an appointment with ${conflict.customer} at that time.`,
      });
    }

    const status =
      appointmentData.bookingType === "Walk-in"
        ? "Checked In"
        : "Booked";

    const appointment = await Appointment.create({
      ...appointmentData,
      business: req.business._id,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Appointment created successfully.",
      appointment: {
        ...appointment.toObject(),
        id: appointment._id.toString(),
      },
    });
  } catch (error) {
    console.error("Create appointment error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((item) => item.message)
          .join(" "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create appointment.",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE / RESCHEDULE APPOINTMENT
// ==========================================

export const updateAppointment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const validationError = validateAppointment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    const appointmentData = prepareAppointmentData(req.body);

    const conflict = await findEmployeeConflict({
      businessId: req.business._id,
      employee: appointmentData.employee,
      date: appointmentData.date,
      time: appointmentData.time,
      duration: appointmentData.duration,
      excludeId: appointment._id,
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `${appointmentData.employee} already has an appointment with ${conflict.customer} at that time.`,
      });
    }

    // Preserve existing appointment status.
    Object.assign(appointment, appointmentData);

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment updated successfully.",
      appointment: {
        ...appointment.toObject(),
        id: appointment._id.toString(),
      },
    });
  } catch (error) {
    console.error("Update appointment error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((item) => item.message)
          .join(" "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment.",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE APPOINTMENT STATUS
// ==========================================

export const updateAppointmentStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: req.params.id,
        business: req.business._id,
      },
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully.",
      appointment: {
        ...appointment.toObject(),
        id: appointment._id.toString(),
      },
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment status.",
    });
  }
};

// ==========================================
// DELETE APPOINTMENT
// ==========================================

export const deleteAppointment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Appointment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete appointment.",
    });
  }
};
