import mongoose from "mongoose";
import Business from "../models/Business.js";
import SalonSettings from "../models/SalonSettings.js";
import Service from "../models/Service.js";
import Employee from "../models/Employee.js";
import Appointment from "../models/Appointment.js";
import EmployeeSchedule from "../models/EmployeeSchedule.js";
// GET /api/public/businesses
// Only approved and active businesses are displayed publicly.


export const getPublicBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({
      status: "active",
    })
      .select("name slug businessType address city state")
      .sort({ createdAt: -1 })
      .lean();

    if (!businesses.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        businesses: [],
      });
    }

    const businessIds = businesses.map((business) => business._id);

    const settings = await SalonSettings.find({
      business: { $in: businessIds },
      "publicWebsite.enabled": true,
    })
      .select("business businessProfile publicWebsite")
      .lean();

    const settingsMap = new Map(
      settings.map((item) => [
        String(item.business),
        item,
      ])
    );

    // Only show businesses that have a published public website.
    const publicBusinesses = businesses
      .filter((business) => settingsMap.has(String(business._id)))
      .map((business) => {
        const salonSettings = settingsMap.get(String(business._id));

        const profile = salonSettings.businessProfile || {};
        const website = salonSettings.publicWebsite || {};

        return {
          id: String(business._id),
          name: profile.name || business.name,
          slug: business.slug,
          businessType: business.businessType,

          address: profile.address || business.address || "",
          city: profile.city || business.city || "",
          state: profile.state || business.state || "",

          description:
            website.description ||
            profile.description ||
            "",

          logo: profile.logo || "",
          coverImage: website.coverImage || "",

          phone: profile.phone || business.phone || "",
          website: profile.website || "",
        };
      });

    return res.status(200).json({
      success: true,
      count: publicBusinesses.length,
      businesses: publicBusinesses,
    });
  } catch (error) {
    console.error("Public businesses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve businesses.",
    });
  }
};



// GET /api/public/salons/:slug
// Fetch one salon's public website details.

export const getPublicSalonBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const business = await Business.findOne({
      slug: slug.toLowerCase(),
      status: "active",
    }).lean();

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Salon website not found.",
      });
    }

    const settings = await SalonSettings.findOne({
      business: business._id,
    }).lean();

    if (!settings || !settings.publicWebsite?.enabled) {
      return res.status(404).json({
        success: false,
        message: "This salon website is not published yet.",
      });
    }

    const [services, employees] = await Promise.all([
      Service.find({
        business: business._id,
        status: "Active",
      })
        .select("name category description price duration image")
        .sort({ category: 1, name: 1 })
        .lean(),

      Employee.find({
        business: business._id,
        status: "Active",
      })
        .select("name role department")
        .sort({ name: 1 })
        .lean(),
    ]);

    const profile = settings.businessProfile || {};
    const website = settings.publicWebsite || {};

    // Cover image position defaults for existing salon records
    const coverImagePosition = {
      x: website.coverImagePosition?.x ?? 50,
      y: website.coverImagePosition?.y ?? 50,
      zoom: website.coverImagePosition?.zoom ?? 100,
    };

    return res.status(200).json({
      success: true,

      salon: {
        id: String(business._id),
        slug: business.slug,
        businessType: business.businessType,

        // Business information
        name: profile.name || business.name,
        owner: profile.owner || "",
        logo: profile.logo || "",

        // Public website information
        tagline: website.tagline || "",

        description:
          website.description || profile.description || "",

        coverImage: website.coverImage || "",

        // Saved cover image positioning and zoom
        coverImagePosition,

        // Address information
        address: profile.address || business.address || "",
        city: profile.city || business.city || "",
        state: profile.state || business.state || "",

        pinCode:
          profile.pinCode || business.pincode || "",

        // Contact information
        phone: profile.phone || business.phone || "",
        email: profile.email || business.email || "",
        websiteUrl: profile.website || "",

        // Social media
        whatsapp: website.whatsapp || "",
        instagram: website.instagram || "",
        facebook: website.facebook || "",

        // Working hours
        hours: settings.hours || {},
      },

      services,
      employees,
    });
  } catch (error) {
    console.error("Public salon website error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load salon website.",
    });
  }
};



// ==========================================
// PUBLIC ONLINE BOOKING - HELPERS
// ==========================================

const toMinutes = (time) => {
  if (!/^\d{2}:\d{2}$/.test(time || "")) return null;

  const [hours, minutes] = time.split(":").map(Number);

  if (hours > 23 || minutes > 59) return null;

  return hours * 60 + minutes;
};

const toTimeString = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};


const normalizeDateString = (date) => {
  if (typeof date !== "string" || !date.trim()) {
    return null;
  }

  const value = date.trim();

  let year;
  let month;
  let day;

  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    [year, month, day] = value.split("-").map(Number);
  }
  // DD-MM-YYYY or DD/MM/YYYY
  else if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(value)) {
    const parts = value.split(/[-/]/).map(Number);
    [day, month, year] = parts;
  } else {
    return null;
  }

  const parsed = new Date(year, month - 1, day);

  // Reject impossible dates such as 32-12-2026.
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};


