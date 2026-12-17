
import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";

// =====================================
// DATE VALIDATION
// =====================================
const normalizeDate = (value) => {
  if (!value) return null;

  const dateString = String(value).trim();

  let year;
  let month;
  let day;

  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(
    dateString
  );

  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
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
    !Number.isInteger(day)
  ) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;
};

// =====================================
// TIME HELPERS
// =====================================
const isValidTime = (time) =>
  typeof time === "string" &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

const getMinutes = (time) => {
  if (!isValidTime(time)) return NaN;

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

// =====================================
// GET LOGGED-IN EMPLOYEE APPOINTMENTS
// GET /api/employee-appointments
// =====================================
export const getMyAppointments = async (req, res) => {
  try {
    const employee = req.employee;
    const businessId = req.business?._id;

    if (!employee?._id || !businessId) {
      return res.status(400).json({
        success: false,
        message: "Employee or business information not found.",
      });
    }

    const { date, status } = req.query;

    const query = {
      business: businessId,
      $or: [
        {
          employeeId: employee._id,
        },
        {
          employee: employee.name,
          employeeId: null,
        },
      ],
    };

    if (date) {
      const normalizedDate = normalizeDate(date);

      if (!normalizedDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment date.",
        });
      }

      query.date = normalizedDate;
    }

    const allowedStatuses = [
      "Booked",
      "Checked In",
      "In Service",
      "Completed",
      "Cancelled",
      "No Show",
    ];

    if (status && allowedStatuses.includes(status)) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .sort({ date: 1, time: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments: appointments.map((appointment) => ({
        ...appointment,
        id: appointment._id.toString(),
      })),
    });
  } catch (error) {
    console.error("Get employee appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your appointments.",
    });
  }
};

// =====================================
// GET ACTIVE SERVICES FOR EMPLOYEE
// GET /api/employee-appointments/services
// =====================================
export const getMyServices = async (req, res) => {
  try {
    const businessId = req.business?._id;

    if (!businessId) {
      return res.status(400).json({
        success: false,
        message: "Business information not found.",
      });
    }

    const services = await Service.find({
      business: businessId,
      status: "Active",
    })
      .select("_id name category duration price description status")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: services.length,
      services: services.map((service) => ({
        ...service,
        id: service._id.toString(),
      })),
    });
  } catch (error) {
    console.error("Get employee services error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve services.",
    });
  }
};

// =====================================
// CREATE EMPLOYEE WALK-IN
// POST /api/employee-appointments/walk-in
// =====================================
export const createMyWalkIn = async (req, res) => {
  try {
    const employee = req.employee;
    const businessId = req.business?._id;

    if (!employee?._id || !businessId) {
      return res.status(400).json({
        success: false,
        message: "Employee or business information not found.",
      });
    }

    const {
      customer,
      phone,
      service,
      serviceId,
      date,
      time,
    } = req.body;

    // Validate customer details
    if (
      typeof customer !== "string" ||
      !customer.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    if (
      typeof phone !== "string" ||
      !/^[0-9]{10}$/.test(phone.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number.",
      });
    }

    // Validate date and time
    const normalizedDate = normalizeDate(date);

    if (!normalizedDate) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid date.",
      });
    }

    if (!isValidTime(time)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid time.",
      });
    }

    // Find service only inside employee's assigned business
    const serviceQuery = {
      business: businessId,
      status: "Active",
    };

    if (serviceId) {
      serviceQuery._id = serviceId;
    } else if (typeof service === "string" && service.trim()) {
      serviceQuery.name = service.trim();
    } else {
      return res.status(400).json({
        success: false,
        message: "Please select a service.",
      });
    }

    const selectedService = await Service.findOne(serviceQuery);

    if (!selectedService) {
      return res.status(404).json({
        success: false,
        message: "Selected service is not available.",
      });
    }

    const duration = Number(selectedService.duration);
    const amount = Number(selectedService.price);

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "The selected service has invalid pricing or duration.",
      });
    }

    // Check overlapping appointments for this employee
    const existingAppointments = await Appointment.find({
      business: businessId,
      date: normalizedDate,
      status: {
        $nin: ["Cancelled", "No Show"],
      },
      $or: [
        {
          employeeId: employee._id,
        },
        {
          employee: employee.name,
          employeeId: null,
        },
      ],
    }).select("employee employeeId time duration");

    const newStart = getMinutes(time);
    const newEnd = newStart + duration;

    if (newEnd > 24 * 60) {
      return res.status(400).json({
        success: false,
        message: "This service would finish after midnight.",
      });
    }

    const conflict = existingAppointments.find((appointment) => {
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

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: `You already have an appointment with ${conflict.customer} at that time.`,
      });
    }

    // Create walk-in assigned to the logged-in employee
    const appointment = await Appointment.create({
      business: businessId,

      customer: customer.trim(),
      phone: phone.trim(),

      service: selectedService.name,
      serviceId: selectedService._id,

      employee: employee.name,
      employeeId: employee._id,

      date: normalizedDate,
      time,

      duration,
      amount,

      bookingType: "Walk-in",
      status: "Checked In",
    });

    return res.status(201).json({
      success: true,
      message: "Walk-in registered successfully.",
      appointment: {
        ...appointment.toObject(),
        id: appointment._id.toString(),
      },
    });
  } catch (error) {
    console.error("Create employee walk-in error:", error);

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
      message: "Unable to register walk-in.",
    });
  }
};
