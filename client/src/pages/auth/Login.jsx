
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Login.css";

// ==========================================
// ROLE REDIRECT
// ==========================================

const getRedirectPath = (currentUser) => {
  if (currentUser?.role === "super_admin") {
    return "/super-admin";
  }

  if (currentUser?.role === "salon_owner") {
    return "/dashboard";
  }

  if (currentUser?.role === "employee") {
    return "/employee";
  }

  return "/login";
};

// ==========================================
// LOGIN COMPONENT
// ==========================================

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFieldActive, setPasswordFieldActive] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const { login, user, loading } = useAuth();

  // ==========================================
  // ALREADY AUTHENTICATED
  // ==========================================

  if (!loading && user) {
    return (
      <Navigate
        to={getRedirectPath(user)}
        replace
      />
    );
  }

  // ==========================================
  // LOGIN SUBMISSION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!email.trim() || !password) {
      setError(
        "Enter your email address and password to continue."
      );
      return;
    }

    try {
      setSubmitting(true);

      const loggedInUser = await login(
        email.trim(),
        password
      );

      if (
        !(loggedInUser?.id || loggedInUser?._id) ||
        ![
          "super_admin",
          "salon_owner",
          "employee",
        ].includes(loggedInUser.role)
      ) {
        setError(
          "This account does not have permission to access the platform."
        );
        return;
      }

      navigate(getRedirectPath(loggedInUser), {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "We couldn't sign you in. Check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // SESSION RESTORATION SCREEN
  // ==========================================

  if (loading) {
    return (
      <div
        className="login-boot-screen"
        role="status"
        aria-live="polite"
      >
        <span className="login-boot-spinner" />

        <p>Preparing your workspace</p>
      </div>
    );
  }

  // ==========================================
  // LOGIN UI
  // ==========================================

  return (
    <main className="login-page">

      {/* LEFT SIDE - SALON ILLUSTRATION */}
      <section className="login-showcase">

        <div className="login-showcase-inner">

          <div
            className="login-salon-illustration"
            aria-hidden="true"
          >
            <img
              src="/salon-login-illustration.png"
              alt=""
              fetchPriority="high"
            />
          </div>

        </div>

        {/* Decorative circles */}
        <div className="login-visual-orbit login-visual-orbit-a" />
        <div className="login-visual-orbit login-visual-orbit-b" />

      </section>

      {/* RIGHT SIDE - LOGIN FORM */}
      <section className="login-access">

        <div className="login-access-glow" />

        <div className="login-form-shell">

          {/* MOBILE BRAND - NO SCISSORS ICON */}
          <div className="login-mobile-brand">
  <img
    src="/salonmanagementsystem.png"
    alt="SALON Logo"
    className="login-brand-logo"
  />

  <span className="login-brand-copy">
    <strong>SALON</strong>
    <small>MANAGEMENT SYSTEM</small>
  </span>
</div>

          {/* HEADING */}
          <div className="login-heading">

            <span className="login-heading-kicker">
              <Sparkles size={15} />
              WELCOME BACK
            </span>

            <h1>
              Good to see you again<span>.</span>
            </h1>

            <p>
              Sign in to step back into your workspace.
            </p>

          </div>

          {/* LOGIN FORM */}
          <form
            className="login-form"
            onSubmit={handleSubmit}
            noValidate
          >

            {/* EMAIL */}
            <div className="login-field">

              <label htmlFor="login-email">
                Email address
              </label>

              <div className="login-input-wrap">

                <Mail size={19} aria-hidden="true" />

                <input
                  id="login-email"
                  type="email"
                  placeholder="you@yourbusiness.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="username"
                  autoFocus
                  required
                  disabled={submitting}
                />

                {email.trim() && (
                  <CheckCircle2
                    className="login-input-check"
                    size={17}
                    aria-hidden="true"
                  />
                )}

              </div>

            </div>

            {/* PASSWORD */}
            <div className="login-field">

              <label htmlFor="login-password">
                Password
              </label>

              <div className="login-input-wrap">

                <LockKeyhole size={19} aria-hidden="true" />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="new-password"
                  readOnly={!passwordFieldActive}
                  onFocus={() => setPasswordFieldActive(true)}
                  required
                  disabled={submitting}
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  disabled={submitting}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                className="login-error"
                role="alert"
                aria-live="assertive"
              >
                <span className="login-error-symbol">!</span>
                <span>{error}</span>
              </div>
            )}

            {/* REMEMBER ME */}
            <div className="login-form-options">

              <label className="login-remember">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                  disabled={submitting}
                />

                <span className="login-custom-checkbox">
                  <Check size={12} />
                </span>

                Remember me

              </label>

              <span
                className="login-recovery-note"
                title="Password recovery is not enabled yet"
              >
                Need help signing in?
              </span>

            </div>

            {/* SUBMIT BUTTON */}
            <button
              className={`login-submit ${
                submitting ? "is-loading" : ""
              }`}
              type="submit"
              disabled={submitting}
            >

              {submitting ? (
                <>
                  <span className="login-button-spinner" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Enter workspace</span>
                  <ArrowUpRight size={19} />
                </>
              )}

            </button>

            {/* SECURITY NOTE */}
            <div className="login-secure-note">

              <Fingerprint size={17} />

              <span>
                Your session is protected with secure authentication.
              </span>

            </div>

          </form>

        </div>

      </section>

    </main>
  );
}
