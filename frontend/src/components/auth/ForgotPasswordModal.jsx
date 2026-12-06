import { useState, useEffect } from "react";
import { getApiBaseUrl } from "../../config";

export default function ForgotPasswordModal({ isOpen, onClose, initialIdentifier = "" }) {
  const [step, setStep] = useState(1); // 1: identifier, 2: verify OTP, 3: set new password, 4: success
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [otp, setOtp] = useState("");
  const [maskedDestination, setMaskedDestination] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Helper to fetch with dynamic base URL and reverse proxy fallback
  const secureFetch = async (endpoint, options = {}) => {
    const apiBase = getApiBaseUrl();
    try {
      return await fetch(`${apiBase}${endpoint}`, options);
    } catch (err) {
      return await fetch(endpoint, options);
    }
  };

  // Password requirements helper
  const hasLength = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);

  // Sync initial identifier when opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setIdentifier(initialIdentifier || "");
      setOtp("");
      setMaskedDestination("");
      setResetToken("");
      setNewPassword("");
      setConfirmPassword("");
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setError("");
      setSuccess("");
      setLoading(false);
      setResending(false);
    }
  }, [isOpen, initialIdentifier]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  if (!isOpen) return null;

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Failed to send verification code. Please try again.");
        return;
      }

      setMaskedDestination(data.destination || identifier.trim());
      setCooldown(data.cooldownSeconds || 60);
      setStep(2);
      setSuccess(data.message || "Verification code sent.");
    } catch (err) {
      setError("Unable to connect to the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim() || otp.trim().length !== 6) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          otp: otp.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Incorrect verification code. Please try again.");
        return;
      }

      setResetToken(data.resetToken);
      setStep(3);
      setSuccess("Code verified! Set your new password.");
    } catch (err) {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0 || loading || resending) return;
    setResending(true);
    setError("");
    setSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Failed to resend code.");
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setSuccess("Verification code sent.");
    } catch (err) {
      setError("Unable to resend code right now.");
    } finally {
      setResending(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await secureFetch("/api/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          resetToken,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Failed to reset password.");
        return;
      }

      // Transition to dedicated Step 4: Success confirmation screen
      setStep(4);
    } catch (err) {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="security-modal-overlay" onClick={onClose}>
      <div className="security-modal" onClick={(e) => e.stopPropagation()}>
        <div className="security-modal-header">
          <div className="security-modal-title-box">
            <span className="security-modal-icon">
              {step === 1 ? "🔑" : step === 2 ? "📨" : step === 3 ? "🔒" : "✅"}
            </span>
            <div>
              <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>
                {step === 1 && "Reset Your Password"}
                {step === 2 && "Check Your Email"}
                {step === 3 && "Reset Password"}
                {step === 4 && "Password Reset Successfully ✓"}
              </h4>
              {step === 1 && (
                <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#64748b" }}>
                  We'll send a 6-digit code to verify your identity
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            className="security-modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <div className="security-modal-body">
          {error && step !== 4 && (
            <div className="security-alert security-alert-error" style={{ marginBottom: "14px" }}>
              ❌ {error}
            </div>
          )}
          {success && step !== 4 && (
            <div className="security-alert security-alert-success" style={{ marginBottom: "14px" }}>
              ✅ {success}
            </div>
          )}

          {/* STEP 1: Enter Email / Identifier */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp}>
              <div className="profile-form-group" style={{ marginBottom: "20px" }}>
                <label className="profile-label">Email Address</label>
                <input
                  type="email"
                  className="profile-input"
                  placeholder="e.g. student@example.com"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError("");
                  }}
                  required
                  autoFocus
                />
              </div>

              <div className="security-modal-actions">
                <button
                  type="button"
                  className="security-btn-secondary"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="security-btn-primary"
                  disabled={loading || !identifier.trim()}
                >
                  {loading ? "Sending Code..." : "Send Verification Code"}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Verify OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp}>
              <p style={{ fontSize: "14px", color: "#334155", margin: "0 0 8px", lineHeight: "1.5" }}>
                We've sent a 6-digit verification code to <strong>{maskedDestination || identifier}</strong>
              </p>
              <div
                style={{
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  fontSize: "13px",
                  color: "#1e40af",
                  marginBottom: "16px",
                }}
              >
                ⏱️ <strong>Code expires in 10 minutes</strong>
              </div>

              <div className="profile-form-group" style={{ marginBottom: "16px" }}>
                <label className="profile-label">6-Digit Verification Code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  className="profile-input security-otp-input"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/[^\d]/g, "").slice(0, 6));
                    setError("");
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasted = e.clipboardData.getData("text").replace(/[^\d]/g, "").slice(0, 6);
                    if (pasted) {
                      setOtp(pasted);
                      setError("");
                    }
                  }}
                  autoFocus
                  required
                  style={{
                    letterSpacing: "0.4em",
                    textAlign: "center",
                    fontSize: "22px",
                    fontWeight: "700",
                  }}
                />
              </div>

              <div className="security-resend-row" style={{ marginBottom: "20px" }}>
                {cooldown > 0 ? (
                  <span className="security-cooldown-text" style={{ fontSize: "13px", color: "#64748b" }}>
                    Resend code in <strong>{cooldown}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="security-resend-btn"
                    onClick={handleResendOtp}
                    disabled={loading || resending}
                  >
                    {resending ? "Sending new code..." : "Resend Code"}
                  </button>
                )}
              </div>

              <div className="security-modal-actions">
                <button
                  type="button"
                  className="security-btn-secondary"
                  onClick={() => setStep(1)}
                  disabled={loading || resending}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="security-btn-primary"
                  disabled={loading || resending || otp.length !== 6}
                >
                  {loading ? "Verifying..." : "Verify Code"}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Set New Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword}>
              <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 16px" }}>
                Create a strong new password for your CareerGuide account.
              </p>

              <div className="profile-form-group" style={{ marginBottom: "14px" }}>
                <label className="profile-label">New Password</label>
                <div className="security-pwd-wrap">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    className="profile-input"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError("");
                    }}
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    className="security-pwd-toggle"
                    onClick={() => setShowNewPassword((p) => !p)}
                    tabIndex="-1"
                  >
                    {showNewPassword ? "👁️" : "🙈"}
                  </button>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  fontSize: "12px",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: "4px",
                  marginBottom: "14px",
                }}
              >
                <span style={{ color: hasLength ? "#16a34a" : "#94a3b8" }}>
                  {hasLength ? "✓" : "○"} Min 8 characters
                </span>
                <span style={{ color: hasUpper ? "#16a34a" : "#94a3b8" }}>
                  {hasUpper ? "✓" : "○"} Uppercase letter
                </span>
                <span style={{ color: hasLower ? "#16a34a" : "#94a3b8" }}>
                  {hasLower ? "✓" : "○"} Lowercase letter
                </span>
                <span style={{ color: hasNumber ? "#16a34a" : "#94a3b8" }}>
                  {hasNumber ? "✓" : "○"} At least 1 number
                </span>
                <span style={{ color: hasSpecial ? "#16a34a" : "#94a3b8" }}>
                  {hasSpecial ? "✓" : "○"} Special symbol
                </span>
              </div>

              <div className="profile-form-group" style={{ marginBottom: "20px" }}>
                <label className="profile-label">Confirm New Password</label>
                <div className="security-pwd-wrap">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className="profile-input"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="security-pwd-toggle"
                    onClick={() => setShowConfirmPassword((p) => !p)}
                    tabIndex="-1"
                  >
                    {showConfirmPassword ? "👁️" : "🙈"}
                  </button>
                </div>
                {confirmPassword && (
                  <div style={{ marginTop: "4px", fontSize: "12px" }}>
                    {newPassword === confirmPassword ? (
                      <span style={{ color: "#16a34a" }}>✓ Passwords match</span>
                    ) : (
                      <span style={{ color: "#dc2626" }}>✗ Passwords do not match</span>
                    )}
                  </div>
                )}
              </div>

              <div className="security-modal-actions">
                <button
                  type="submit"
                  className="security-btn-primary"
                  disabled={loading || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 8}
                >
                  {loading ? "Resetting Password..." : "Reset Password"}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Password Reset Successfully ✓ */}
          {step === 4 && (
            <div style={{ textAlign: "center", padding: "16px 8px 8px" }}>
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: "#ecfdf5",
                  border: "2px solid #a7f3d0",
                  color: "#059669",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "30px",
                  margin: "0 auto 16px",
                  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.15)",
                }}
              >
                ✓
              </div>
              <p
                style={{
                  fontSize: "15px",
                  color: "#334155",
                  lineHeight: "1.6",
                  marginBottom: "16px",
                }}
              >
                Your password has been updated. You can now log in with your new password.
              </p>
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  fontSize: "13px",
                  color: "#64748b",
                  marginBottom: "24px",
                }}
              >
                📧 A confirmation email has been dispatched to your registered address.
              </div>
              <button
                type="button"
                className="security-btn-primary"
                style={{ width: "100%", padding: "12px 18px", fontSize: "15px" }}
                onClick={onClose}
              >
                Continue to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
