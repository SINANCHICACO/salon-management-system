
const STORAGE_KEY = "salonEmployeeSchedules";

// Default salon working hours.
// 0 = Sunday, 1 = Monday ... 6 = Saturday.
export const SALON_WORKING_HOURS = {
  0: null,
  1: { open: "09:00", close: "20:00" },
  2: { open: "09:00", close: "20:00" },
  3: { open: "09:00", close: "20:00" },
  4: { open: "09:00", close: "20:00" },
  5: { open: "09:00", close: "20:00" },
  6: { open: "09:00", close: "20:00" },
};

// Default employee schedules.
// These are used when no schedules have been saved in localStorage.
export const EMPLOYEE_SCHEDULES = {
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

// Convert HH:MM into minutes.
function toMinutes(time) {
  if (!time || !/^\d{2}:\d{2}$/.test(time)) {
    return NaN;
  }

  const [hours, minutes] = time.split(":").map(Number);

  if (hours > 23 || minutes > 59) {
    return NaN;
  }

  return hours * 60 + minutes;
}

// Read the latest schedules saved by Employee Schedule page.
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

// Get a particular employee's schedule.
export function getEmployeeSchedule(employee) {
  if (!employee) {
    return null;
  }

  const schedules = getEmployeeSchedules();

  return schedules[employee] || null;
}

// Get employee availability information for the selected date.
export function getEmployeeScheduleMessage(employee, date) {
  if (!employee || !date) {
    return "Select an employee and date to see availability.";
  }

  const schedule = getEmployeeSchedule(employee);

  if (!schedule) {
    return "No working schedule has been configured for this employee.";
  }

  const day = new Date(`${date}T00:00:00`).getDay();
  const salonHours = SALON_WORKING_HOURS[day];

  if (!salonHours) {
    return "The salon is closed on this day.";
  }

  if (!schedule.workingDays?.includes(day)) {
    return `${employee} is not scheduled to work on this day.`;
  }

  if (schedule.unavailableDates?.includes(date)) {
    return `${employee} is marked unavailable on this date.`;
  }

  return `${employee}: ${schedule.start}–${schedule.end} · Break: ${schedule.breakStart}–${schedule.breakEnd}`;
}

// Validate appointment against salon and employee availability.
export function validateAppointmentAvailability({
  employee,
  date,
  time,
  duration,
}) {
  if (!employee || !date || !time || !duration) {
    return "Please select an employee, date, time and service.";
  }

  const schedule = getEmployeeSchedule(employee);

  if (!schedule) {
    return "No working schedule has been configured for this employee.";
  }

  // Validate date.
  const selectedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(selectedDate.getTime())) {
    return "Please select a valid appointment date.";
  }

  const day = selectedDate.getDay();
  const salonHours = SALON_WORKING_HOURS[day];

  if (!salonHours) {
    return "The salon is closed on the selected day.";
  }

  // Check employee working day.
  if (!schedule.workingDays?.includes(day)) {
    return `${employee} is not scheduled to work on the selected day.`;
  }

  // Check employee leave or unavailable date.
  if (schedule.unavailableDates?.includes(date)) {
    return `${employee} is unavailable on the selected date.`;
  }

  // Convert appointment time into minutes.
  const start = toMinutes(time);

  if (!Number.isFinite(start) || !Number.isFinite(duration) || duration <= 0) {
    return "Please enter a valid appointment time and service duration.";
  }

  const end = start + duration;

  // Convert salon timings.
  const salonOpen = toMinutes(salonHours.open);
  const salonClose = toMinutes(salonHours.close);

  // Convert employee shift.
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

  // Check salon opening and closing hours.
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
    if (start < breakEnd && end > breakStart) {
      return `${employee} has a break from ${schedule.breakStart} to ${schedule.breakEnd}. Choose another time.`;
    }
  }

  // No availability issue.
  return "";
}
