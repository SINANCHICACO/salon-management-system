
import SalonSettings from "../models/SalonSettings.js";
import Business from "../models/Business.js";
import fs from "fs";

// ==========================================
// DEFAULT SETTINGS
// ==========================================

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

  publicWebsite: {
    enabled: false,
    tagline: "",
    description: "",
    coverImage: "",
    coverImagePosition: {
      x: 50,
      y: 50,
      zoom: 100,
    },
    whatsapp: "",
    instagram: "",
    facebook: "",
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

// ==========================================
// SLUG GENERATION
// ==========================================

const createSlug = (value) => {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const generateUniqueSlug = async (name, businessId) => {
  const baseSlug = createSlug(name);

  if (!baseSlug) {
    throw new Error("Unable to generate a valid website URL.");
  }

  let slug = baseSlug;
  let counter = 2;

  while (
    await Business.exists({
      slug,
      _id: { $ne: businessId },
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// ==========================================
// FRONTEND SETTINGS CONVERTER
// ==========================================

const toFrontendSettings = (settings, businessName = "") => {
  if (!settings) {
    return {
      ...DEFAULT_SETTINGS,
      business: {
        ...DEFAULT_SETTINGS.business,
        name: businessName,
      },
    };
  }

  const publicWebsite =
    settings.publicWebsite?.toObject?.() ||
    settings.publicWebsite ||
    {};

  const coverImagePosition =
    publicWebsite.coverImagePosition?.toObject?.() ||
    publicWebsite.coverImagePosition ||
    {};

  return {
    business: {
      ...DEFAULT_SETTINGS.business,
      ...(settings.businessProfile?.toObject?.() ||
        settings.businessProfile ||
        {}),
      name: businessName || settings.businessProfile?.name || "",
    },

    publicWebsite: {
      ...DEFAULT_SETTINGS.publicWebsite,
      ...publicWebsite,
      coverImagePosition: {
        ...DEFAULT_SETTINGS.publicWebsite.coverImagePosition,
        ...coverImagePosition,
      },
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

// ==========================================
// VALIDATION
// ==========================================

const validateSettings = (settings) => {
  if (!settings || typeof settings !== "object") {
    return "Invalid settings data.";
  }

  // Business validation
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
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        String(business.email)
      )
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

  // Public Website validation
  if (settings.publicWebsite !== undefined) {
    const website = settings.publicWebsite;

    if (
      !website ||
      typeof website !== "object" ||
      Array.isArray(website)
    ) {
      return "Invalid public website settings.";
    }

    if (
      website.enabled !== undefined &&
      typeof website.enabled !== "boolean"
    ) {
      return "Website visibility must be enabled or disabled.";
    }

    const textFields = [
      "tagline",
      "description",
      "coverImage",
      "whatsapp",
      "instagram",
      "facebook",
    ];

    for (const field of textFields) {
      if (
        website[field] !== undefined &&
        typeof website[field] !== "string"
      ) {
        return `Invalid public website ${field}.`;
      }
    }

    // Cover image position validation
    if (website.coverImagePosition !== undefined) {
      const position = website.coverImagePosition;

      if (
        !position ||
        typeof position !== "object" ||
        Array.isArray(position)
      ) {
        return "Invalid cover image position.";
      }

      const x = Number(position.x);
      const y = Number(position.y);
      const zoom = Number(position.zoom);

      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(zoom) ||
        x < 0 ||
        x > 100 ||
        y < 0 ||
        y > 100 ||
        zoom < 100 ||
        zoom > 160
      ) {
        return "Invalid cover image position or zoom.";
      }
    }
  }

  // Working hours validation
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

  // Appointment validation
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

  // Tax validation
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

  // Notification validation
  if (
    settings.notifications !== undefined &&
    (!settings.notifications ||
      typeof settings.notifications !== "object" ||
      Array.isArray(settings.notifications))
  ) {
    return "Invalid notification settings.";
  }

  // Preferences validation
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

// ==========================================
// GET SETTINGS
// ==========================================

export const getSettings = async (req, res) => {
  try {
    const settings = await SalonSettings.findOne({
      business: req.business._id,
    });

    return res.status(200).json({
      success: true,
      settings: toFrontendSettings(
        settings,
        req.business.name
      ),
    });
  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch settings.",
    });
  }
};

// ==========================================
// UPDATE SETTINGS
// ==========================================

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

    let businessName = req.business.name;
    let businessSlug = req.business.slug;

    // Update Business Name only.
// Never change the permanent website slug here.
if (settings.business?.name !== undefined) {
  const updatedBusiness = await Business.findOneAndUpdate(
    {
      _id: req.business._id,
      owner: req.user._id,
    },
    {
      $set: {
        name: String(settings.business.name).trim(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedBusiness) {
    return res.status(404).json({
      success: false,
      message: "Business not found or you do not have permission to update it.",
    });
  }

  businessName = updatedBusiness.name;
  req.business.name = updatedBusiness.name;
}

    // Save Business Profile
    if (settings.business !== undefined) {
      updateData.businessProfile = {
        ...settings.business,

        name: businessName,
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

        description: String(
          settings.business.description || ""
        ).trim(),
      };
    }

    // Save Public Website settings
    if (settings.publicWebsite !== undefined) {
      const position =
        settings.publicWebsite.coverImagePosition || {};

      updateData.publicWebsite = {
        enabled: settings.publicWebsite.enabled ?? false,

        tagline: String(
          settings.publicWebsite.tagline || ""
        ).trim(),

        description: String(
          settings.publicWebsite.description || ""
        ).trim(),

        coverImage: String(
          settings.publicWebsite.coverImage || ""
        ).trim(),

        coverImagePosition: {
          x: Number(position.x ?? 50),
          y: Number(position.y ?? 50),
          zoom: Number(position.zoom ?? 100),
        },

        whatsapp: String(
          settings.publicWebsite.whatsapp || ""
        ).trim(),

        instagram: String(
          settings.publicWebsite.instagram || ""
        ).trim(),

        facebook: String(
          settings.publicWebsite.facebook || ""
        ).trim(),
      };
    }

    // Save Working Hours
    if (settings.hours !== undefined) {
      updateData.hours = settings.hours;
    }

    // Save Appointment Settings
    if (settings.appointments !== undefined) {
      updateData.appointments = {
        ...settings.appointments,

        slotDuration: Number(
          settings.appointments.slotDuration
        ),

        bufferTime: Number(
          settings.appointments.bufferTime
        ),

        advanceBookingDays: Number(
          settings.appointments.advanceBookingDays
        ),

        cancellationHours: Number(
          settings.appointments.cancellationHours
        ),
      };
    }

    // Save Tax Settings
    if (settings.tax !== undefined) {
      updateData.tax = {
        ...settings.tax,

        taxRate: Number(settings.tax.taxRate),

        nextInvoiceNumber: Number(
          settings.tax.nextInvoiceNumber
        ),
      };
    }

    // Save Notifications
    if (settings.notifications !== undefined) {
      updateData.notifications = settings.notifications;
    }

    // Save Preferences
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

    return res.status(200).json({
      success: true,
      message: "Settings saved successfully.",

      settings: toFrontendSettings(
        updatedSettings,
        businessName
      ),

      // Return updated slug to the frontend
      businessSlug,
    });
  } catch (error) {
    console.error("Update settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save settings.",
      error: error.message,
    });
  }
};

// ==========================================
// UPLOAD SETTINGS IMAGES
// ==========================================

export const uploadSettingsImage = async (req, res) => {
  try {
    const { type } = req.params;

    const imageFields = {
      logo: "businessProfile.logo",
      cover: "publicWebsite.coverImage",
    };

    if (!imageFields[type]) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type. Use logo or cover.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
    }

    const imagePath =
      `/uploads/businesses/${req.business._id}/${req.file.filename}`;

    const updatedSettings = await SalonSettings.findOneAndUpdate(
      {
        business: req.business._id,
      },
      {
        $set: {
          [imageFields[type]]: imagePath,
        },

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

    return res.status(200).json({
      success: true,

      message:
        type === "logo"
          ? "Salon logo uploaded successfully."
          : "Website cover image uploaded successfully.",

      image: imagePath,

      settings: toFrontendSettings(
        updatedSettings,
        req.business.name
      ),
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    console.error("Settings image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload image.",
    });
  }
};
