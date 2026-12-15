
import { useEffect, useState } from "react";
import { useActiveBusiness } from "../../context/ActiveBusinessContext";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Clock,
  CalendarDays,
  Receipt,
  Bell,
  UserRound,
  Globe,
  Save,
  CheckCircle,
  Upload,
  Plus,
  Copy,
  Check,
} from "lucide-react";
import {
  getSettings,
  updateSettings,
  uploadSettingsImage,
} from "../../services/settingsService";

import "./Settings.css";

const INITIAL_SETTINGS = {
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
    slotDuration: "30",
    bufferTime: "10",
    advanceBookingDays: "30",
    cancellationHours: "4",
    allowOnlineBooking: true,
    allowWalkIns: true,
    requireConfirmation: false,
    preventDoubleBooking: true,
  },

  tax: {
    taxName: "GST",
    taxNumber: "",
    taxRate: "18",
    pricesIncludeTax: false,
    enableTax: true,
    invoicePrefix: "SAL",
    nextInvoiceNumber: "1001",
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

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const TABS = [
  { id: "business", label: "Business Profile", icon: Building2 },
  { id: "hours", label: "Working Hours", icon: Clock },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "tax", label: "Tax & Invoices", icon: Receipt },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "preferences", label: "Preferences", icon: UserRound },
  { id: "publicWebsite", label: "Public Website", icon: Globe },
];

const mergeSettings = (data = {}) => ({
  business: {
    ...INITIAL_SETTINGS.business,
    ...(data.business || {}),
  },

  publicWebsite: {
  ...INITIAL_SETTINGS.publicWebsite,
  ...(data.publicWebsite || {}),
  coverImagePosition: {
    ...INITIAL_SETTINGS.publicWebsite.coverImagePosition,
    ...(data.publicWebsite?.coverImagePosition || {}),
  },
},

  hours: {
    ...INITIAL_SETTINGS.hours,
    ...(data.hours || {}),
  },

  appointments: {
    ...INITIAL_SETTINGS.appointments,
    ...(data.appointments || {}),
  },

  tax: {
    ...INITIAL_SETTINGS.tax,
    ...(data.tax || {}),
  },

  notifications: {
    ...INITIAL_SETTINGS.notifications,
    ...(data.notifications || {}),
  },

  preferences: {
    ...INITIAL_SETTINGS.preferences,
    ...(data.preferences || {}),
    theme: "Light",
  },
});

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) return imagePath;

  const apiUrl =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  const serverUrl = apiUrl.replace(/\/api\/?$/, "");

  return `${serverUrl}${imagePath}`;
};


