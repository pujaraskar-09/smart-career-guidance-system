import { useState, useEffect } from "react";
import SmartCareerLogo from "./SmartCareerLogo";
import { getApiBaseUrl } from "../../config";

export default function LoginScreen({
  onLoginSuccess,
  onGoToRegister,
  onForgotPassword,
  onBack,
  initialIdentifier = "",
}) {
  const secureFetch = async (endpoint, options = {}) => {
    const apiBase = getApiBaseUrl();
    try {
      return await fetch(`${apiBase}${endpoint}`, options);
    } catch (err) {
      return await fetch(endpoint, options);
    }
  };

  const [form, setForm] = useState({
    identifier: initialIdentifier || "",
    password: "",
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendStatus, setResendStatus] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  // Load remembered identifier if exists
  useEffect(() => {
    if (!initialIdentifier) {
      const saved = localStorage.getItem("rememberedIdentifier");
      if (saved) {
        setForm((prev) => ({ ...prev, identifier: saved }));
        setRememberMe(true);
      }
    }
  }, [initialIdentifier]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setError("");
    setInfoMessage("");
  };

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleResendVerification = async () => {
    if (!unverifiedEmail) return;
    setResendStatus("Sending verification email...");
    try {
      const res = await secureFetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setResendStatus(data.message || "Verification email sent. Please check your inbox.");
        setResendCooldown(data.cooldownSeconds || 60);
      } else {
        setResendStatus(data.message || "Failed to resend email.");
      }
    } catch {
      setResendStatus("Unable to connect to server.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    const cleanIdentifier = form.identifier.trim();
    if (!cleanIdentifier) {
      setError("Please enter your email, username, or phone.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      // 1. Attempt student login
      let response = await secureFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: cleanIdentifier,
          password: form.password,
        }),
      });

      let data = await response.json().catch(() => ({}));

      // 2. If student login returned 401, check admin login fallback
      if (!response.ok) {
        try {
          const adminResp = await secureFetch("/api/auth/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              identifier: cleanIdentifier,
              password: form.password,
            }),
          });
          if (adminResp.ok) {
            const adminData = await adminResp.json().catch(() => ({}));
            data = adminData;
            response = adminResp;
          }
        } catch {
          // ignore fallback error
        }
      }

      if (!response.ok) {
        const msg = data.message || "Invalid credentials. Please check your details and try again.";
        setError(msg);
        if (msg.toLowerCase().includes("verify your email") && cleanIdentifier.includes("@")) {
          setUnverifiedEmail(cleanIdentifier);
        }
        return;
      }

      // Handle "Remember me"
      if (rememberMe) {
        localStorage.setItem("rememberedIdentifier", cleanIdentifier);
      } else {
        localStorage.removeItem("rememberedIdentifier");
      }

      // Save session info
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role || "STUDENT");

      if (data.role === "ADMIN") {
        localStorage.setItem("userId", data.userId || data.studentId);
        localStorage.setItem("adminName", data.name);
      } else {
        localStorage.setItem("studentId", data.studentId);
        localStorage.setItem("studentName", data.name);
      }

      if (onLoginSuccess) {
        onLoginSuccess(data);
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialClick = (provider) => {
    setInfoMessage(`${provider} sign-in will be available with OAuth2 in the upcoming release.`);
  };

  return (
    <div className="login-content">
      {/* Top Header Bar inside card */}
      <div className="auth-card-header-bar">
        {onBack && (
          <button
            type="button"
            className="auth-back-icon-btn"
            onClick={onBack}
            aria-label="Back to Account Selection"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
        )}
        <div className="auth-card-logo-center">
          <SmartCareerLogo size={28} />
        </div>
      </div>

      {/* Screen Title */}
      <div className="form-screen-header">
        <h2 className="form-screen-title">Welcome Back</h2>
        <div className="form-screen-dash" />
        <p className="form-screen-subtitle">Glad to see you again!</p>
      </div>

      {/* Form Area */}
      <form className="auth-form-container" onSubmit={handleSubmit}>
        {error && (
          <div className="auth-form-alert alert-error" role="alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {unverifiedEmail && (
          <div style={{ background: "#fdf2f8", border: "1px solid #fce7f3", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px", fontSize: "13px" }}>
            <span style={{ color: "#9d174d", display: "block", marginBottom: "6px" }}>Didn't receive the verification email?</span>
            {resendStatus && <div style={{ color: "#16a34a", fontSize: "12px", marginBottom: "6px" }}>{resendStatus}</div>}
            <button
              type="button"
              disabled={resendCooldown > 0}
              onClick={handleResendVerification}
              style={{ background: "none", border: "none", color: "#db2777", fontWeight: "600", fontSize: "13px", cursor: resendCooldown > 0 ? "default" : "pointer", textDecoration: "underline", padding: 0 }}
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Verification Email"}
            </button>
          </div>
        )}

        {infoMessage && (
          <div className="auth-form-alert alert-success" role="status">
            <span>ℹ️</span>
            <span>{infoMessage}</span>
          </div>
        )}

        {/* 1. Identifier Field */}
        <div className="auth-input-card">
          <span className="input-leading-icon">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </span>
          <input
            type="text"
            name="identifier"
            className="auth-native-input"
            placeholder="Email or Username"
            value={form.identifier}
            onChange={handleChange}
            required
            autoComplete="username"
          />
        </div>

        {/* 2. Password Field */}
        <div className="auth-input-card">
          <span className="input-leading-icon">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            className="auth-native-input"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />
          <button
            type="button"
            className="input-trailing-action"
            onClick={() => setShowPassword((prev) => !prev)}
            tabIndex="-1"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                <line x1="2" x2="22" y1="2" y2="22" />
              </svg>
            )}
          </button>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="auth-login-controls-row">
          <label className="remember-me-label">
            <input
              type="checkbox"
              className="custom-checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            className="forgot-pwd-link"
            onClick={() => onForgotPassword && onForgotPassword(form.identifier)}
          >
            Forgot Password?
          </button>
        </div>

        {/* Submit Pill CTA */}
        <button
          type="submit"
          className="auth-primary-pill-btn"
          disabled={loading}
          style={{ width: "100%" }}
        >
          {loading ? "Logging In..." : "Login"}
        </button>

        {/* Divider */}
        <div className="auth-or-divider">
          <span>OR</span>
        </div>

        {/* Social Logins */}
        <div className="auth-social-buttons">
          <button
            type="button"
            className="auth-social-btn"
            onClick={() => handleSocialClick("Google")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            className="auth-social-btn"
            onClick={() => handleSocialClick("Microsoft")}
          >
            <svg width="18" height="18" viewBox="0 0 21 21">
              <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
              <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
              <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
              <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
            </svg>
            <span>Continue with Microsoft</span>
          </button>
        </div>

        {/* Footer switch to create account */}
        <div className="auth-screen-footer">
          Don't have an account?
          <button
            type="button"
            className="auth-inline-link"
            onClick={onGoToRegister}
          >
            Create Account
          </button>
        </div>
      </form>
    </div>
  );
}
