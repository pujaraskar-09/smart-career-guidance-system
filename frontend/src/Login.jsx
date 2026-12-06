import { useState, useEffect } from "react";
import { getApiBaseUrl } from "./config";

function Login({ onLogin, onRegister, onBackToAccountType }) {
  const secureFetch = async (endpoint, options = {}) => {
    const apiBase = getApiBaseUrl();
    try {
      return await fetch(`${apiBase}${endpoint}`, options);
    } catch (err) {
      return await fetch(endpoint, options);
    }
  };

  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // FORGOT PASSWORD STATE & MODAL
  // ==========================================
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: enter id, 2: verify otp, 3: reset password
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotMaskedDestination, setForgotMaskedDestination] = useState("");
  const [forgotResetToken, setForgotResetToken] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotNewPwd, setShowForgotNewPwd] = useState(false);
  const [showForgotConfirmPwd, setShowForgotConfirmPwd] = useState(false);
  const [forgotCooldown, setForgotCooldown] = useState(0);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotResending, setForgotResending] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  // Cooldown countdown timer
  useEffect(() => {
    if (forgotCooldown > 0) {
      const timer = setTimeout(() => setForgotCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [forgotCooldown]);

  const openForgotPasswordModal = () => {
    setShowForgotModal(true);
    setForgotStep(1);
    setForgotIdentifier(form.identifier.trim());
    setForgotOtp("");
    setForgotMaskedDestination("");
    setForgotResetToken("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setShowForgotNewPwd(false);
    setShowForgotConfirmPwd(false);
    setForgotError("");
    setForgotSuccess("");
    setForgotLoading(false);
    setForgotResending(false);
  };

  const closeForgotPasswordModal = () => {
    if (forgotLoading) return;
    setShowForgotModal(false);
    setForgotError("");
    setForgotSuccess("");
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await secureFetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: form.identifier.trim(),
          password: form.password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Invalid email/phone or password.");
        return;
      }

      // Save login information
      localStorage.setItem("token", data.token);
      localStorage.setItem("studentId", data.studentId);
      localStorage.setItem("studentName", data.name);
      localStorage.setItem("role", data.role);

      // Tell App that login succeeded
      if (onLogin) {
        onLogin(data);
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Request OTP for Forgot Password
  const handleRequestForgotOtp = async (e) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      setForgotError("Please enter your registered email address or phone number.");
      return;
    }

    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setForgotError(data.message || "We couldn't send the verification code right now. Please try again later.");
        return;
      }

      setForgotMaskedDestination(data.destination || forgotIdentifier.trim());
      setForgotCooldown(data.cooldownSeconds || 60);
      setForgotStep(2);
      setForgotSuccess(data.message || "If an account exists for this information, a verification code has been sent.");
    } catch (err) {
      setForgotError("Unable to connect to the server. Please check your connection.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyForgotOtp = async (e) => {
    e.preventDefault();
    if (!forgotOtp.trim() || forgotOtp.trim().length !== 6) {
      setForgotError("Please enter a valid 6-digit verification code.");
      return;
    }

    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          otp: forgotOtp.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setForgotError(data.message || "Incorrect verification code. Please try again.");
        return;
      }

      setForgotResetToken(data.resetToken);
      setForgotStep(3);
      setForgotSuccess("Code verified! Set your new password.");
    } catch (err) {
      setForgotError("Unable to connect to the server.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Resend OTP in Forgot Password
  const handleResendForgotOtp = async () => {
    if (forgotCooldown > 0 || forgotLoading || forgotResending) return;
    setForgotResending(true);
    setForgotError("");
    setForgotSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setForgotError(data.message || "Failed to resend code.");
        return;
      }

      setForgotCooldown(data.cooldownSeconds || 60);
      setForgotSuccess("Verification code sent.");
    } catch (err) {
      setForgotError("Unable to resend code right now. Please try again later.");
    } finally {
      setForgotResending(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (forgotNewPassword.length < 8) {
      setForgotError("Password must be at least 8 characters long.");
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError("Passwords do not match.");
      return;
    }

    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          resetToken: forgotResetToken,
          newPassword: forgotNewPassword,
          confirmPassword: forgotConfirmPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setForgotError(data.message || "Failed to reset password.");
        return;
      }

      setForgotSuccess("Password reset successful. Please log in with your new password.");
      setForm((prev) => ({ ...prev, identifier: forgotIdentifier.trim(), password: "" }));

      setTimeout(() => {
        closeForgotPasswordModal();
      }, 2000);
    } catch (err) {
      setForgotError("Unable to connect to the server.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🎯</div>

        <h1>Welcome Back</h1>

        <p className="auth-subtitle">Login to continue your career journey</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email or Phone</label>
            <input
              type="text"
              name="identifier"
              value={form.identifier}
              onChange={handleChange}
              placeholder="Enter email or phone"
              required
            />
          </div>

          <div className="form-group">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label>Password</label>
              <button
                type="button"
                className="link-button"
                style={{
                  fontSize: "13px",
                  color: "#db2777",
                  textDecoration: "none",
                  fontWeight: "600",
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                  padding: 0,
                }}
                onClick={openForgotPasswordModal}
              >
                Forgot Password?
              </button>
            </div>

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="primary-button auth-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {error && <div className="error-message">❌ {error}</div>}

        <p className="auth-footer">
          Don't have an account?{" "}
          <button type="button" className="link-button" onClick={onRegister}>
            Create Account
          </button>
        </p>

        {onBackToAccountType && (
          <p className="auth-footer" style={{ marginTop: "12px" }}>
            <button
              type="button"
              className="link-button"
              onClick={onBackToAccountType}
            >
              ← Choose different account type
            </button>
          </p>
        )}
      </div>

      {/* ==========================================
          FORGOT PASSWORD MODAL (OTP VERIFIED)
      ========================================== */}
      {showForgotModal && (
        <div className="security-modal-overlay" onClick={closeForgotPasswordModal}>
          <div
            className="security-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="security-modal-header">
              <div className="security-modal-title-box">
                <span className="security-modal-icon">
                  {forgotStep === 1 ? "🔑" : forgotStep === 2 ? "📱" : "🔒"}
                </span>
                <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>
                  {forgotStep === 1 && "Forgot Password"}
                  {forgotStep === 2 && "Enter Verification Code"}
                  {forgotStep === 3 && "Set New Password"}
                </h4>
              </div>
              <button
                type="button"
                className="security-modal-close"
                onClick={closeForgotPasswordModal}
                disabled={forgotLoading}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <div className="security-modal-body">
              {forgotError && (
                <div className="security-alert security-alert-error">
                  ❌ {forgotError}
                </div>
              )}
              {forgotSuccess && (
                <div className="security-alert security-alert-success">
                  ✅ {forgotSuccess}
                </div>
              )}

              {/* STEP 1: Enter Identifier */}
              {forgotStep === 1 && (
                <form onSubmit={handleRequestForgotOtp}>
                  <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 16px" }}>
                    Enter your registered email address or phone number. We'll send you a 6-digit verification code.
                  </p>

                  <div className="profile-form-group" style={{ marginBottom: "20px" }}>
                    <label className="profile-label">Email Address or Phone Number</label>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder="e.g. puja@example.com or +919876543210"
                      value={forgotIdentifier}
                      onChange={(e) => {
                        setForgotIdentifier(e.target.value);
                        setForgotError("");
                      }}
                      required
                      autoFocus
                    />
                  </div>

                  <div className="security-modal-actions">
                    <button
                      type="button"
                      className="security-btn-secondary"
                      onClick={closeForgotPasswordModal}
                      disabled={forgotLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="security-btn-primary"
                      disabled={forgotLoading}
                    >
                      {forgotLoading ? "Sending Code..." : "Send Verification Code"}
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: Verify OTP */}
              {forgotStep === 2 && (
                <form onSubmit={handleVerifyForgotOtp}>
                  <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 6px" }}>
                    If an account exists for this information, a verification code has been sent.
                  </p>
                  <p style={{ fontSize: "14px", color: "#334155", margin: "0 0 16px" }}>
                    We sent a 6-digit code to{" "}
                    <strong>{forgotMaskedDestination || forgotIdentifier}</strong>.
                  </p>

                  <div className="profile-form-group" style={{ marginBottom: "16px" }}>
                    <label className="profile-label">6-Digit Verification Code</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      className="profile-input security-otp-input"
                      placeholder="000000"
                      value={forgotOtp}
                      onChange={(e) => {
                        setForgotOtp(e.target.value.replace(/[^\d]/g, "").slice(0, 6));
                        setForgotError("");
                      }}
                      onPaste={(e) => {
                        e.preventDefault();
                        const pasted = e.clipboardData.getData("text").replace(/[^\d]/g, "").slice(0, 6);
                        if (pasted) {
                          setForgotOtp(pasted);
                          setForgotError("");
                        }
                      }}
                      autoFocus
                      required
                    />
                  </div>

                  <div className="security-resend-row" style={{ marginBottom: "20px" }}>
                    {forgotCooldown > 0 ? (
                      <span className="security-cooldown-text">
                        Resend code in <strong>{forgotCooldown}s</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="security-resend-btn"
                        onClick={handleResendForgotOtp}
                        disabled={forgotLoading || forgotResending}
                      >
                        {forgotResending ? "Sending new code..." : "Resend Code"}
                      </button>
                    )}
                  </div>

                  <div className="security-modal-actions">
                    <button
                      type="button"
                      className="security-btn-secondary"
                      onClick={() => setForgotStep(1)}
                      disabled={forgotLoading || forgotResending}
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="security-btn-primary"
                      disabled={forgotLoading || forgotResending || forgotOtp.length !== 6}
                    >
                      {forgotLoading ? "Verifying..." : "Verify Code"}
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: Set New Password */}
              {forgotStep === 3 && (
                <form onSubmit={handleResetPassword}>
                  <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 16px" }}>
                    Create a strong new password for your account.
                  </p>

                  <div className="profile-form-group" style={{ marginBottom: "16px" }}>
                    <label className="profile-label">New Password (min. 8 characters)</label>
                    <div className="security-pwd-wrap">
                      <input
                        type={showForgotNewPwd ? "text" : "password"}
                        className="profile-input"
                        placeholder="Enter new password"
                        value={forgotNewPassword}
                        onChange={(e) => {
                          setForgotNewPassword(e.target.value);
                          setForgotError("");
                        }}
                        required
                        autoFocus
                      />
                      <button
                        type="button"
                        className="security-pwd-toggle"
                        onClick={() => setShowForgotNewPwd(!showForgotNewPwd)}
                        tabIndex={-1}
                      >
                        {showForgotNewPwd ? "👁️" : "🙈"}
                      </button>
                    </div>
                  </div>

                  <div className="profile-form-group" style={{ marginBottom: "20px" }}>
                    <label className="profile-label">Confirm New Password</label>
                    <div className="security-pwd-wrap">
                      <input
                        type={showForgotConfirmPwd ? "text" : "password"}
                        className="profile-input"
                        placeholder="Re-enter new password"
                        value={forgotConfirmPassword}
                        onChange={(e) => {
                          setForgotConfirmPassword(e.target.value);
                          setForgotError("");
                        }}
                        required
                      />
                      <button
                        type="button"
                        className="security-pwd-toggle"
                        onClick={() => setShowForgotConfirmPwd(!showForgotConfirmPwd)}
                        tabIndex={-1}
                      >
                        {showForgotConfirmPwd ? "👁️" : "🙈"}
                      </button>
                    </div>
                  </div>

                  <div className="security-modal-actions">
                    <button
                      type="button"
                      className="security-btn-secondary"
                      onClick={closeForgotPasswordModal}
                      disabled={forgotLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="security-btn-primary"
                      disabled={
                        forgotLoading ||
                        forgotNewPassword.length < 8 ||
                        forgotNewPassword !== forgotConfirmPassword
                      }
                    >
                      {forgotLoading ? "Resetting..." : "Reset Password"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;