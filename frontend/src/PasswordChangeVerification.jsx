import { useState, useEffect } from "react";
import "./components/auth/auth-theme.css";
import SmartCareerLogo from "./components/auth/SmartCareerLogo";
import AuthWaves from "./components/auth/AuthWaves";
import authLeftImg from "./assets/auth_left_artwork_hd.png";
import { getApiBaseUrl } from "./config";

export default function PasswordChangeVerification({
  onGoToLogin,
  onGoToDashboard,
  onBackToCareerGuide,
  onRequestNewLink,
  token: propToken,
}) {
  const [status, setStatus] = useState("verifying"); // 'verifying' | 'success' | 'already_used' | 'expired' | 'invalid'
  const [message, setMessage] = useState("");

  const isAuthenticated = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    const rawToken = propToken || new URLSearchParams(window.location.search).get("token") || "";

    if (!rawToken || !rawToken.trim()) {
      setStatus("invalid");
      setMessage("No verification token was found in the link. Please check the link from your email.");
      return;
    }

    let isMounted = true;
    const verifyPasswordChange = async () => {
      const payload = JSON.stringify({ token: rawToken.trim() });
      const apiBase = getApiBaseUrl();

      // First attempt: direct API URL (supports mobile LAN IP & localhost)
      try {
        const response = await fetch(`${apiBase}/api/profile/change-password/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
        });

        const data = await response.json().catch(() => ({}));
        if (!isMounted) return;

        if (response.ok) {
          setStatus("success");
          setMessage(data.message || "Password Changed Successfully ✓");
          return;
        }

        const statusType = data.status || "";
        if (statusType === "ALREADY_USED" || (data.message && data.message.includes("Already Used"))) {
          setStatus("already_used");
          setMessage("Password Change Link Already Used");
        } else if (statusType === "EXPIRED" || (data.message && data.message.includes("Expired"))) {
          setStatus("expired");
          setMessage("Password Change Link Expired");
        } else {
          setStatus("invalid");
          setMessage(data.message || "Invalid Password Change Link");
        }
      } catch (primaryErr) {
        // Fallback attempt: relative /api reverse proxy via Vite dev server
        try {
          const fallbackResp = await fetch("/api/profile/change-password/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
          });

          const fbData = await fallbackResp.json().catch(() => ({}));
          if (!isMounted) return;

          if (fallbackResp.ok) {
            setStatus("success");
            setMessage(fbData.message || "Password Changed Successfully ✓");
            return;
          }

          const fbStatusType = fbData.status || "";
          if (fbStatusType === "ALREADY_USED" || (fbData.message && fbData.message.includes("Already Used"))) {
            setStatus("already_used");
            setMessage("Password Change Link Already Used");
          } else if (fbStatusType === "EXPIRED" || (fbData.message && fbData.message.includes("Expired"))) {
            setStatus("expired");
            setMessage("Password Change Link Expired");
          } else {
            setStatus("invalid");
            setMessage(fbData.message || "Invalid Password Change Link");
          }
        } catch (secondaryErr) {
          if (!isMounted) return;
          setStatus("invalid");
          setMessage("Unable to connect to the server to verify your password change. Please ensure your backend is running.");
        }
      }
    };

    verifyPasswordChange();

    return () => {
      isMounted = false;
    };
  }, [propToken]);

  // Navigation Actions
  const handleGoToDashboard = () => {
    if (isAuthenticated) {
      if (onGoToDashboard) {
        onGoToDashboard();
      } else {
        window.location.href = "/";
      }
    } else {
      if (onGoToLogin) {
        onGoToLogin();
      } else {
        window.location.href = "/?page=login";
      }
    }
  };

  const handleBackToCareerGuide = () => {
    if (onBackToCareerGuide) {
      onBackToCareerGuide();
    } else {
      window.location.href = isAuthenticated ? "/" : "/?page=welcome";
    }
  };

  const handleRequestNewLink = () => {
    if (onRequestNewLink) {
      onRequestNewLink();
    } else if (isAuthenticated) {
      window.location.href = "/";
    } else {
      if (onGoToLogin) {
        onGoToLogin();
      } else {
        window.location.href = "/?page=login";
      }
    }
  };

  return (
    <div className="auth-viewport-root">
      <style>{`
        .pcv-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .pcv-badge {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px auto;
          flex-shrink: 0;
        }
        .pcv-badge-success {
          background: #ecfdf5;
          border: 2px solid #a7f3d0;
          color: #059669;
          box-shadow: 0 6px 18px rgba(16, 185, 129, 0.16);
        }
        .pcv-badge-warning {
          background: #fffbeb;
          border: 2px solid #fde68a;
          color: #d97706;
          box-shadow: 0 6px 18px rgba(217, 119, 6, 0.14);
        }
        .pcv-badge-expired {
          background: #fff7ed;
          border: 2px solid #fed7aa;
          color: #ea580c;
          box-shadow: 0 6px 18px rgba(234, 88, 12, 0.14);
        }
        .pcv-badge-error {
          background: #fef2f2;
          border: 2px solid #fecaca;
          color: #dc2626;
          box-shadow: 0 6px 18px rgba(220, 38, 38, 0.14);
        }
        .pcv-title {
          font-size: 22px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 8px 0;
          line-height: 1.3;
          letter-spacing: -0.02em;
        }
        .pcv-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.55;
          margin: 0 0 20px 0;
          max-width: 380px;
        }
        .pcv-checklist-box {
          width: 100%;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px 18px;
          margin-bottom: 24px;
          text-align: left;
          box-sizing: border-box;
        }
        .pcv-checklist-header {
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #64748b;
          margin-bottom: 12px;
        }
        .pcv-checklist-items {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .pcv-checklist-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }
        .pcv-check-icon {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #10b981;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: bold;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .pcv-check-text {
          font-size: 13px;
          color: #334155;
          font-weight: 500;
          line-height: 1.4;
        }
        .pcv-actions {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .pcv-btn-primary {
          width: 100%;
          padding: 13px 20px;
          border-radius: 10px;
          background: linear-gradient(135deg, #db2777 0%, #be185d 100%);
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 4px 14px rgba(219, 39, 119, 0.28);
          box-sizing: border-box;
        }
        .pcv-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(219, 39, 119, 0.36);
        }
        .pcv-btn-secondary {
          width: 100%;
          padding: 12px 20px;
          border-radius: 10px;
          background: #ffffff;
          color: #475569;
          font-size: 14px;
          font-weight: 600;
          border: 1px solid #cbd5e1;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
        }
        .pcv-btn-secondary:hover {
          background: #f8fafc;
          color: #0f172a;
          border-color: #94a3b8;
        }
        @media (max-width: 640px) {
          .pcv-title {
            font-size: 19px;
          }
          .pcv-subtitle {
            font-size: 13px;
            margin-bottom: 16px;
          }
          .pcv-checklist-box {
            padding: 12px 14px;
            margin-bottom: 18px;
          }
          .pcv-check-text {
            font-size: 12px;
          }
          .pcv-btn-primary {
            padding: 12px 16px;
            font-size: 14px;
          }
          .pcv-btn-secondary {
            padding: 11px 16px;
            font-size: 13px;
          }
        }
      `}</style>

      <div className="stage-panel stage-active stage-auth-screen">
        {/* LEFT PANE: Career Guidance Visual Artwork (Hidden on mobile < 900px by CSS) */}
        <aside className="auth-desktop-hero-pane">
          <img
            src={authLeftImg}
            alt="Smart Career Guidance Artwork"
            className="desktop-hero-img-fill"
          />
        </aside>

        {/* RIGHT PANE: Password Change Verification Card */}
        <main className="auth-desktop-form-pane">
          <AuthWaves />
          <div className="auth-subscreen-track">
            <div
              className="auth-screen-card card-active"
              style={{
                maxWidth: "460px",
                width: "100%",
                padding: "32px 28px",
                boxSizing: "border-box",
                borderRadius: "16px",
              }}
            >
              {/* CareerGuide Branding Header */}
              <div
                className="auth-card-header-bar"
                style={{
                  justifyContent: "center",
                  flexDirection: "column",
                  alignItems: "center",
                  marginBottom: "22px",
                  gap: "6px",
                }}
              >
                <SmartCareerLogo size={34} />
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#94a3b8",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Password Change Verification
                </span>
              </div>

              {/* 1. STATE: VERIFYING */}
              {status === "verifying" && (
                <div className="pcv-container" style={{ padding: "16px 0" }}>
                  <div
                    style={{
                      display: "inline-block",
                      width: "50px",
                      height: "50px",
                      border: "4px solid #fce7f3",
                      borderTopColor: "#db2777",
                      borderRadius: "50%",
                      animation: "pcvSpin 1s linear infinite",
                      marginBottom: "18px",
                    }}
                  />
                  <style>{`
                    @keyframes pcvSpin {
                      0% { transform: rotate(0deg); }
                      100% { transform: rotate(360deg); }
                    }
                  `}</style>
                  <h2 className="pcv-title">Verifying your password change request...</h2>
                  <p className="pcv-subtitle">
                    Please wait while we validate your one-time verification link and secure your account credentials.
                  </p>
                </div>
              )}

              {/* 2. STATE: SUCCESS */}
              {status === "success" && (
                <div className="pcv-container">
                  <div className="pcv-badge pcv-badge-success">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 className="pcv-title">Password Changed Successfully ✓</h2>
                  <p className="pcv-subtitle">
                    Your account password has been updated securely. Your new password is now active.
                  </p>

                  {/* Security Info Checklist */}
                  <div className="pcv-checklist-box">
                    <div className="pcv-checklist-header">Security Audit Summary</div>
                    <div className="pcv-checklist-items">
                      <div className="pcv-checklist-row">
                        <span className="pcv-check-icon">✓</span>
                        <span className="pcv-check-text">Account password updated</span>
                      </div>
                      <div className="pcv-checklist-row">
                        <span className="pcv-check-icon">✓</span>
                        <span className="pcv-check-text">Old password invalidated</span>
                      </div>
                      <div className="pcv-checklist-row">
                        <span className="pcv-check-icon">✓</span>
                        <span className="pcv-check-text">Active sessions secured</span>
                      </div>
                      <div className="pcv-checklist-row">
                        <span className="pcv-check-icon">✓</span>
                        <span className="pcv-check-text">Confirmation email dispatched</span>
                      </div>
                    </div>
                  </div>

                  <div className="pcv-actions">
                    <button
                      type="button"
                      className="pcv-btn-primary"
                      onClick={handleGoToDashboard}
                    >
                      {isAuthenticated ? "Go to Dashboard" : "Go to Login"}
                    </button>
                    <button
                      type="button"
                      className="pcv-btn-secondary"
                      onClick={handleBackToCareerGuide}
                    >
                      Back to CareerGuide
                    </button>
                  </div>
                </div>
              )}

              {/* 3. STATE: EXPIRED */}
              {status === "expired" && (
                <div className="pcv-container">
                  <div className="pcv-badge pcv-badge-expired">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <h2 className="pcv-title">Password Change Link Expired</h2>
                  <p className="pcv-subtitle">
                    This link has expired (links are valid for 15 minutes). Please request a new password change from your profile.
                  </p>

                  <div className="pcv-actions">
                    <button
                      type="button"
                      className="pcv-btn-secondary"
                      onClick={handleBackToCareerGuide}
                    >
                      Back to CareerGuide
                    </button>
                  </div>
                </div>
              )}

              {/* 4. STATE: ALREADY USED */}
              {status === "already_used" && (
                <div className="pcv-container">
                  <div className="pcv-badge pcv-badge-warning">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                  </div>
                  <h2 className="pcv-title">Password Change Link Already Used</h2>
                  <p className="pcv-subtitle">
                    This password change link has already been used. If you did not make this change, please contact support immediately.
                  </p>

                  <div className="pcv-actions">
                    <button
                      type="button"
                      className="pcv-btn-primary"
                      onClick={handleGoToDashboard}
                    >
                      Go to Login
                    </button>
                    <button
                      type="button"
                      className="pcv-btn-secondary"
                      onClick={handleBackToCareerGuide}
                    >
                      Back to CareerGuide
                    </button>
                  </div>
                </div>
              )}

              {/* 5. STATE: INVALID */}
              {status === "invalid" && (
                <div className="pcv-container">
                  <div className="pcv-badge pcv-badge-error">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                  </div>
                  <h2 className="pcv-title">Invalid Password Change Link</h2>
                  <p className="pcv-subtitle">
                    This link is invalid or malformed.
                  </p>

                  <div className="pcv-actions">
                    <button
                      type="button"
                      className="pcv-btn-secondary"
                      onClick={handleBackToCareerGuide}
                    >
                      Back to CareerGuide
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
