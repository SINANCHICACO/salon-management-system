import SalonSettings from "../models/SalonSettings.js";

const DEFAULT_SETTINGS = {
  business: {
    name: "",
    owner: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    description: "",
    logo: "",
  },

  hours: {
    0: { enabled: false, open: "09:00", close: "20:00" },
    1: { enabled: true, open: "09:00", close: "20:00" },
    2: { enabled: true, open: "09:00", close: "20:00" },
    3: { enabled: true, open: "09:00", close: "20:00" },
    4: { enabled: true, open: "09:00", close: "20:00" },
    5: { enabled: true, open: "09:00", close: "20:00" },
    6: { enabled: true, open: "09:00", close: "20:00" },
  },

  appointments: {
    slotDuration: 30,
    bufferTime: 10,
    advanceBookingDays: 30,
    cancellationHours: 4,
    allowOnlineBooking: true,
    allowWalkIns: true,
    requireConfirmation: false,
    preventDoubleBooking: true,
  },

  tax: {
    taxName: "GST",
    taxNumber: "",
    taxRate: 18,
    pricesIncludeTax: false,
    enableTax: true,
    invoicePrefix: "SAL",
    nextInvoiceNumber: 1001,
  },

  notifications: {
    appointmentConfirmation: true,
    appointmentReminder: true,
    cancellationAlert: true,
    customerBirthday: true,
    lowStockAlert: true,
    paymentNotification: true,
    emailNotifications: true,
    smsNotifications: false,
  },

  preferences: {
    currency: "INR",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12",
    language: "English",
    theme: "Light",
  },
};

const toFrontendSettings = (settings) => {
  if (!settings) return DEFAULT_SETTINGS;

  return {
    business: {
      ...DEFAULT_SETTINGS.business,
      ...(settings.businessProfile?.toObject?.() ||
        settings.businessProfile ||
        {}),
    },
    hours: {
      ...DEFAULT_SETTINGS.hours,
      ...(settings.hours?.toObject?.() || settings.hours || {}),
    },
    appointments: {
      ...DEFAULT_SETTINGS.appointments,
      ...(settings.appointments?.toObject?.() ||
        settings.appointments ||
        {}),
    },
    tax: {
      ...DEFAULT_SETTINGS.tax,
      ...(settings.tax?.toObject?.() || settings.tax || {}),
    },
    notifications: {
      ...DEFAULT_SETTINGS.notifications,
      ...(settings.notifications?.toObject?.() ||
        settings.notifications ||
        {}),
    },
    preferences: {
      ...DEFAULT_SETTINGS.preferences,
      ...(settings.preferences?.toObject?.() ||
        settings.preferences ||
        {}),
    },
  };
};