export default function Settings() {
  const navigate = useNavigate();
  const { activeBusiness, refreshBusinesses } = useActiveBusiness();
  const [activeTab, setActiveTab] = useState("business");

  const [settings, setSettings] = useState(INITIAL_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [savedMessage, setSavedMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [websiteCopied, setWebsiteCopied] = useState(false);

  const [logoName, setLogoName] = useState("");

  const [uploadingImage, setUploadingImage] = useState("");

  // Build the public website URL from the active business slug.
  const publicWebsiteUrl = activeBusiness?.slug
    ? `${window.location.origin}/salon/${activeBusiness.slug}`
    : "";

  const handleCopyWebsite = async () => {
    if (!publicWebsiteUrl) return;

    try {
      await navigator.clipboard.writeText(publicWebsiteUrl);
      setWebsiteCopied(true);
      window.setTimeout(() => setWebsiteCopied(false), 2000);
    } catch (error) {
      setErrorMessage("Unable to copy website link. Please try again.");
    }
  };

  // Load settings from backend
  const loadSettings = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await getSettings();

      setSettings(mergeSettings(response.settings));
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Failed to load settings. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const updateField = (section, field, value) => {
    setSettings((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value,
      },
    }));

    setSavedMessage("");
    setErrorMessage("");
  };

  const updateWorkingHours = (day, field, value) => {
    setSettings((current) => ({
      ...current,
      hours: {
        ...current.hours,
        [day]: {
          ...current.hours[day],
          [field]: value,
        },
      },
    }));

    setSavedMessage("");
    setErrorMessage("");
  };

  // Save settings to backend
  const saveSettings = async (event) => {
    event.preventDefault();

    setSavedMessage("");
    setErrorMessage("");

    if (activeTab === "business") {
      const business = settings.business;

      if (
        !business.name.trim() ||
        !business.owner.trim() ||
        !business.phone.trim() ||
        !business.email.trim()
      ) {
        setErrorMessage("Please complete the required business details.");
        return;
      }

      if (!/^[0-9]{10}$/.test(business.phone)) {
        setErrorMessage("Enter a valid 10-digit phone number.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(business.email)) {
        setErrorMessage("Enter a valid email address.");
        return;
      }

      if (
        business.pinCode &&
        !/^[0-9]{6}$/.test(business.pinCode)
      ) {
        setErrorMessage("Enter a valid 6-digit PIN code.");
        return;
      }
    }

    if (activeTab === "hours") {
      for (const [day, value] of Object.entries(settings.hours)) {
        if (
          value.enabled &&
          (!value.open || !value.close || value.open >= value.close)
        ) {
          setErrorMessage(
            `${DAYS[Number(day)]}: closing time must be later than opening time.`
          );
          return;
        }
      }
    }

    if (activeTab === "tax") {
      const rate = Number(settings.tax.taxRate);

      if (
        settings.tax.enableTax &&
        (!Number.isFinite(rate) || rate < 0 || rate > 100)
      ) {
        setErrorMessage(
          "Enter a valid tax percentage between 0 and 100."
        );
        return;
      }

      if (
        !Number.isInteger(Number(settings.tax.nextInvoiceNumber)) ||
        Number(settings.tax.nextInvoiceNumber) < 1
      ) {
        setErrorMessage("Enter a valid next invoice number.");
        return;
      }

      if (!settings.tax.invoicePrefix.trim()) {
        setErrorMessage("Invoice prefix is required.");
        return;
      }
    }

    if (activeTab === "appointments") {
      const appointmentSettings = settings.appointments;

      if (
        Number(appointmentSettings.slotDuration) <= 0 ||
        Number(appointmentSettings.bufferTime) < 0 ||
        Number(appointmentSettings.advanceBookingDays) < 0 ||
        Number(appointmentSettings.cancellationHours) < 0
      ) {
        setErrorMessage("Please enter valid appointment settings.");
        return;
      }
    }

    try {
      setSaving(true);

      const response = await updateSettings(settings);

if (response.settings) {
  setSettings(mergeSettings(response.settings));
}

// Refresh the sidebar business selector after renaming
if (activeTab === "business") {
  await refreshBusinesses();
}

setSavedMessage("Settings saved successfully.");
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Unable to save settings. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  
const handleImageUpload = async (type, event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  event.target.value = "";

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setErrorMessage("Only JPG, PNG and WEBP images are allowed.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setErrorMessage("Image must be smaller than 5 MB.");
    return;
  }

  try {
    setUploadingImage(type);
    setErrorMessage("");
    setSavedMessage("");

    const response = await uploadSettingsImage(type, file);

    if (type === "logo") {
      updateField("business", "logo", response.image);
      setLogoName(file.name);
    } else {
      updateField("publicWebsite", "coverImage", response.image);
    }

    setSavedMessage(
      type === "logo"
        ? "Salon logo uploaded successfully."
        : "Website cover image uploaded successfully."
    );
  } catch (error) {
    setErrorMessage(
      getErrorMessage(error, "Image upload failed. Please try again.")
    );
  } finally {
    setUploadingImage("");
  }
};


  const renderBusiness = () => {
    const business = settings.business;

    return (
      <>
        <div className="settings-section-heading">
          <h3>Business Information</h3>
          <p>Manage your salon's identity and contact information.</p>
        </div>

        <div className="settings-logo-section">
          <div className="settings-logo-preview">
  {business.logo ? (
    <img
      src={getImageUrl(business.logo)}
      alt="Salon logo"
    />
  ) : (
    <Building2 size={30} />
  )}
</div>

          <div>
            <strong>Salon Logo</strong>
            <p>PNG, JPG or WEBP. Maximum size 2 MB.</p>

            <label className="settings-upload-btn">
              <Upload size={15} />
              Upload Logo
              <input
  type="file"
  accept="image/png,image/jpeg,image/webp"
  onChange={(event) => handleImageUpload("logo", event)}
  disabled={uploadingImage === "logo"}
/>
            </label>

            {uploadingImage === "logo" && <small>Uploading logo...</small>}
{logoName && <small>{logoName}</small>}
          </div>
        </div>

        <div className="settings-form-grid">
          <label>
            Business Name *
            <input
              value={business.name}
              onChange={(event) =>
                updateField("business", "name", event.target.value)
              }
            />
          </label>

          <label>
            Owner Name *
            <input
              value={business.owner}
              onChange={(event) =>
                updateField("business", "owner", event.target.value)
              }
            />
          </label>

          <label>
            Email Address *
            <input
              type="email"
              value={business.email}
              onChange={(event) =>
                updateField("business", "email", event.target.value)
              }
            />
          </label>

          <label>
            Phone Number *
            <input
              inputMode="numeric"
              maxLength={10}
              value={business.phone}
              onChange={(event) =>
                updateField(
                  "business",
                  "phone",
                  event.target.value.replace(/\D/g, "").slice(0, 10)
                )
              }
            />
          </label>

          <label className="settings-website-field">
            Website

            <button
              type="button"
              className="settings-website-copy"
              onClick={handleCopyWebsite}
              disabled={!publicWebsiteUrl}
              title={
                publicWebsiteUrl
                  ? "Click to copy salon website link"
                  : "Website link is unavailable until this business has a slug"
              }
            >
              <span>
                {publicWebsiteUrl || "Website link unavailable"}
              </span>

              {websiteCopied ? (
                <>
                  <Check size={18} />
                  <small>Copied!</small>
                </>
              ) : (
                <>
                  <Copy size={18} />
                  <small>Copy</small>
                </>
              )}
            </button>
          </label>

          <label>
            City
            <input
              value={business.city}
              onChange={(event) =>
                updateField("business", "city", event.target.value)
              }
            />
          </label>

          <label>
            State
            <input
              value={business.state}
              onChange={(event) =>
                updateField("business", "state", event.target.value)
              }
            />
          </label>

          <label>
            PIN Code
            <input
              maxLength={6}
              inputMode="numeric"
              value={business.pinCode}
              onChange={(event) =>
                updateField(
                  "business",
                  "pinCode",
                  event.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
            />
          </label>

          <label className="settings-full-width">
            Address
            <input
              value={business.address}
              onChange={(event) =>
                updateField("business", "address", event.target.value)
              }
            />
          </label>

          <label className="settings-full-width">
            Business Description
            <textarea
              rows="3"
              value={business.description}
              onChange={(event) =>
                updateField("business", "description", event.target.value)
              }
            />
          </label>
        </div>
      </>
    );
  };

  const renderHours = () => (
    <>
      <div className="settings-section-heading">
        <h3>Salon Working Hours</h3>
        <p>Set the opening and closing time for each day.</p>
      </div>

      <div className="settings-hours-list">
        {DAYS.map((day, index) => {
          const value = settings.hours[index];

          return (
            <div className="settings-hour-row" key={day}>
              <div className="settings-day-info">
                <strong>{day}</strong>
                <span>{value.enabled ? "Open" : "Closed"}</span>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  checked={value.enabled}
                  onChange={(event) =>
                    updateWorkingHours(index, "enabled", event.target.checked)
                  }
                />
                <span />
              </label>

              {value.enabled ? (
                <div className="settings-time-fields">
                  <label>
                    <span>Opening</span>
                    <input
                      type="time"
                      value={value.open}
                      onChange={(event) =>
                        updateWorkingHours(index, "open", event.target.value)
                      }
                    />
                  </label>

                  <label>
                    <span>Closing</span>
                    <input
                      type="time"
                      value={value.close}
                      onChange={(event) =>
                        updateWorkingHours(index, "close", event.target.value)
                      }
                    />
                  </label>
                </div>
              ) : (
                <span className="settings-closed-label">
                  Closed for the day
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );

  const renderAppointments = () => {
    const value = settings.appointments;

    return (
      <>
        <div className="settings-section-heading">
          <h3>Appointment Rules</h3>
          <p>
            Configure booking duration, availability and cancellation rules.
          </p>
        </div>

        <div className="settings-form-grid">
          <label>
            Appointment Slot Duration
            <select
              value={value.slotDuration}
              onChange={(event) =>
                updateField("appointments", "slotDuration", event.target.value)
              }
            >
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes</option>
              <option value="45">45 Minutes</option>
              <option value="60">60 Minutes</option>
            </select>
          </label>

          <label>
            Buffer Between Appointments
            <select
              value={value.bufferTime}
              onChange={(event) =>
                updateField("appointments", "bufferTime", event.target.value)
              }
            >
              <option value="0">No Buffer</option>
              <option value="5">5 Minutes</option>
              <option value="10">10 Minutes</option>
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes</option>
            </select>
          </label>

          <label>
            Advance Booking Limit
            <select
              value={value.advanceBookingDays}
              onChange={(event) =>
                updateField(
                  "appointments",
                  "advanceBookingDays",
                  event.target.value
                )
              }
            >
              <option value="7">7 Days</option>
              <option value="15">15 Days</option>
              <option value="30">30 Days</option>
              <option value="60">60 Days</option>
              <option value="90">90 Days</option>
            </select>
          </label>

          <label>
            Cancellation Notice
            <select
              value={value.cancellationHours}
              onChange={(event) =>
                updateField(
                  "appointments",
                  "cancellationHours",
                  event.target.value
                )
              }
            >
              <option value="0">No Restriction</option>
              <option value="2">2 Hours</option>
              <option value="4">4 Hours</option>
              <option value="12">12 Hours</option>
              <option value="24">24 Hours</option>
            </select>
          </label>
        </div>

        <div className="settings-section-heading settings-toggle-heading">
          <h3>Booking Options</h3>
          <p>Enable or disable different booking behaviours.</p>
        </div>

        <div className="settings-toggle-list">
          {[
            [
              "allowOnlineBooking",
              "Allow Online Booking",
              "Customers can book appointments online.",
            ],
            [
              "allowWalkIns",
              "Allow Walk-ins",
              "Allow receptionists to create walk-in appointments.",
            ],
            [
              "requireConfirmation",
              "Require Appointment Confirmation",
              "Appointments require manual confirmation.",
            ],
            [
              "preventDoubleBooking",
              "Prevent Double Booking",
              "Prevent overlapping appointments for employees.",
            ],
          ].map(([key, title, description]) => (
            <div className="settings-toggle-row" key={key}>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  checked={value[key]}
                  onChange={(event) =>
                    updateField("appointments", key, event.target.checked)
                  }
                />
                <span />
              </label>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderTax = () => {
    const value = settings.tax;

    return (
      <>
        <div className="settings-section-heading">
          <h3>Tax Configuration</h3>
          <p>Configure GST and invoice numbering preferences.</p>
        </div>

        <div className="settings-toggle-row settings-tax-toggle">
          <div>
            <strong>Enable Tax</strong>
            <p>Apply tax settings to applicable bills.</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={value.enableTax}
              onChange={(event) =>
                updateField("tax", "enableTax", event.target.checked)
              }
            />
            <span />
          </label>
        </div>

        <div className="settings-form-grid">
          <label>
            Tax Name
            <select
              value={value.taxName}
              onChange={(event) =>
                updateField("tax", "taxName", event.target.value)
              }
            >
              <option>GST</option>
              <option>VAT</option>
              <option>Other</option>
            </select>
          </label>

          <label>
            Tax Registration Number
            <input
              value={value.taxNumber}
              onChange={(event) =>
                updateField("tax", "taxNumber", event.target.value)
              }
              placeholder="Enter registration number"
            />
          </label>

          <label>
            Tax Rate (%)
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              disabled={!value.enableTax}
              value={value.taxRate}
              onChange={(event) =>
                updateField("tax", "taxRate", event.target.value)
              }
            />
          </label>

          <label>
            Invoice Prefix
            <input
              value={value.invoicePrefix}
              onChange={(event) =>
                updateField("tax", "invoicePrefix", event.target.value)
              }
            />
          </label>

          <label>
            Next Invoice Number
            <input
              inputMode="numeric"
              value={value.nextInvoiceNumber}
              onChange={(event) =>
                updateField("tax", "nextInvoiceNumber", event.target.value)
              }
            />
          </label>
        </div>

        <div className="settings-toggle-row settings-tax-toggle">
          <div>
            <strong>Prices Include Tax</strong>
            <p>Consider product and service prices as tax-inclusive.</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={value.pricesIncludeTax}
              onChange={(event) =>
                updateField("tax", "pricesIncludeTax", event.target.checked)
              }
            />
            <span />
          </label>
        </div>

        <div className="settings-info-note">
          Tax values are configuration fields only. Actual tax calculation and
          invoice generation will be connected to POS/Billing later.
        </div>
      </>
    );
  };

  const renderNotifications = () => {
    const value = settings.notifications;

    const options = [
      [
        "appointmentConfirmation",
        "Appointment Confirmation",
        "Notify customers when an appointment is confirmed.",
      ],
      [
        "appointmentReminder",
        "Appointment Reminder",
        "Send reminders before scheduled appointments.",
      ],
      [
        "cancellationAlert",
        "Cancellation Alerts",
        "Notify staff about cancelled appointments.",
      ],
      [
        "customerBirthday",
        "Customer Birthday",
        "Remind staff about customer birthdays.",
      ],
      [
        "lowStockAlert",
        "Low Stock Alerts",
        "Notify managers when inventory is running low.",
      ],
      [
        "paymentNotification",
        "Payment Notifications",
        "Notify staff when payments are recorded.",
      ],
      [
        "emailNotifications",
        "Email Notifications",
        "Enable email notification delivery.",
      ],
      [
        "smsNotifications",
        "SMS Notifications",
        "Enable SMS notification delivery.",
      ],
    ];

    return (
      <>
        <div className="settings-section-heading">
          <h3>Notification Preferences</h3>
          <p>Choose which notifications your salon should receive.</p>
        </div>

        <div className="settings-toggle-list">
          {options.map(([key, title, description]) => (
            <div className="settings-toggle-row" key={key}>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  checked={value[key]}
                  onChange={(event) =>
                    updateField("notifications", key, event.target.checked)
                  }
                />
                <span />
              </label>
            </div>
          ))}
        </div>

        <div className="settings-info-note">
          These are preference settings. Email and SMS delivery will require
          notification services when the backend is implemented.
        </div>
      </>
    );
  };

  const renderPreferences = () => {
    const value = settings.preferences;

    return (
      <>
        <div className="settings-section-heading">
          <h3>Application Preferences</h3>
          <p>Set your preferred regional and display options.</p>
        </div>

        <div className="settings-form-grid">
          <label>
            Currency
            <select
              value={value.currency}
              onChange={(event) =>
                updateField("preferences", "currency", event.target.value)
              }
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="AED">UAE Dirham (د.إ)</option>
              <option value="GBP">British Pound (£)</option>
            </select>
          </label>

          <label>
            Date Format
            <select
              value={value.dateFormat}
              onChange={(event) =>
                updateField("preferences", "dateFormat", event.target.value)
              }
            >
              <option>DD/MM/YYYY</option>
              <option>MM/DD/YYYY</option>
              <option>YYYY-MM-DD</option>
            </select>
          </label>

          <label>
            Time Format
            <select
              value={value.timeFormat}
              onChange={(event) =>
                updateField("preferences", "timeFormat", event.target.value)
              }
            >
              <option value="12">12-hour clock</option>
              <option value="24">24-hour clock</option>
            </select>
          </label>

          <label>
            Language
            <select
              value={value.language}
              onChange={(event) =>
                updateField("preferences", "language", event.target.value)
              }
            >
              <option>English</option>
              <option>Malayalam</option>
              <option>Hindi</option>
              <option>Kannada</option>
            </select>
          </label>

          <label>
            Theme
            <select value="Light" disabled>
              <option>Light</option>
            </select>
            <small>Only the light theme is currently available.</small>
          </label>
        </div>
      </>
    );
  };

  // Public Website Settings
  const renderPublicWebsite = () => {
    const website = settings.publicWebsite;

    return (
      <>
        <div className="settings-section-heading">
          <h3>Public Website</h3>
          <p>
            Manage the information displayed on your salon's individual
            public website.
          </p>
        </div>

        <div className="public-website-status">
          <div>
            <strong>Publish Website</strong>
            <p>
              Allow customers to view your salon website publicly.
            </p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={website.enabled}
              onChange={(event) =>
                updateField(
                  "publicWebsite",
                  "enabled",
                  event.target.checked
                )
              }
            />
            <span />
          </label>
        </div>

        <div className="settings-form-grid">
          <label className="settings-full-width">
            Website Tagline
            <input
              type="text"
              placeholder="Example: Your beauty, our passion"
              value={website.tagline}
              onChange={(event) =>
                updateField(
                  "publicWebsite",
                  "tagline",
                  event.target.value
                )
              }
            />
          </label>

          <label className="settings-full-width">
            Website Description
            <textarea
              rows={5}
              placeholder="Tell customers about your salon, your experience and what makes it special..."
              value={website.description}
              onChange={(event) =>
                updateField(
                  "publicWebsite",
                  "description",
                  event.target.value
                )
              }
            />
          </label>

          <div className="settings-full-width cover-image-field">
            <strong>Cover Image</strong>

            <label className="settings-upload-btn">
              <Upload size={15} />
              {uploadingImage === "cover"
                ? "Uploading Cover..."
                : "Choose Cover Image"}

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => handleImageUpload("cover", event)}
                disabled={uploadingImage === "cover"}
              />
            </label>

            <small>
              Choose a JPG, PNG or WEBP image. Maximum size 5 MB.
            </small>

            {website.coverImage && (
              <>
                <div
                  className="settings-cover-preview"
                  onPointerDown={(event) => {
                    const element = event.currentTarget;
                    element.setPointerCapture(event.pointerId);

                    element.dataset.startX = String(event.clientX);
                    element.dataset.startY = String(event.clientY);
                    element.dataset.positionX = String(
                      website.coverImagePosition?.x ?? 50
                    );
                    element.dataset.positionY = String(
                      website.coverImagePosition?.y ?? 50
                    );
                  }}
                  onPointerMove={(event) => {
                    const element = event.currentTarget;

                    if (!element.hasPointerCapture(event.pointerId)) return;

                    const rect = element.getBoundingClientRect();
                    const deltaX =
                      event.clientX - Number(element.dataset.startX);
                    const deltaY =
                      event.clientY - Number(element.dataset.startY);

                    const x = Math.max(
                      0,
                      Math.min(
                        100,
                        Number(element.dataset.positionX) -
                          (deltaX / rect.width) * 100
                      )
                    );

                    const y = Math.max(
                      0,
                      Math.min(
                        100,
                        Number(element.dataset.positionY) -
                          (deltaY / rect.height) * 100
                      )
                    );

                    updateField("publicWebsite", "coverImagePosition", {
                      ...website.coverImagePosition,
                      x,
                      y,
                    });
                  }}
                  onWheel={(event) => {
                    event.preventDefault();

                    const currentZoom =
                      website.coverImagePosition?.zoom ?? 100;

                    const zoom = Math.max(
                      100,
                      Math.min(
                        160,
                        currentZoom + (event.deltaY < 0 ? 5 : -5)
                      )
                    );

                    updateField("publicWebsite", "coverImagePosition", {
                      ...website.coverImagePosition,
                      zoom,
                    });
                  }}
                >
                  <img
                    src={getImageUrl(website.coverImage)}
                    alt="Salon website cover"
                    draggable="false"
                    style={{
                      objectPosition: `${
                        website.coverImagePosition?.x ?? 50
                      }% ${website.coverImagePosition?.y ?? 50}%`,
                      transform: `scale(${
                        (website.coverImagePosition?.zoom ?? 100) / 100
                      })`,
                    }}
                  />
                </div>

                <div className="cover-position-controls">
                  <div className="cover-position-heading">
                    <strong>Adjust Cover Image</strong>

                    <button
                      type="button"
                      onClick={() =>
                        updateField("publicWebsite", "coverImagePosition", {
                          x: 50,
                          y: 50,
                          zoom: 100,
                        })
                      }
                    >
                      Reset
                    </button>
                  </div>

                  <small>
                    Hold and drag the image to reposition it. Scroll up to
                    zoom in and scroll down to zoom out. Click Save Changes
                    to apply it to your public website.
                  </small>
                </div>
              </>
            )}
          </div>

          <label>
            WhatsApp Number
            <input
              type="tel"
              placeholder="Mobile number with country code"
              value={website.whatsapp}
              onChange={(event) =>
                updateField(
                  "publicWebsite",
                  "whatsapp",
                  event.target.value.replace(/\D/g, "").slice(0, 15)
                )
              }
            />
          </label>

          <label>
            Instagram URL
            <input
              type="url"
              placeholder="https://instagram.com/your-salon"
              value={website.instagram}
              onChange={(event) =>
                updateField(
                  "publicWebsite",
                  "instagram",
                  event.target.value
                )
              }
            />
          </label>

          <label className="settings-full-width">
            Facebook URL
            <input
              type="url"
              placeholder="https://facebook.com/your-salon"
              value={website.facebook}
              onChange={(event) =>
                updateField(
                  "publicWebsite",
                  "facebook",
                  event.target.value
                )
              }
            />
          </label>
        </div>

        <div className="settings-info-note">
          <Globe size={17} />
          <span>
            Your website will use the shared salon website template.
            The details you save here will appear on your individual
            business website.
          </span>
        </div>
      </>
    );
  };

  const content = {
    business: renderBusiness,
    hours: renderHours,
    appointments: renderAppointments,
    tax: renderTax,
    notifications: renderNotifications,
    preferences: renderPreferences,
    publicWebsite: renderPublicWebsite,
  };

  if (loading) {
    return (
      <div className="settings-page">
        <div className="page-breadcrumb">
          <span>Configuration</span>
          <span className="breadcrumb-separator">/</span>
          <span className="current">Settings</span>
        </div>

        <div className="settings-page-header">
          <div>
            <h1>Settings</h1>
            <p>Loading your salon settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="page-breadcrumb">
        <span>Configuration</span>
        <span className="breadcrumb-separator">/</span>
        <span className="current">Settings</span>
      </div>

      <div className="settings-page-header">
        <div>
          <h1>Settings</h1>
          <p>Configure your salon and application preferences.</p>
        </div>

        <button
          type="button"
          className="settings-add-business-btn"
          onClick={() => navigate("/register-business")}
        >
          <Plus size={17} />
          Add Business
        </button>
      </div>

      {errorMessage && (
        <div className="settings-form-error">
          {errorMessage}
          <button type="button" onClick={loadSettings}>
            Reload
          </button>
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <span className="settings-sidebar-heading">
            GENERAL SETTINGS
          </span>

          {TABS.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSavedMessage("");
                  setErrorMessage("");
                }}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </aside>

        <form className="settings-main" onSubmit={saveSettings}>
          <div className="settings-main-content">
            {content[activeTab]()}
          </div>

          <div className="settings-footer">
            <div className="settings-save-message">
              {savedMessage && (
                <>
                  <CheckCircle size={16} />
                  {savedMessage}
                </>
              )}
            </div>

            <button
              type="submit"
              className="settings-save-btn"
              disabled={saving}
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
