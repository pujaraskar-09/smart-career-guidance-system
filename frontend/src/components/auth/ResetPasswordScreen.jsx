import { useState, useEffect } from "react";
import "./auth-theme.css";
import SmartCareerLogo from "./SmartCareerLogo";
import AuthWaves from "./AuthWaves";
import authLeftImg from "../../assets/auth_left_artwork_hd.png";
import { getApiBaseUrl } from "../../config";

export default function ResetPasswordScreen({ onGoToLogin, token: propToken }) {
  const secureFetch = async (endpoint, options = {}) => {
    const apiBase = getApiBaseUrl();
    try {
      return await fetch(`${apiBase}${endpoint}`, options);
    } catch (err) {
      return await fetch(endpoint, options);
    }
  };

  const [token, setToken] = useState(() => {
    if (propToken) return propToken;
    const params = new URLSearchParams(window.location.search);
    return params.get("token") || "";
  });

  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Validate token on mount
  useEffect(() => {
    if (!token) {
      setValidating(false);
      setTokenValid(false);
      setTokenError("No reset token provided. Please request a new password reset link.");
      return;
    }

    let isMounted = true;
    const checkToken = async () => {
      try {
        const response = await secureFetch("/api/auth/validate-reset-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: token.trim() }),
        });

        const data = await response.json().catch(() => ({}));
        if (!isMounted) return;

        if (response.ok && data.valid) {
          setTokenValid(true);
        } else {
          setTokenValid(false);
          setTokenError(data.message || "This password reset link has expired or has already been used.");
        }
      } catch (err) {
        if (!isMounted) return;
        setTokenValid(false);
        setTokenError("Unable to verify reset link. Please check your connection or request a new reset email.");
      } finally {
        if (isMounted) setValidating(false);
      }
    };

    checkToken();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await secureFetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          newPassword: newPassword,
          confirmPassword: confirmPassword,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.message || "Failed to reset password. Please try again.");
        return;
      }

      setSuccess(true);
    } catch (err) {
      setError("Unable to connect to the server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginRedirect = () => {
    if (onGoToLogin) {
      onGoToLogin();
    } else {
      window.location.href = "/?page=login";
    }
  };

  return (
    <div className="auth-viewport-root">
      <div className="stage-panel stage-active" style={{ display: "grid", gridTemplateColumns: "58% 42%" }}>
        {/* LEFT 58%: Persistent Artwork */}
        <aside className="auth-desktop-hero-pane">
          <img
            src={authLeftImg}
            alt="Career Guidance Illustration"
            className="desktop-hero-img-fill"
          />
        </aside>

        {/* RIGHT 42%: Reset Card */}
        <main className="auth-desktop-form-pane">
          <AuthWaves />
          <div className="auth-subscreen-track">
            <div className="auth-screen-card card-active" style={{ maxWidth: "460px", padding: "32px 36px" }}>
              <div className="auth-card-header-bar" style={{ justifyContent: "center", marginBottom: "20px" }}>
                <SmartCareerLogo size={32} />
              </div>

              {/* State 1: Validating Token */}
              {validating && (
                <div style={{ textAlign: "center", padding: "30px 0" }}>
                  <div style={{ display: "inline-block", width: "44px", height: "44px", border: "4px solid #fce7f3", borderTopColor: "#db2777", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }} />
                  <style>{"@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }"}</style>
                  <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>
                    Validating password reset link...
                  </p>
                </div>
              )}

              {/* State 2: Invalid/Expired Token */}
              {!validating && !tokenValid && !success && (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <div style={{ width: "60px", height: "60px", background: "#fef2f2", border: "2px solid #fecaca", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#dc2626" }}>
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                    Invalid Reset Link
                  </h2>
                  <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.5", marginBottom: "24px" }}>
                    {tokenError}
                  </p>
                  <button
                    type="button"
                    className="auth-btn-primary"
                    onClick={handleLoginRedirect}
                    style={{ width: "100%", padding: "12px", fontSize: "15px" }}
                  >
                    Back to Login
                  </button>
                </div>
              )}

              {/* State 3: Token Valid -> Reset Password Form */}
              {!validating && tokenValid && !success && (
                <div>
                  <div className="form-screen-header" style={{ marginBottom: "20px" }}>
                    <h2 className="form-screen-title">Reset Password</h2>
                    <div className="form-screen-dash" />
                    <p className="form-screen-subtitle">Create a new secure password for your account.</p>
                  </div>

                  <form className="auth-form-container" onSubmit={handleSubmit}>
                    {error && (
                      <div className="auth-form-alert alert-error" role="alert">
                        {error}
                      </div>
                    )}

                    {/* New Password */}
                    <div className="auth-input-group">
                      <label className="auth-field-label">New Password</label>
                      <div className="auth-input-wrapper">
                        <span className="auth-input-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </span>
                        <input
                          type={showNewPassword ? "text" : "password"}
                          placeholder="At least 8 characters"
                          className="auth-input-field"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          minLength={8}
                        />
                        <button
                          type="button"
                          className="auth-eye-btn"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          aria-label="Toggle password visibility"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            {showNewPassword ? (
                              <>
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                <line x1="1" y1="1" x2="23" y2="23" />
                              </>
                            ) : (
                              <>
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </>
                            )}
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="auth-input-group">
                      <label className="auth-field-label">Confirm New Password</label>
                      <div className="auth-input-wrapper">
                        <span className="auth-input-icon">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </span>
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter new password"
                          className="auth-input-field"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          minLength={8}
                        />
                        <button
                          type="button"
                          className="auth-eye-btn"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          aria-label="Toggle password visibility"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            {showConfirmPassword ? (
                              <>
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                <line x1="1" y1="1" x2="23" y2="23" />
                              </>
                            ) : (
                              <>
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </>
                            )}
                          </svg>
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="auth-btn-primary"
                      style={{ marginTop: "12px", width: "100%", padding: "14px" }}
                    >
                      {loading ? "Updating Password..." : "Update Password"}
                    </button>
                  </form>
                </div>
              )}

              {/* State 4: Reset Success */}
              {success && (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <div style={{ width: "64px", height: "64px", background: "#f0fdf4", border: "2px solid #bbf7d0", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", color: "#16a34a" }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                    Password Reset Successful!
                  </h2>
                  <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.5", marginBottom: "24px" }}>
                    Your password has been securely updated. You can now log in using your new credentials.
                  </p>
                  <button
                    type="button"
                    className="auth-btn-primary"
                    onClick={handleLoginRedirect}
                    style={{ width: "100%", padding: "14px", fontSize: "15px", fontWeight: "600" }}
                  >
                    Log In Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
