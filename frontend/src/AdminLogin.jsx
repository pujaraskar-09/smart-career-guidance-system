import { useState } from "react";
import "./admin-theme.css";
import adminHeroImg from "./assets/admin_brand_hero_hd.png";
import { getApiBaseUrl } from "./config";

export default function AdminLogin({ onLogin, onBackToAccountType }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("Please enter your admin email or username.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password: password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid credentials. Please check your admin email and password.");
        return;
      }

      if (data.role !== "ADMIN") {
        setError("Access denied. This account does not possess administrator privileges.");
        return;
      }

      // Persist authenticated admin session in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", String(data.userId));
      localStorage.setItem("adminName", data.name || "Administrator");
      localStorage.setItem("role", "ADMIN");

      if (onLogin) {
        onLogin(data);
      }
    } catch (err) {
      console.error("Admin login network failure:", err);
      setError("Unable to connect to the server. Please check your network or backend status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell admin-login-page">
      {/* =====================================================================
          LEFT 50% PANEL: ONLY THE EXISTING ILLUSTRATION IMAGE
          Everything is inside this image ("Empowering Brighter Futures",
          "Track • Guide • Support • Grow", and all artwork).
          Zero separate HTML headings, logo, or separate text.
          ===================================================================== */}
      <aside className="auth-image-panel admin-brand-panel">
        <img
          src={adminHeroImg}
          alt="Smart Career Guidance - Empowering Brighter Futures"
          className="auth-hero-img"
        />
      </aside>

      {/* =====================================================================
          RIGHT 50% PANEL: CLEAN FULL-HEIGHT WHITE LOGIN PANEL
          ===================================================================== */}
      <main className="auth-content-panel admin-login-panel">
        {onBackToAccountType && (
          <button
            type="button"
            className="admin-back-button"
            onClick={onBackToAccountType}
            title="Back to account selection"
            aria-label="Back to account selection"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
        )}

        <div className="auth-content-inner admin-login-content">
          <div className="admin-login-header">
            <h2 className="admin-login-title">Welcome Back!</h2>
            <div className="admin-title-underline" />
            <p className="admin-login-subtitle">Sign in to access the admin portal</p>
          </div>

          {error && (
            <div className="admin-login-error-alert" role="alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-login-form" noValidate>
            {/* Field 1: Admin Username or Email */}
            <div className="admin-field-group">
              <label className="admin-field-label">
                Admin Username or Email
              </label>
              <div className="admin-input-wrapper">
                <span className="admin-input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="text"
                  name="identifier"
                  autoComplete="username"
                  className="admin-form-input"
                  placeholder="Username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
              </div>
            </div>

            {/* Field 2: Password with Eye Toggle */}
            <div className="admin-field-group">
              <label className="admin-field-label">
                Password
              </label>
              <div className="admin-input-wrapper">
                <span className="admin-input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  className="admin-form-input has-toggle"
                  placeholder=""
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  required
                />
                <button
                  type="button"
                  className="admin-password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="admin-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        {/* Decorative bottom waves matching reference image */}
        <div className="admin-panel-bottom-waves" aria-hidden="true">
          <svg viewBox="0 0 600 90" preserveAspectRatio="none" className="admin-wave-svg">
            <path
              d="M0 45 C150 15, 350 75, 600 30 L600 90 L0 90 Z"
              fill="rgba(245, 235, 248, 0.65)"
            />
            <path
              d="M0 60 C200 30, 420 85, 600 50 L600 90 L0 90 Z"
              fill="rgba(253, 242, 250, 0.85)"
            />
          </svg>
        </div>
      </main>
    </div>
  );
}
