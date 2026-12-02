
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

export default function Settings({
  data,
  saveSettings,
}) {
  const savedSettings = {
    ...defaultSettings,
    ...(data?.settings || {}),
  };

  const [form, setForm] = useState(savedSettings);
  const [savedSnapshot, setSavedSnapshot] = useState(
    JSON.stringify(savedSettings)
  );

  useEffect(() => {
    const latest = {
      ...defaultSettings,
      ...(data?.settings || {}),
    };

    setForm(latest);
    setSavedSnapshot(JSON.stringify(latest));
  }, [data?.settings]);

  const isDirty =
    JSON.stringify(form) !== savedSnapshot;

  const updateField = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = () => {
    if (typeof saveSettings !== "function") return;

    saveSettings(form);
    setSavedSnapshot(JSON.stringify(form));
  };

  const handleReset = () => {
    setForm({
      ...defaultSettings,
      ...(data?.settings || {}),
    });
  };

  return (
    <div className="platform-settings-page">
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
          <SettingsIcon size={23} />
        </div>
      </div>

      {/* General settings */}
      <section className="platform-settings-card">
        <div className="platform-settings-card-heading">
          <div className="platform-settings-section-icon">
            <Building2 size={20} />
          </div>
          <div>
            <h3>General Information</h3>
            <p>Basic information about your platform.</p>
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
            />
          </label>

          <label className="platform-settings-field">
            <span>Support Email Address</span>
            <div className="platform-settings-input-icon">
              <Mail size={16} />
              <input
                type="email"
                value={form.supportEmail}
                onChange={(event) =>
                  updateField("supportEmail", event.target.value)
                }
                placeholder="support@example.com"
              />
            </div>
          </label>

          <label className="platform-settings-field">
            <span>Default Trial Duration (Days)</span>
            <div className="platform-settings-input-icon">
              <Clock3 size={16} />
              <input
                type="number"
                min="0"
                max="365"
                value={form.trialDays}
                onChange={(event) =>
                  updateField(
                    "trialDays",
                    Math.max(0, Math.min(365, Number(event.target.value)))
                  )
                }
              />
            </div>
            <small>
              Applied when a new salon is assigned a trial.
            </small>
          </label>
        </div>
      </section>

      {/* Platform controls */}
      <section className="platform-settings-card">
        <div className="platform-settings-card-heading">
          <div className="platform-settings-section-icon">
            <Wrench size={20} />
          </div>
          <div>
            <h3>Platform Controls</h3>
            <p>Control platform availability and new registrations.</p>
          </div>
        </div>

        <div className="platform-settings-toggle-list">
          <div className="platform-settings-toggle-row">
            <div className="platform-settings-toggle-info">
              <div className="platform-settings-toggle-icon warning">
                <Wrench size={18} />
              </div>
              <div>
                <strong>Maintenance Mode</strong>
                <span>
                  Mark the platform as under maintenance.
                </span>
              </div>
            </div>

            <label className="platform-switch">
              <input
                type="checkbox"
                checked={form.maintenanceMode}
                onChange={(event) =>
                  updateField("maintenanceMode", event.target.checked)
                }
              />
              <span className="platform-switch-slider" />
            </label>
          </div>

          <div className="platform-settings-toggle-row">
            <div className="platform-settings-toggle-info">
              <div className="platform-settings-toggle-icon success">
                <UserPlus size={18} />
              </div>
              <div>
                <strong>Allow New Salon Registrations</strong>
                <span>
                  Allow new salons to register on the platform.
                </span>
              </div>
            </div>

            <label className="platform-switch">
              <input
                type="checkbox"
                checked={form.allowRegistrations}
                onChange={(event) =>
                  updateField("allowRegistrations", event.target.checked)
                }
              />
              <span className="platform-switch-slider" />
            </label>
          </div>
        </div>
      </section>

      {/* Notification preferences */}
      <section className="platform-settings-card">
        <div className="platform-settings-card-heading">
          <div className="platform-settings-section-icon">
            <Bell size={20} />
          </div>
          <div>
            <h3>Notification Preferences</h3>
            <p>Choose which platform notifications should be enabled.</p>
          </div>
        </div>

        <div className="platform-settings-toggle-list">
          <div className="platform-settings-toggle-row">
            <div className="platform-settings-toggle-info">
              <div className="platform-settings-toggle-icon">
                <Mail size={18} />
              </div>
              <div>
                <strong>Email Notifications</strong>
                <span>
                  Enable general platform email notifications.
                </span>
              </div>
            </div>

            <label className="platform-switch">
              <input
                type="checkbox"
                checked={form.emailNotifications}
                onChange={(event) =>
                  updateField("emailNotifications", event.target.checked)
                }
              />
              <span className="platform-switch-slider" />
            </label>
          </div>

          <div className="platform-settings-toggle-row">
            <div className="platform-settings-toggle-info">
              <div className="platform-settings-toggle-icon success">
                <CreditCard size={18} />
              </div>
              <div>
                <strong>Payment Notifications</strong>
                <span>
                  Receive notifications about payment activity.
                </span>
              </div>
            </div>

            <label className="platform-switch">
              <input
                type="checkbox"
                checked={form.paymentNotifications}
                onChange={(event) =>
                  updateField("paymentNotifications", event.target.checked)
                }
              />
              <span className="platform-switch-slider" />
            </label>
          </div>

          <div className="platform-settings-toggle-row">
            <div className="platform-settings-toggle-info">
              <div className="platform-settings-toggle-icon warning">
                <Headset size={18} />
              </div>
              <div>
                <strong>Support Notifications</strong>
                <span>
                  Receive notifications about new support tickets.
                </span>
              </div>
            </div>

            <label className="platform-switch">
              <input
                type="checkbox"
                checked={form.supportNotifications}
                onChange={(event) =>
                  updateField("supportNotifications", event.target.checked)
                }
              />
              <span className="platform-switch-slider" />
            </label>
          </div>
        </div>
      </section>

      {/* Save controls */}
      <div className="platform-settings-footer">
        <div className="platform-settings-save-info">
          <ShieldCheck size={18} />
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
            disabled={!isDirty}
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            className="platform-settings-save"
            onClick={handleSave}
            disabled={!isDirty || !form.platformName.trim()}
          >
            <Save size={16} />
            Save Settings
          </button>
        </div>
      </div>

      <div className="platform-settings-note">
        <ShieldCheck size={18} />
        <p>
          <strong>Frontend configuration:</strong> These settings are
          currently stored in browser localStorage. Maintenance mode,
          registration restrictions, and notifications will need backend
          implementation before they affect real users.
        </p>
      </div>
    </div>
  );
}
