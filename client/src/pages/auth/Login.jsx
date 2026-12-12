
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Scissors,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Login.css";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login, user, loading } = useAuth();

const getRedirectPath = (currentUser) => {
  if (currentUser.role === "super_admin") {
    return "/super-admin";
  }

  if (currentUser.role === "salon_owner") {
    return "/";
  }

  if (currentUser.role === "employee") {
    return "/employee";
  }

  return "/login";
};

  // Redirect already logged-in users
  if (!loading && user) {
    return (
      <Navigate
        to={getRedirectPath(user)}
        replace
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);

      const loggedInUser = await login(
        email.trim(),
        password
      );

      if (
        !["super_admin", "salon_owner", "employee"].includes(
          loggedInUser.role
        )
      ) {
        setError("Your account does not have a valid role.");
        return;
      }

      navigate(getRedirectPath(loggedInUser), {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to log in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand-panel">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Scissors size={25} />
          </div>
          <div>
            <h2>Salon</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="login-brand-content">
          <span className="login-eyebrow">
            SALON MANAGEMENT PLATFORM
          </span>

          <h1>
            Manage your salon.
            <br />
            Grow your business.
          </h1>

          <p>
            One platform to manage appointments, customers, employees,
            billing, inventory and your entire salon operation.
          </p>

          <div className="login-feature-list">
            <div>✓ Complete salon management</div>
            <div>✓ Customer relationship management</div>
            <div>✓ Business reports and analytics</div>
          </div>
        </div>

        <span className="login-copyright">
          © 2026 Salon Management System
        </span>
      </div>

      <div className="login-form-panel">
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <div className="login-brand-icon">
              <Scissors size={23} />
            </div>
            <div>
              <h2>Salon</h2>
              <span>MANAGEMENT SYSTEM</span>
            </div>
          </div>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h1>Sign in to your account</h1>
            <p>
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label>Email Address</label>

              <div className="login-input-wrapper">
                <Mail size={18} />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label>Password</label>

              <div className="login-input-wrapper">
                <LockKeyhole size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  color: "#d04b4b",
                  fontSize: "13px",
                  marginTop: "10px",
                }}
              >
                {error}
              </div>
            )}

            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />
                Remember me
              </label>

              <button
                type="button"
                className="forgot-password"
                disabled
                title="Password recovery will be added later"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={submitting || loading}
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="login-footer">
            Secure access to your salon management platform.
          </p>
        </div>
      </div>
    </div>
  );
}
