
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Scissors,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./ChangePassword.css";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("Your new password must be different from the temporary password.");
      return;
    }

    try {
      setSubmitting(true);

      await api.patch("/auth/change-password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      const updatedUser = await refreshUser();

      setSuccess("Your password has been changed successfully.");

      if (updatedUser.role === "employee") {
        navigate("/employee", { replace: true });
      } else if (updatedUser.role === "super_admin") {
        navigate("/super-admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to change your password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="change-password-card">
        <div className="change-password-brand">
          <div className="change-password-logo">
            <Scissors size={25} />
          </div>

          <div>
            <h2>Salon</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="change-password-icon">
          <ShieldCheck size={28} />
        </div>

        <div className="change-password-heading">
          <span>ACCOUNT SECURITY</span>
          <h1>Create your new password</h1>
          <p>
            Welcome, {user?.name || "there"}! Before accessing your
            employee portal, please replace your temporary password
            with a new one.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="change-password-field">
            <label>Temporary Password</label>

            <div className="change-password-input">
              <LockKeyhole size={18} />

              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your temporary password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                aria-label={showCurrent ? "Hide password" : "Show password"}
              >
                {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="change-password-field">
            <label>New Password</label>

            <div className="change-password-input">
              <LockKeyhole size={18} />

              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create a new password"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                aria-label={showNew ? "Hide password" : "Show password"}
              >
                {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <small>Use at least 8 characters.</small>
          </div>

          <div className="change-password-field">
            <label>Confirm New Password</label>

            <div className="change-password-input">
              <LockKeyhole size={18} />

              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="change-password-message error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="change-password-message success">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="change-password-submit"
            disabled={submitting}
          >
            {submitting ? "Updating Password..." : "Update Password"}
          </button>
        </form>

        <div className="change-password-footer">
          <ShieldCheck size={15} />
          Your account is protected with secure password authentication.
        </div>
      </div>
    </div>
  );
}