const getDayNumber = (date) => {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).getDay();
};

const getDateDifference = (date) => {
  const [year, month, day] = date.split("-").map(Number);

  const selected = Date.UTC(year, month - 1, day);
  const today = new Date();

  const todayUTC = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  return Math.floor((selected - todayUTC) / 86400000);
};

const hasTimeOverlap = (start1, end1, start2, end2) => {
  return start1 < end2 && start2 < end1;
};

const isEmployeeAvailable = ({
  employee,
  schedule,
  salonHours,
  selectedDate,
  serviceDuration,
  slotDuration,
  bufferTime,
  appointments,
}) => {
  const dayNumber = getDayNumber(selectedDate);
  const dayHours = salonHours?.[dayNumber];

  if (!dayHours?.enabled) return [];

  const salonOpen = toMinutes(dayHours.open);
  const salonClose = toMinutes(dayHours.close);

  if (
    salonOpen === null ||
    salonClose === null ||
    salonClose <= salonOpen
  ) {
    return [];
  }

  const workingDays = schedule?.workingDays || [1, 2, 3, 4, 5, 6];

  if (!workingDays.includes(dayNumber)) return [];

  const unavailableDates = schedule?.unavailableDates || [];

  if (unavailableDates.includes(selectedDate)) return [];

  const shiftStart = toMinutes(schedule?.start || "09:00");
  const shiftEnd = toMinutes(schedule?.end || "18:00");

  if (
    shiftStart === null ||
    shiftEnd === null ||
    shiftEnd <= shiftStart
  ) {
    return [];
  }

  const breakStart = schedule?.breakStart
    ? toMinutes(schedule.breakStart)
    : null;

  const breakEnd = schedule?.breakEnd
    ? toMinutes(schedule.breakEnd)
    : null;

  const effectiveStart = Math.max(salonOpen, shiftStart);
  const effectiveEnd = Math.min(salonClose, shiftEnd);

  const slots = [];

  // The appointment must finish before the next buffer period.
  const occupiedDuration = serviceDuration + bufferTime;

  for (
    let start = effectiveStart;
    start + occupiedDuration <= effectiveEnd;
    start += slotDuration
  ) {
    const appointmentEnd = start + serviceDuration;
    const occupiedEnd = appointmentEnd + bufferTime;

    // Do not allow appointments during employee breaks.
    if (
      breakStart !== null &&
      breakEnd !== null &&
      hasTimeOverlap(start, occupiedEnd, breakStart, breakEnd)
    ) {
      continue;
    }

    // Do not offer slots that have already passed today.
    const isToday = getDateDifference(selectedDate) === 0;

    if (isToday) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      if (start <= currentMinutes) continue;
    }

    const conflict = appointments.some((appointment) => {
      const existingStart = toMinutes(appointment.time);

      if (existingStart === null) return false;

      const existingDuration = Number(appointment.duration) || 0;

      const existingEnd =
        existingStart + existingDuration + bufferTime;

      return hasTimeOverlap(
        start,
        occupiedEnd,
        existingStart,
        existingEnd
      );
    });

    if (!conflict) {
      slots.push({
        time: toTimeString(start),
        endTime: toTimeString(appointmentEnd),
      });
    }
  }

  return slots;
};


// ==========================================
// GET PUBLIC AVAILABILITY
// GET /api/public/salons/:slug/availability
// ==========================================

export const getPublicAvailability = async (req, res) => {
  try {
    
const { slug } = req.params;
const { serviceId } = req.query;

const date = normalizeDateString(req.query.date);

if (!date) {
  return res.status(400).json({
    success: false,
    message: "Please select a valid date.",
  });
}


    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid service.",
      });
    }

    const business = await Business.findOne({
      slug,
      status: "active",
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Salon not found.",
      });
    }

    const settings = await SalonSettings.findOne({
      business: business._id,
    });

    if (
      !settings ||
      !settings.publicWebsite?.enabled ||
      !settings.appointments?.allowOnlineBooking
    ) {
      return res.status(403).json({
        success: false,
        message: "Online booking is not available for this salon.",
      });
    }

    const advanceDays =
      settings.appointments.advanceBookingDays ?? 30;

    const dateDifference = getDateDifference(date);

    if (dateDifference < 0 || dateDifference > advanceDays) {
      return res.status(400).json({
        success: false,
        message: `Bookings are available only within the next ${advanceDays} days.`,
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      business: business._id,
      status: "Active",
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Selected service is not available.",
      });
    }

    const slotDuration = Math.max(
      1,
      Number(settings.appointments.slotDuration) || 30
    );

    const bufferTime = Math.max(
      0,
      Number(settings.appointments.bufferTime) || 0
    );

    const employees = await Employee.find({
      business: business._id,
      status: "Active",
    }).select("_id name role department");

    const schedules = await EmployeeSchedule.find({
      business: business._id,
      employee: { $in: employees.map((employee) => employee._id) },
    });

    const scheduleMap = new Map(
      schedules.map((schedule) => [
        String(schedule.employee),
        schedule,
      ])
    );

    const existingAppointments = await Appointment.find({
      business: business._id,
      date,
      status: { $nin: ["Cancelled", "No Show"] },
    }).select("employee employeeId date time duration status");

    const employeeAvailability = employees.map((employee) => {
      const schedule = scheduleMap.get(String(employee._id));

      const employeeAppointments = existingAppointments.filter(
        (appointment) => {
          if (appointment.employeeId) {
            return (
              String(appointment.employeeId) === String(employee._id)
            );
          }

          // Support older appointments that only contain employee name.
          return appointment.employee === employee.name;
        }
      );

      const slots = isEmployeeAvailable({
        employee,
        schedule,
        salonHours: settings.hours,
        selectedDate: date,
        serviceDuration: service.duration,
        slotDuration,
        bufferTime,
        appointments: employeeAppointments,
      });

      return {
        employeeId: employee._id,
        employeeName: employee.name,
        role: employee.role,
        slots,
      };
    });

    return res.status(200).json({
      success: true,
      date,
      service: {
        id: service._id,
        name: service.name,
        duration: service.duration,
        price: service.price,
      },
      availability: employeeAvailability,
    });
  } catch (error) {
    console.error("Public availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load available slots.",
    });
  }
};


