import { useState, useEffect } from "react";
import SmartCareerLogo from "./SmartCareerLogo";
import { getApiBaseUrl } from "../../config";

export default function CreateAccountScreen({ onRegisterSuccess, onGoToLogin, onBack }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Post-registration email verification state
  const [verificationPending, setVerificationPending] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [resendError, setResendError] = useState("");

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleResend = async () => {
    if (!registeredEmail) return;
    setResendLoading(true);
    setResendMsg("");
    setResendError("");

    try {
      const apiBase = getApiBaseUrl();
      let response;
      try {
        response = await fetch(`${apiBase}/api/auth/resend-verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: registeredEmail }),
        });
      } catch (e) {
        response = await fetch("/api/auth/resend-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: registeredEmail }),
        });
      }

      const data = await response.json();
      if (response.ok) {
        setResendMsg(data.message || "A new verification email has been sent. Please check your inbox.");
        setResendCooldown(data.cooldownSeconds || 60);
      } else {
        setResendError(data.message || "Failed to resend verification email.");
      }
    } catch {
      setResendError("Unable to connect to the server. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.username.trim()) {
      setError("Please enter a username.");
      return;
    }

    if (!form.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const apiBase = getApiBaseUrl();
      let response;
      const regPayload = JSON.stringify({
        name: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      try {
        response = await fetch(`${apiBase}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: regPayload,
        });
      } catch (e) {
        response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: regPayload,
        });
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to create account. Please try again.");
        return;
      }

      if (data.requiresVerification) {
        setRegisteredEmail(data.email || form.email.trim());
        setVerificationPending(true);
        setResendCooldown(60);
      } else {
        setSuccess("Account created successfully! Redirecting to login...");
        setTimeout(() => {
          if (onRegisterSuccess) {
            onRegisterSuccess({
              username: form.username.trim(),
              email: form.email.trim(),
            });
          } else if (onGoToLogin) {
            onGoToLogin(form.email.trim() || form.username.trim());
          }
        }, 1400);
      }
    } catch (err) {
      console.error("Registration error:", err);
      setError("Unable to connect to the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // OTP verification state inside pending card
  const [enteredOtp, setEnteredOtp] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState("");

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!enteredOtp.trim() || enteredOtp.trim().length !== 6) {
      setOtpError("Please enter a valid 6-digit verification code.");
      return;
    }

    setVerifyingOtp(true);
    setOtpError("");
    setResendMsg("");

    try {
      const apiBase = getApiBaseUrl();
      let response;
      const verifyPayload = JSON.stringify({
        email: registeredEmail,
        name: form.username.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        otp: enteredOtp.trim(),
        channel: "EMAIL"
      });

      try {
        response = await fetch(`${apiBase}/api/auth/register/verify-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: verifyPayload,
        });
      } catch (err) {
        response = await fetch("/api/auth/register/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: verifyPayload,
        });
      }

      const data = await response.json();
      if (!response.ok) {
        setOtpError(data.message || "Incorrect verification code. Please check your email or request a new code.");
        return;
      }

      setResendMsg("Email verified successfully! Logging you in...");
      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess({
            token: data.token,
            email: registeredEmail,
            name: data.name,
            role: data.role
          });
        } else if (onGoToLogin) {
          onGoToLogin(registeredEmail);
        }
      }, 1200);
    } catch {
      setOtpError("Unable to verify code right now. Please check your connection.");
    } finally {
      setVerifyingOtp(false);
    }
  };

  // If verification is pending, render the registration verification card
  if (verificationPending) {
    return (
      <div className="create-account-content">
        <div className="auth-card-header-bar" style={{ justifyContent: "center", marginBottom: "16px", flexDirection: "column", alignItems: "center", gap: "6px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "24px" }}>🎯</span>
            <SmartCareerLogo size={28} />
          </div>
        </div>

        <div style={{ textAlign: "center", padding: "10px 0" }}>
          <div style={{ width: "64px", height: "64px", background: "#f0fdf4", border: "2px solid #bbf7d0", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#16a34a" }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
            Account Created Successfully ✓
          </h2>

          <p style={{ fontSize: "14px", color: "#475569", margin: "0 0 16px 0", lineHeight: "1.5" }}>
            We've sent a verification code to activate your CareerGuide account.
          </p>

          <div style={{ background: "#f8fafc", padding: "14px 16px", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "18px", textAlign: "center" }}>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 6px 0" }}>
              Sent to:
            </p>
            <p style={{ fontSize: "15px", fontWeight: "700", color: "#0f172a", margin: "0 0 10px 0", wordBreak: "break-all" }}>
              {registeredEmail}
            </p>
            <p style={{ fontSize: "12px", color: "#64748b", margin: 0, lineHeight: "1.4" }}>
              Enter the 6-digit code or click the verification link in your inbox.
            </p>
          </div>

          {resendMsg && (
            <div className="auth-form-alert alert-success" style={{ marginBottom: "14px", fontSize: "13px" }}>
              {resendMsg}
            </div>
          )}
          {resendError && (
            <div className="auth-form-alert alert-error" style={{ marginBottom: "14px", fontSize: "13px" }}>
              {resendError}
            </div>
          )}
          {otpError && (
            <div className="auth-form-alert alert-error" style={{ marginBottom: "14px", fontSize: "13px" }}>
              {otpError}
            </div>
          )}

          {/* Quick OTP Entry Form */}
          <form onSubmit={handleVerifyOtp} style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginBottom: "12px" }}>
              <input
                type="text"
                maxLength={6}
                value={enteredOtp}
                onChange={(e) => {
                  setEnteredOtp(e.target.value.replace(/\D/g, ""));
                  setOtpError("");
                }}
                placeholder="Enter 6-digit OTP"
                style={{
                  width: "100%",
                  maxWidth: "220px",
                  padding: "11px 16px",
                  fontSize: "18px",
                  fontWeight: "700",
                  letterSpacing: "4px",
                  textAlign: "center",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  outline: "none"
                }}
              />
              <button
                type="submit"
                disabled={verifyingOtp || enteredOtp.trim().length !== 6}
                className="auth-btn-primary"
                style={{
                  padding: "11px 18px",
                  fontSize: "14px",
                  fontWeight: "600",
                  borderRadius: "8px",
                  cursor: verifyingOtp || enteredOtp.trim().length !== 6 ? "not-allowed" : "pointer"
                }}
              >
                {verifyingOtp ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <button
              type="button"
              className="auth-btn-primary"
              onClick={() => onGoToLogin && onGoToLogin(registeredEmail)}
              style={{ width: "100%", padding: "12px", fontSize: "14px", fontWeight: "600", background: "transparent", border: "1px solid #cbd5e1", color: "#334155" }}
            >
              Go to Login Page
            </button>

            <button
              type="button"
              disabled={resendLoading || resendCooldown > 0}
              onClick={handleResend}
              style={{
                background: "transparent",
                border: "none",
                color: resendCooldown > 0 ? "#94a3b8" : "#db2777",
                borderRadius: "8px",
                padding: "8px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: resendCooldown > 0 ? "not-allowed" : "pointer"
              }}
            >
              {resendLoading ? "Sending..." : resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : "Didn't receive code? Resend"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-account-content">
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
        <h2 className="form-screen-title">Create Account</h2>
        <div className="form-screen-dash" />
        <p className="form-screen-subtitle">Join us and take the first step towards a brighter future.</p>
      </div>

      {/* Form Container */}
      <form className="auth-form-container" onSubmit={handleSubmit}>
        {error && (
          <div className="auth-form-alert alert-error" role="alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="auth-form-alert alert-success" role="status">
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        {/* 1. Username */}
        <div className="auth-input-card">
          <span className="input-leading-icon">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <input
            type="text"
            name="username"
            className="auth-native-input"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
            autoComplete="username"
          />
        </div>

        {/* 2. Email */}
        <div className="auth-input-card">
          <span className="input-leading-icon">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </span>
          <input
            type="email"
            name="email"
            className="auth-native-input"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            autoComplete="email"
          />
        </div>

        {/* 3. Password */}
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
            autoComplete="new-password"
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

        {/* 4. Confirm Password */}
        <div className="auth-input-card">
          <span className="input-leading-icon">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            className="auth-native-input"
            placeholder="Confirm Password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            autoComplete="new-password"
          />
          <button
            type="button"
            className="input-trailing-action"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            tabIndex="-1"
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
          >
            {showConfirmPassword ? (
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

        {/* Submit Pill CTA */}
        <button
          type="submit"
          className="auth-primary-pill-btn"
          disabled={loading}
          style={{ width: "100%", marginTop: "4px" }}
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        {/* Footer switch to Login */}
        <div className="auth-screen-footer">
          Already have an account?
          <button
            type="button"
            className="auth-inline-link"
            onClick={onGoToLogin}
          >
            Login
          </button>
        </div>
      </form>
    </div>
  );
}
