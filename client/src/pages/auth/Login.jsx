import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  Mail,
  Scissors,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Login.css";

const getRedirectPath = (currentUser) => {
  if (currentUser?.role === "super_admin") return "/super-admin";
  if (currentUser?.role === "salon_owner") return "/dashboard";
  if (currentUser?.role === "employee") return "/employee";
  return "/login";
};

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login, user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to={getRedirectPath(user)} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email address and password to continue.");
      return;
    }

    try {
      setSubmitting(true);

      // Keep the existing AuthContext login contract unchanged.
      const loggedInUser = await login(email.trim(), password);

      if (!["super_admin", "salon_owner", "employee"].includes(loggedInUser?.role)) {
        setError("This account does not have permission to access the platform.");
        return;
      }

      navigate(getRedirectPath(loggedInUser), { replace: true });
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

  if (loading) {
    return (
      <div className="login-boot-screen" role="status" aria-live="polite">
        <div className="login-boot-mark"><Scissors size={25} /></div>
        <span className="login-boot-spinner" />
        <p>Preparing your workspace</p>
      </div>
    );
  }

  return (
    <main className="login-page">
      <div className="login-backdrop-grid" aria-hidden="true" />
      <div className="login-orb login-orb-one" aria-hidden="true" />
      <div className="login-orb login-orb-two" aria-hidden="true" />

      <section className="login-showcase">
        <div className="login-showcase-inner">
          <a className="login-brand" href="/" aria-label="Salon Management System home">
            <span className="login-brand-symbol"><Scissors size={22} strokeWidth={1.8} /></span>
            <span className="login-brand-copy">
              <strong>SALON</strong>
              <small>MANAGEMENT SYSTEM</small>
            </span>
          </a>

          <div className="login-showcase-copy">
            <span className="login-overline"><i /> THE CONTROL ROOM FOR YOUR SALON</span>
            <h1>
              Your salon.
              <br />
              <span>Your rhythm.</span>
              <br />
              Your next level.
            </h1>
            <p>
              One thoughtful workspace for the people, appointments and
              details that keep your business moving.
            </p>

            <div className="login-showcase-points">
              <div><span><Check size={14} /></span> Keep every operation connected</div>
              <div><span><Check size={14} /></span> Give your team a clearer day</div>
              <div><span><Check size={14} /></span> Make confident business decisions</div>
            </div>
          </div>

          <div className="login-showcase-bottom">
            <span><Activity size={14} /> YOUR BUSINESS, IN SYNC</span>
            <span>© 2026 SALON MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="login-visual-orbit login-visual-orbit-a" aria-hidden="true" />
        <div className="login-visual-orbit login-visual-orbit-b" aria-hidden="true" />

        <div className="login-floating-panel login-floating-panel-top" aria-hidden="true">
          <span className="login-floating-icon"><Zap size={16} /></span>
          <span><strong>Everything connected</strong><small>One salon workspace</small></span>
          <i />
        </div>

        <div className="login-floating-panel login-floating-panel-bottom" aria-hidden="true">
          <span className="login-floating-icon"><ShieldCheck size={16} /></span>
          <span><strong>Secure access</strong><small>Your workspace stays yours</small></span>
        </div>
      </section>

      <section className="login-access">
        <div className="login-access-glow" aria-hidden="true" />
        <div className="login-form-shell">
          <div className="login-mobile-brand">
            <span className="login-brand-symbol"><Scissors size={21} /></span>
            <span className="login-brand-copy"><strong>SALON</strong><small>MANAGEMENT SYSTEM</small></span>
          </div>

          <div className="login-heading">
            <span className="login-heading-kicker"><Sparkles size={14} /> WELCOME BACK</span>
            <h2>Good to see you<span>.</span></h2>
            <p>Sign in to step back into your workspace.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label htmlFor="login-email">Email address</label>
              <div className="login-input-wrap">
                <Mail size={18} aria-hidden="true" />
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
                {email.trim() && <CheckCircle2 className="login-input-check" size={16} aria-hidden="true" />}
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <LockKeyhole size={18} aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={submitting}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert" aria-live="assertive">
                <span className="login-error-symbol">!</span>
                <span>{error}</span>
              </div>
            )}

            <div className="login-form-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  disabled={submitting}
                />
                <span className="login-custom-checkbox"><Check size={12} /></span>
                Remember me
              </label>

              <span className="login-recovery-note" title="Password recovery is not enabled yet">
                Need help signing in?
              </span>
            </div>

            <button className={`login-submit ${submitting ? "is-loading" : ""}`} type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="login-button-spinner" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Enter workspace</span>
                  <ArrowUpRight size={18} />
                </>
              )}
            </button>

            <div className="login-secure-note">
              <Fingerprint size={16} />
              <span>Your session is protected with secure authentication.</span>
            </div>
          </form>

          <div className="login-bottom-line">
            <span>MADE FOR THE BUSINESS OF BEAUTY</span>
            <span>V 1.0</span>
          </div>
        </div>
      </section>
    </main>
  );
}
