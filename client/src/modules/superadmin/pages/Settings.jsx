
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Building2,
  Mail,
  Clock3,
  Wrench,
  UserPlus,
  Bell,
  CreditCard,
  Headset,
  Save,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import "./Settings.css";

const defaultSettings = {
  platformName: "Salon Management System",
  supportEmail: "support@salonmanagement.com",
  trialDays: 14,
  maintenanceMode: false,
  allowRegistrations: true,
  emailNotifications: true,
  paymentNotifications: true,
  supportNotifications: true,
};

const settingSections = [
  {
    title: "General Information",
    description: "Manage your platform identity and default configuration.",
    icon: Building2,
  },
  {
    title: "Platform Controls",
    description: "Manage platform availability and registration access.",
    icon: Wrench,
  },
  {
    title: "Notification Preferences",
    description: "Choose which platform notifications are enabled.",
    icon: Bell,
  },
];

export default function Settings({ data, saveSettings }) {
  const getSettings = () => ({
    ...defaultSettings,
    ...(data?.settings || {}),
  });

  const [form, setForm] = useState(getSettings);
  const [savedSnapshot, setSavedSnapshot] = useState(
    JSON.stringify(getSettings())
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    const latest = getSettings();

    setForm(latest);
    setSavedSnapshot(JSON.stringify(latest));
    setFeedback(null);
  }, [data?.settings]);

  const isDirty =
    JSON.stringify(form) !== savedSnapshot;

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFeedback(null);
  };

  const validateForm = () => {
    if (!form.platformName.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter a platform name.",
      });
      return false;
    }

    if (!form.supportEmail.trim()) {
      setEmailError("Support email is required.");
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(form.supportEmail.trim())) {
      setEmailError("Please enter a valid email address.");
      return false;
    }

    setEmailError("");

    if (
      !Number.isInteger(Number(form.trialDays)) ||
      Number(form.trialDays) < 0 ||
      Number(form.trialDays) > 365
    ) {
      setFeedback({
        type: "error",
        message: "Trial duration must be between 0 and 365 days.",
      });
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (saving || !isDirty) return;

    if (!validateForm()) return;

    if (typeof saveSettings !== "function") {
      setFeedback({
        type: "error",
        message: "Settings save function is not connected.",
      });
      return;
    }

    try {
      setSaving(true);
      setFeedback(null);

      const updatedSettings = {
        ...form,
        platformName: form.platformName.trim(),
        supportEmail: form.supportEmail.trim().toLowerCase(),
        trialDays: Number(form.trialDays),
      };

      await saveSettings(updatedSettings);

      setForm(updatedSettings);
      setSavedSnapshot(JSON.stringify(updatedSettings));

      setFeedback({
        type: "success",
        message: "Platform settings saved successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to save settings. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm(getSettings());
    setEmailError("");
    setFeedback({
      type: "info",
      message: "Unsaved changes have been discarded.",
    });
  };

  const notificationOptions = [
    {
      name: "emailNotifications",
      title: "Email Notifications",
      description: "Enable general platform email notifications.",
      icon: Mail,
      color: "",
    },
    {
      name: "paymentNotifications",
      title: "Payment Notifications",
      description: "Receive notifications about payment activity.",
      icon: CreditCard,
      color: "success",
    },
    {
      name: "supportNotifications",
      title: "Support Notifications",
      description: "Receive notifications about new support tickets.",
      icon: Headset,
      color: "warning",
    },
  ];

  const platformControls = [
    {
      name: "maintenanceMode",
      title: "Maintenance Mode",
      description: "Mark the platform as under maintenance.",
      icon: Wrench,
      color: "warning",
    },
    {
      name: "allowRegistrations",
      title: "Allow New Salon Registrations",
      description: "Allow new salons to register on the platform.",
      icon: UserPlus,
      color: "success",
    },
  ];

  const renderToggle = (item) => {
    const Icon = item.icon;

    return (
      <div className="platform-settings-toggle-row" key={item.name}>
        <div className="platform-settings-toggle-info">
          <div className={`platform-settings-toggle-icon ${item.color}`}>
            <Icon size={19} />
          </div>

          <div>
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </div>
        </div>

        <label className="platform-switch">
          <input
            type="checkbox"
            checked={Boolean(form[item.name])}
            onChange={(event) =>
              updateField(item.name, event.target.checked)
            }
          />

          <span className="platform-switch-slider" />
        </label>
      </div>
    );
  };

  return (
    <div className="platform-settings-page">

      {/* PAGE HEADER */}

      <div className="platform-settings-heading">
        <div>
          <span className="platform-settings-eyebrow">
            PLATFORM CONFIGURATION
          </span>

          <h2>Platform Settings</h2>

          <p>
            Manage global settings and preferences for your salon platform.
          </p>
        </div>

        <div className="platform-settings-heading-icon">
          <SettingsIcon size={24} />
        </div>
      </div>

      {/* GENERAL INFORMATION */}

      <section className="platform-settings-card">
        <div className="platform-settings-card-heading">
          <div className="platform-settings-section-icon">
            <Building2 size={20} />
          </div>

          <div>
            <h3>General Information</h3>
            <p>
              Manage your platform identity and default configuration.
            </p>
          </div>
        </div>

        <div className="platform-settings-form-grid">

          <label className="platform-settings-field">
            <span>Platform Name</span>

            <input
              type="text"
              value={form.platformName}
              onChange={(event) =>
                updateField("platformName", event.target.value)
              }
              placeholder="Enter platform name"
              maxLength={80}
            />
          </label>

          <label className="platform-settings-field">
            <span>Support Email Address</span>

            <div className="platform-settings-input-icon">
              <Mail size={17} />

              <input
                type="email"
                value={form.supportEmail}
                onChange={(event) => {
                  updateField("supportEmail", event.target.value);
                  setEmailError("");
                }}
                placeholder="support@example.com"
              />
            </div>

            {emailError && (
              <small className="platform-settings-error">
                {emailError}
              </small>
            )}
          </label>

          <label className="platform-settings-field">
            <span>Default Trial Duration</span>

            <div className="platform-settings-input-icon">
              <Clock3 size={17} />

              <input
                type="number"
                min="0"
                max="365"
                value={form.trialDays}
                onChange={(event) =>
                  updateField(
                    "trialDays",
                    event.target.value === ""
                      ? ""
                      : Math.max(
                          0,
                          Math.min(365, Number(event.target.value))
                        )
                  )
                }
              />

              <span className="platform-settings-input-suffix">
                Days
              </span>
            </div>

            <small>
              Applied when a new salon is assigned a trial.
            </small>
          </label>

        </div>
      </section>

      {/* PLATFORM CONTROLS */}

      <section className="platform-settings-card">
        <div className="platform-settings-card-heading">
          <div className="platform-settings-section-icon">
            <Wrench size={20} />
          </div>

          <div>
            <h3>Platform Controls</h3>
            <p>
              Control platform availability and new registrations.
            </p>
          </div>
        </div>

        <div className="platform-settings-toggle-list">
          {platformControls.map(renderToggle)}
        </div>
      </section>

      {/* NOTIFICATION PREFERENCES */}

      <section className="platform-settings-card">
        <div className="platform-settings-card-heading">
          <div className="platform-settings-section-icon">
            <Bell size={20} />
          </div>

          <div>
            <h3>Notification Preferences</h3>
            <p>
              Choose which platform notifications should be enabled.
            </p>
          </div>
        </div>

        <div className="platform-settings-toggle-list">
          {notificationOptions.map(renderToggle)}
        </div>
      </section>

      {/* SAVE FEEDBACK */}

      {feedback && (
        <div className={`platform-settings-feedback ${feedback.type}`}>
          {feedback.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : feedback.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <ShieldCheck size={18} />
          )}

          <span>{feedback.message}</span>
        </div>
      )}

      {/* SAVE ACTIONS */}

      <div className="platform-settings-footer">

        <div className="platform-settings-save-info">
          <ShieldCheck size={19} />

          <span>
            {isDirty
              ? "You have unsaved changes."
              : "Your settings are up to date."}
          </span>
        </div>

        <div className="platform-settings-actions">

          <button
            type="button"
            className="platform-settings-reset"
            onClick={handleReset}
            disabled={!isDirty || saving}
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            className="platform-settings-save"
            onClick={handleSave}
            disabled={!isDirty || saving}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Settings"}
          </button>

        </div>
      </div>

      {/* CONFIGURATION NOTE */}

      <div className="platform-settings-note">
        <ShieldCheck size={19} />

        <p>
          <strong>Important:</strong> Saving these preferences only updates
          the settings handled by your connected save function. Maintenance
          mode, registration restrictions and notification delivery must
          also be enforced by the backend to affect the platform globally.
        </p>
      </div>

    </div>
  );
}
