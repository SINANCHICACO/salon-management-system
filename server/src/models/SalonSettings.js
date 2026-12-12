import mongoose from "mongoose";

const salonSettingsSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      unique: true,
      index: true,
    },

    businessProfile: {
      name: { type: String, default: "" },
      owner: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      website: { type: String, default: "" },
      address: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      pinCode: { type: String, default: "" },
      description: { type: String, default: "" },
      logo: { type: String, default: "" },
    },

    hours: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        0: { enabled: false, open: "09:00", close: "20:00" },
        1: { enabled: true, open: "09:00", close: "20:00" },
        2: { enabled: true, open: "09:00", close: "20:00" },
        3: { enabled: true, open: "09:00", close: "20:00" },
        4: { enabled: true, open: "09:00", close: "20:00" },
        5: { enabled: true, open: "09:00", close: "20:00" },
        6: { enabled: true, open: "09:00", close: "20:00" },
      },
    },

    appointments: {
      slotDuration: { type: Number, default: 30 },
      bufferTime: { type: Number, default: 10 },
      advanceBookingDays: { type: Number, default: 30 },
      cancellationHours: { type: Number, default: 4 },
      allowOnlineBooking: { type: Boolean, default: true },
      allowWalkIns: { type: Boolean, default: true },
      requireConfirmation: { type: Boolean, default: false },
      preventDoubleBooking: { type: Boolean, default: true },
    },

    tax: {
      taxName: { type: String, default: "GST" },
      taxNumber: { type: String, default: "" },
      taxRate: { type: Number, default: 18 },
      pricesIncludeTax: { type: Boolean, default: false },
      enableTax: { type: Boolean, default: true },
      invoicePrefix: { type: String, default: "SAL" },
      nextInvoiceNumber: { type: Number, default: 1001 },
    },

    notifications: {
      appointmentConfirmation: { type: Boolean, default: true },
      appointmentReminder: { type: Boolean, default: true },
      cancellationAlert: { type: Boolean, default: true },
      customerBirthday: { type: Boolean, default: true },
      lowStockAlert: { type: Boolean, default: true },
      paymentNotification: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: true },
      smsNotifications: { type: Boolean, default: false },
    },

    preferences: {
      currency: { type: String, default: "INR" },
      dateFormat: { type: String, default: "DD/MM/YYYY" },
      timeFormat: { type: String, default: "12" },
      language: { type: String, default: "English" },
      theme: { type: String, default: "Light", enum: ["Light"] },
    },
  },
  { timestamps: true }
);

const SalonSettings = mongoose.model(
  "SalonSettings",
  salonSettingsSchema
);

export default SalonSettings;