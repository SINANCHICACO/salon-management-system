
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, Scissors } from "lucide-react";
import "./Login.css";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    alert("Login UI is ready. Backend authentication will be connected later.");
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
          <span className="login-eyebrow">SALON MANAGEMENT PLATFORM</span>
          <h1>Manage your salon.<br />Grow your business.</h1>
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
            <p>Enter your credentials to access your dashboard.</p>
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
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />
                Remember me
              </label>
              <button type="button" className="forgot-password">
                Forgot password?
              </button>
            </div>

            <button type="submit" className="login-submit">
              Sign In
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
