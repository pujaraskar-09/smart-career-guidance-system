import { useState, useEffect } from "react";
import "./auth-theme.css";
import SmartCareerLogo from "./SmartCareerLogo";
import AuthWaves from "./AuthWaves";
import authLeftImg from "../../assets/auth_left_artwork_hd.png";
import { getApiBaseUrl } from "../../config";

export default function EmailVerificationScreen({ onGoToLogin, token: propToken }) {
  const [token, setToken] = useState(() => {
    if (propToken) return propToken;
    const params = new URLSearchParams(window.location.search);
    return params.get("token") || "";
  });

  const [status, setStatus] = useState("verifying"); // 'verifying' | 'success' | 'error'
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState("");
  const [resendError, setResendError] = useState("");

  // Auto-verify token on mount if token is present
  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token was found in the link. Please check the URL or request a new verification email.");
      return;
    }

    let isMounted = true;
    const verifyToken = async () => {
      const apiBase = getApiBaseUrl();
      const payload = JSON.stringify({ token: token.trim() });
      try {
        let response;
        try {
          response = await fetch(`${apiBase}/api/auth/verify-email`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
          });
        } catch (e) {
          response = await fetch("/api/auth/verify-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
          });
        }

        const data = await response.json();
        if (!isMounted) return;

        if (response.ok) {
          setStatus("success");
          setMessage(data.message || "Email verified successfully! You can now log in to your account.");
          if (data.email) setEmail(data.email);
        } else {
          setStatus("error");
          setMessage(data.message || "Verification link is invalid or has expired.");
        }
      } catch (err) {
        if (!isMounted) return;
        setStatus("error");
        setMessage("Unable to connect to the server to verify your email. Please try again later.");
      }
    };

    verifyToken();
    return () => {
      isMounted = false;
    };
  }, [token]);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setResendError("Please enter your registered email address.");
      return;
    }

    setResendLoading(true);
    setResendError("");
    setResendSuccess("");

    try {
      const apiBase = getApiBaseUrl();
      let response;
      try {
        response = await fetch(`${apiBase}/api/auth/resend-verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
      } catch (e) {
        response = await fetch("/api/auth/resend-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
      }

      const data = await response.json();
      if (response.ok) {
        setResendSuccess(data.message || "A new verification email has been sent. Please check your inbox.");
        setResendCooldown(data.cooldownSeconds || 60);
      } else {
        setResendError(data.message || "Failed to resend verification email.");
      }
    } catch (err) {
      setResendError("Unable to connect to the server. Please check your connection.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleLoginRedirect = () => {
    if (onGoToLogin) {
      onGoToLogin(email);
    } else {
      window.location.href = "/?page=login" + (email ? "&identifier=" + encodeURIComponent(email) : "");
    }
  };

  return (
    <div className="auth-viewport-root">
      <div className="stage-panel stage-active stage-auth-screen">
        {/* LEFT 58%: Persistent Artwork */}
        <aside className="auth-desktop-hero-pane">
          <img
            src={authLeftImg}
            alt="Career Guidance Illustration"
            className="desktop-hero-img-fill"
          />
        </aside>

        {/* RIGHT 42%: Verification Card */}
        <main className="auth-desktop-form-pane">
          <AuthWaves />
          <div className="auth-subscreen-track">
            <div className="auth-screen-card card-active" style={{ maxWidth: "460px", padding: "32px 36px" }}>
              {/* Header Bar */}
              <div className="auth-card-header-bar" style={{ justifyContent: "center", flexDirection: "column", alignItems: "center", marginBottom: "20px", gap: "4px" }}>
                <SmartCareerLogo size={32} />
                <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "600", letterSpacing: "0.04em" }}>
                  Smart Career Guidance System
                </span>
              </div>

              {/* Status: Verifying */}
              {status === "verifying" && (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <div style={{ display: "inline-block", width: "48px", height: "48px", border: "4px solid #fce7f3", borderTopColor: "#db2777", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "18px" }} />
                  <style>{"@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }"}</style>
                  <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                    Verifying Your Email...
                  </h2>
                  <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>
                    Please wait while we confirm your email address.
                  </p>
                </div>
              )}

              {/* Status: Success */}
              {status === "success" && (
                <div style={{ textAlign: "center", padding: "10px 0" }}>
                  <div style={{ width: "64px", height: "64px", background: "#f0fdf4", border: "2px solid #bbf7d0", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", color: "#16a34a" }}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                    Email Verified Successfully ✓
                  </h2>
                  <p style={{ fontSize: "15px", color: "#334155", lineHeight: "1.5", margin: "0 0 6px 0" }}>
                    Your email address has been verified successfully.
                  </p>
                  <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.5", marginBottom: "24px" }}>
                    Your CareerGuide account is ready to use.
                  </p>
                  <button
                    type="button"
                    className="auth-btn-primary"
                    onClick={handleLoginRedirect}
                    style={{ width: "100%", padding: "14px", fontSize: "15px", fontWeight: "600" }}
                  >
                    Continue to Login
                  </button>
                </div>
              )}

              {/* Status: Error */}
              {status === "error" && (
                <div>
                  <div style={{ textAlign: "center", marginBottom: "20px" }}>
                    <div style={{ width: "60px", height: "60px", background: "#fef2f2", border: "2px solid #fecaca", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#dc2626" }}>
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    </div>
                    <h2 style={{ fontSize: "20px", fontWeight: "700", color: "#0f172a", marginBottom: "8px" }}>
                      Verification Failed
                    </h2>
                    <p style={{ fontSize: "13px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>
                      {message}
                    </p>
                  </div>

                  {/* Resend Verification Form */}
                  <form onSubmit={handleResend} style={{ background: "#f8fafc", padding: "18px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "18px" }}>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                      Need a new verification link?
                    </label>
                    <div className="auth-input-group" style={{ marginBottom: "12px" }}>
                      <span className="auth-input-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="4" width="20" height="16" rx="2" />
                          <path d="M22 7l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                        </svg>
                      </span>
                      <input
                        type="email"
                        placeholder="Enter your registered email"
                        className="auth-input-field"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    {resendSuccess && (
                      <div className="auth-form-alert alert-success" style={{ marginBottom: "10px", fontSize: "12px" }}>
                        {resendSuccess}
                      </div>
                    )}
                    {resendError && (
                      <div className="auth-form-alert alert-error" style={{ marginBottom: "10px", fontSize: "12px" }}>
                        {resendError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={resendLoading || resendCooldown > 0}
                      className="auth-btn-primary"
                      style={{ width: "100%", padding: "10px", fontSize: "14px" }}
                    >
                      {resendLoading ? "Sending..." : resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Verification Email"}
                    </button>
                  </form>

                  <div style={{ textAlign: "center" }}>
                    <button
                      type="button"
                      onClick={handleLoginRedirect}
                      style={{ background: "none", border: "none", color: "#db2777", fontWeight: "600", fontSize: "14px", cursor: "pointer", textDecoration: "underline" }}
                    >
                      Back to Login
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
