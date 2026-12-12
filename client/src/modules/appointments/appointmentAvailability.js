
const STORAGE_KEY = "salonEmployeeSchedules";

// ==========================================
// TEMPORARY DEFAULT SALON HOURS
// These will eventually come from the owner's
// saved Business Settings, not hardcoded values.
// 0 = Sunday, 1 = Monday ... 6 = Saturday
// ==========================================

export const SALON_WORKING_HOURS = {
  0: null,
  1: { open: "09:00", close: "20:00" },
  2: { open: "09:00", close: "20:00" },
  3: { open: "09:00", close: "20:00" },
  4: { open: "09:00", close: "20:00" },
  5: { open: "09:00", close: "20:00" },
  6: { open: "09:00", close: "20:00" },
};

// ==========================================
// DEFAULT EMPLOYEE SCHEDULES
// ==========================================

export const EMPLOYEE_SCHEDULES = {
  xyz: {
    workingDays: [1, 2, 3, 4, 5, 6],
    start: "09:00",
    end: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
    unavailableDates: [],
  },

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

// ==========================================
// DATE HELPERS
// ==========================================

// Supports:
// YYYY-MM-DD (HTML date input)
// DD-MM-YYYY
// DD/MM/YYYY

export function parseAppointmentDate(value) {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;

    return new Date(
      value.getFullYear(),
      value.getMonth(),
      value.getDate()
    );
  }

  const dateString = String(value).trim();

  let year;
  let month;
  let day;

  // HTML date input: YYYY-MM-DD
  let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    // Display format: DD-MM-YYYY or DD/MM/YYYY
    match = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/.exec(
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

  const parsed = new Date(year, month - 1, day);

  // Validate the actual calendar date.
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

// Convert any supported date format to YYYY-MM-DD.
export function normalizeAppointmentDate(value) {
  const date = parseAppointmentDate(value);

  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ==========================================
// TIME HELPER
// ==========================================

function toMinutes(time) {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) {
    return NaN;
  }

  const [hours, minutes] = time.split(":").map(Number);

  if (
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return NaN;
  }

  return hours * 60 + minutes;
}

// ==========================================
// EMPLOYEE SCHEDULE STORAGE
// ==========================================

export function getEmployeeSchedules() {
  if (typeof window === "undefined") {
    return EMPLOYEE_SCHEDULES;
  }

  try {
    const savedSchedules = localStorage.getItem(STORAGE_KEY);

    if (!savedSchedules) {
      return EMPLOYEE_SCHEDULES;
    }

    const parsedSchedules = JSON.parse(savedSchedules);

    if (
      !parsedSchedules ||
      typeof parsedSchedules !== "object" ||
      Array.isArray(parsedSchedules)
    ) {
      return EMPLOYEE_SCHEDULES;
    }

    return {
      ...EMPLOYEE_SCHEDULES,
      ...parsedSchedules,
    };
  } catch (error) {
    console.error("Unable to load employee schedules:", error);
    return EMPLOYEE_SCHEDULES;
  }
}

// ==========================================
// GET EMPLOYEE SCHEDULE
// ==========================================

export function getEmployeeSchedule(employee) {
  if (!employee) return null;

  const schedules = getEmployeeSchedules();

  return schedules[employee] || null;
}

// ==========================================
// EMPLOYEE AVAILABILITY MESSAGE
// ==========================================

export function getEmployeeScheduleMessage(employee, date) {
  if (!employee || !date) {
    return "Select an employee and date to see availability.";
  }

  const selectedDate = parseAppointmentDate(date);

  if (!selectedDate) {
    return "Please select a valid appointment date.";
  }

  const schedule = getEmployeeSchedule(employee);

  if (!schedule) {
    return "No working schedule has been configured for this employee.";
  }

  const normalizedDate = normalizeAppointmentDate(date);
  const day = selectedDate.getDay();

  const salonHours = SALON_WORKING_HOURS[day];

  if (!salonHours) {
    return "The salon is closed on this day.";
  }

  if (!schedule.workingDays?.includes(day)) {
    return `${employee} is not scheduled to work on this day.`;
  }

  const unavailableDates = (schedule.unavailableDates || []).map(
    normalizeAppointmentDate
  );

  if (unavailableDates.includes(normalizedDate)) {
    return `${employee} is marked unavailable on this date.`;
  }

  return `${employee}: ${schedule.start}–${schedule.end} · Break: ${schedule.breakStart}–${schedule.breakEnd}`;
}

// ==========================================
// VALIDATE APPOINTMENT AVAILABILITY
// ==========================================

export function validateAppointmentAvailability({
  employee,
  date,
  time,
  duration,
}) {
  if (
    !employee ||
    !date ||
    !time ||
    duration === undefined ||
    duration === null ||
    duration === ""
  ) {
    return "Please select an employee, date, time and service.";
  }

  // Parse selected date.
  const selectedDate = parseAppointmentDate(date);

  if (!selectedDate) {
    return "Please enter a valid calendar date.";
  }

  const normalizedDate = normalizeAppointmentDate(date);

  const schedule = getEmployeeSchedule(employee);

  if (!schedule) {
    return "No working schedule has been configured for this employee.";
  }

  const day = selectedDate.getDay();
  const salonHours = SALON_WORKING_HOURS[day];

  // Check salon working day.
  if (!salonHours) {
    return "The salon is closed on the selected day.";
  }

  // Check employee working day.
  if (!schedule.workingDays?.includes(day)) {
    return `${employee} is not scheduled to work on the selected day.`;
  }

  // Check employee unavailable dates.
  const unavailableDates = (schedule.unavailableDates || []).map(
    normalizeAppointmentDate
  );

  if (unavailableDates.includes(normalizedDate)) {
    return `${employee} is unavailable on the selected date.`;
  }

  // Validate time and duration.
  const appointmentDuration = Number(duration);
  const start = toMinutes(time);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(appointmentDuration) ||
    appointmentDuration <= 0
  ) {
    return "Please enter a valid appointment time and service duration.";
  }

  const end = start + appointmentDuration;

  // Salon hours.
  const salonOpen = toMinutes(salonHours.open);
  const salonClose = toMinutes(salonHours.close);

  // Employee shift.
  const employeeStart = toMinutes(schedule.start);
  const employeeEnd = toMinutes(schedule.end);

  if (
    !Number.isFinite(salonOpen) ||
    !Number.isFinite(salonClose) ||
    !Number.isFinite(employeeStart) ||
    !Number.isFinite(employeeEnd)
  ) {
    return "The working schedule contains invalid time settings.";
  }

  // Check salon opening and closing.
  if (start < salonOpen || end > salonClose) {
    return `The salon is open from ${salonHours.open} to ${salonHours.close} on this day.`;
  }

  // Check employee shift.
  if (start < employeeStart || end > employeeEnd) {
    return `${employee}'s shift is ${schedule.start} to ${schedule.end}. Choose a time within this shift.`;
  }

  // Check employee break.
  const breakStart = toMinutes(schedule.breakStart);
  const breakEnd = toMinutes(schedule.breakEnd);

  if (Number.isFinite(breakStart) && Number.isFinite(breakEnd)) {
    if (
      breakStart < breakEnd &&
      start < breakEnd &&
      end > breakStart
    ) {
      return `${employee} has a break from ${schedule.breakStart} to ${schedule.breakEnd}. Choose another time.`;
    }
  }

  return "";
}