// ==========================================
// CREATE PUBLIC ONLINE BOOKING
// POST /api/public/salons/:slug/bookings
// ==========================================

export const createPublicBooking = async (req, res) => {
  try {
    const { slug } = req.params;

    const {
  customer,
  phone,
  serviceId,
  employeeId,
  time,
} = req.body;

const date = normalizeDateString(req.body.date);

    if (
      !customer?.trim() ||
      !phone?.trim() ||
      !serviceId ||
      !employeeId ||
      !date ||
      !time
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details.",
      });
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    if (!date || toMinutes(time) === null) {
  return res.status(400).json({
    success: false,
    message: "Please select a valid date and time.",
  });
}

    if (
      !mongoose.Types.ObjectId.isValid(serviceId) ||
      !mongoose.Types.ObjectId.isValid(employeeId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service or employee.",
      });
    }

    const business = await Business.findOne({
      slug,
      status: "active",
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Salon not found.",
      });
    }

    const settings = await SalonSettings.findOne({
      business: business._id,
    });

    if (
      !settings ||
      !settings.publicWebsite?.enabled ||
      !settings.appointments?.allowOnlineBooking
    ) {
      return res.status(403).json({
        success: false,
        message: "Online booking is not available.",
      });
    }

    const advanceDays =
      settings.appointments.advanceBookingDays ?? 30;

    const dateDifference = getDateDifference(date);

    if (dateDifference < 0 || dateDifference > advanceDays) {
      return res.status(400).json({
        success: false,
        message: "The selected date is outside the booking period.",
      });
    }

    const [service, employee] = await Promise.all([
      Service.findOne({
        _id: serviceId,
        business: business._id,
        status: "Active",
      }),

      Employee.findOne({
        _id: employeeId,
        business: business._id,
        status: "Active",
      }),
    ]);

    if (!service || !employee) {
      return res.status(404).json({
        success: false,
        message: "Selected service or employee is unavailable.",
      });
    }

    const schedule = await EmployeeSchedule.findOne({
      business: business._id,
      employee: employee._id,
    });

    const slotDuration = Math.max(
      1,
      Number(settings.appointments.slotDuration) || 30
    );

    const bufferTime = Math.max(
      0,
      Number(settings.appointments.bufferTime) || 0
    );

    const existingAppointments = await Appointment.find({
      business: business._id,
      date,
      status: { $nin: ["Cancelled", "No Show"] },
      $or: [
        { employeeId: employee._id },
        {
          employeeId: null,
          employee: employee.name,
        },
      ],
    }).select("employee employeeId time duration");

    const availableSlots = isEmployeeAvailable({
      employee,
      schedule,
      salonHours: settings.hours,
      selectedDate: date,
      serviceDuration: service.duration,
      slotDuration,
      bufferTime,
      appointments: existingAppointments,
    });

    const selectedSlot = availableSlots.find(
      (slot) => slot.time === time
    );

    if (!selectedSlot) {
      return res.status(409).json({
        success: false,
        message:
          "Sorry, this time slot is no longer available. Please select another slot.",
      });
    }

    const appointment = await Appointment.create({
      business: business._id,
      customer: customer.trim(),
      phone: phone.trim(),

      service: service.name,
      serviceId: service._id,

      employee: employee.name,
      employeeId: employee._id,

      date,
      time,

      duration: service.duration,
      amount: service.price,

      bookingType: "Appointment",
      source: "Online",
      status: "Booked",
    });

    return res.status(201).json({
      success: true,
      message: "Your appointment has been booked successfully.",
      appointment: {
        id: appointment._id,
        customer: appointment.customer,
        phone: appointment.phone,
        service: appointment.service,
        employee: appointment.employee,
        date: appointment.date,
        time: appointment.time,
        duration: appointment.duration,
        amount: appointment.amount,
        status: appointment.status,
        bookingType: appointment.bookingType,
        source: appointment.source,
      },
    });
  } catch (error) {
    console.error("Public booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete your booking.",
    });
  }
};