const validateSettings = (settings) => {
  if (!settings || typeof settings !== "object") {
    return "Invalid settings data.";
  }

  if (settings.business !== undefined) {
    const business = settings.business;

    if (
      !business ||
      typeof business !== "object" ||
      Array.isArray(business)
    ) {
      return "Invalid business profile.";
    }

    if (
      business.name !== undefined &&
      !String(business.name).trim()
    ) {
      return "Business name is required.";
    }

    if (
      business.phone !== undefined &&
      business.phone !== "" &&
      !/^\d{10}$/.test(String(business.phone))
    ) {
      return "Phone number must contain exactly 10 digits.";
    }

    if (
      business.email !== undefined &&
      business.email !== "" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(business.email))
    ) {
      return "Please enter a valid email address.";
    }

    if (
      business.pinCode !== undefined &&
      business.pinCode !== "" &&
      !/^\d{6}$/.test(String(business.pinCode))
    ) {
      return "PIN code must contain exactly 6 digits.";
    }
  }

  if (settings.hours !== undefined) {
    if (
      !settings.hours ||
      typeof settings.hours !== "object" ||
      Array.isArray(settings.hours)
    ) {
      return "Invalid working hours.";
    }

    for (const [day, value] of Object.entries(settings.hours)) {
      if (!["0", "1", "2", "3", "4", "5", "6"].includes(day)) {
        return "Invalid working day.";
      }

      if (!value || typeof value.enabled !== "boolean") {
        return "Invalid working hours configuration.";
      }

      if (
        value.enabled &&
        (!value.open || !value.close || value.open >= value.close)
      ) {
        return `Day ${day}: closing time must be later than opening time.`;
      }
    }
  }

  if (settings.appointments !== undefined) {
    const value = settings.appointments;

    if (
      !value ||
      Number(value.slotDuration) <= 0 ||
      Number(value.bufferTime) < 0 ||
      Number(value.advanceBookingDays) < 0 ||
      Number(value.cancellationHours) < 0
    ) {
      return "Please enter valid appointment settings.";
    }
  }

  if (settings.tax !== undefined) {
    const value = settings.tax;
    const rate = Number(value?.taxRate);

    if (
      !value ||
      !Number.isFinite(rate) ||
      rate < 0 ||
      rate > 100
    ) {
      return "Tax rate must be between 0 and 100.";
    }

    if (
      value.nextInvoiceNumber !== undefined &&
      (!Number.isInteger(Number(value.nextInvoiceNumber)) ||
        Number(value.nextInvoiceNumber) < 1)
    ) {
      return "Next invoice number must be a positive whole number.";
    }
  }

  if (
    settings.notifications !== undefined &&
    (!settings.notifications ||
      typeof settings.notifications !== "object" ||
      Array.isArray(settings.notifications))
  ) {
    return "Invalid notification settings.";
  }

  if (settings.preferences !== undefined) {
    const preferences = settings.preferences;

    if (
      !preferences ||
      typeof preferences !== "object" ||
      Array.isArray(preferences)
    ) {
      return "Invalid application preferences.";
    }

    if (
      preferences.theme !== undefined &&
      preferences.theme !== "Light"
    ) {
      return "Only the Light theme is supported.";
    }
  }

  return null;
};

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await SalonSettings.findOne({
      business: req.business._id,
    });

    if (!settings) {
      return res.status(200).json({
        success: true,
        settings: DEFAULT_SETTINGS,
      });
    }

    res.status(200).json({
      success: true,
      settings: toFrontendSettings(settings),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch settings.",
      error: error.message,
    });
  }
};

// PUT /api/settings
export const updateSettings = async (req, res) => {
  try {
    const settings = req.body;

    const validationError = validateSettings(settings);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const updateData = {};

    if (settings.business !== undefined) {
      updateData.businessProfile = {
        ...settings.business,
        name: String(settings.business.name || "").trim(),
        owner: String(settings.business.owner || "").trim(),
        email: String(settings.business.email || "")
          .trim()
          .toLowerCase(),
        phone: String(settings.business.phone || "").trim(),
        website: String(settings.business.website || "").trim(),
        address: String(settings.business.address || "").trim(),
        city: String(settings.business.city || "").trim(),
        state: String(settings.business.state || "").trim(),
        pinCode: String(settings.business.pinCode || "").trim(),
        description: String(settings.business.description || "").trim(),
      };
    }

    if (settings.hours !== undefined) {
      updateData.hours = settings.hours;
    }

    if (settings.appointments !== undefined) {
      updateData.appointments = {
        ...settings.appointments,
        slotDuration: Number(settings.appointments.slotDuration),
        bufferTime: Number(settings.appointments.bufferTime),
        advanceBookingDays: Number(
          settings.appointments.advanceBookingDays
        ),
        cancellationHours: Number(
          settings.appointments.cancellationHours
        ),
      };
    }

    if (settings.tax !== undefined) {
      updateData.tax = {
        ...settings.tax,
        taxRate: Number(settings.tax.taxRate),
        nextInvoiceNumber: Number(settings.tax.nextInvoiceNumber),
      };
    }

    if (settings.notifications !== undefined) {
      updateData.notifications = settings.notifications;
    }

    if (settings.preferences !== undefined) {
      updateData.preferences = {
        ...settings.preferences,
        theme: "Light",
      };
    }

    const updatedSettings = await SalonSettings.findOneAndUpdate(
      {
        business: req.business._id,
      },
      {
        $set: updateData,
        $setOnInsert: {
          business: req.business._id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Settings saved successfully.",
      settings: toFrontendSettings(updatedSettings),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to save settings.",
      error: error.message,
    });
  }
};