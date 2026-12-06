import { useState, useEffect } from "react";
import "./admin-theme.css";
import adminHeroImg from "./assets/admin_brand_hero_hd.png";

function AdminRegistration({ onRegisterSuccess, onLogin, onBackToAccountType }) {
  // Step 1: Admin details, Step 2: Email OTP verification
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    adminCode: "",
  });

  const [otp, setOtp] = useState("");
  const [maskedDestination, setMaskedDestination] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    setMessage("");
    setError("");
  };

  // Step 1: Request Admin Registration OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!form.adminCode.trim()) {
      setError("Admin registration code is required.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:8081/api/auth/admin/register/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          confirmPassword: form.confirmPassword,
          adminCode: form.adminCode.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to initiate admin registration.");
        return;
      }

      setMaskedDestination(data.maskedDestination || form.email.trim());
      setCooldown(data.cooldownSeconds || 60);
      setOtp("");
      setStep(2);
      setMessage(data.message || "Verification code sent to your email address.");
    } catch (err) {
      console.error("Admin OTP Request Error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP for Step 2
  const handleResendOtp = async () => {
    if (cooldown > 0 || loading) return;
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8081/api/auth/admin/register/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          confirmPassword: form.confirmPassword,
          adminCode: form.adminCode.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to resend verification code.");
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setMessage(data.message || "New verification code sent to your email.");
    } catch (err) {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and finalize admin registration
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!otp || otp.trim().length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:8081/api/auth/admin/register/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim(),
          otp: otp.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Verification failed. Invalid or expired code.");
        return;
      }

      setMessage(data.message || "Admin account verified and created successfully!");

      // Clear form
      setForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        adminCode: "",
      });

      if (onRegisterSuccess) {
        setTimeout(() => {
          onRegisterSuccess(data);
        }, 1500);
      }
    } catch (err) {
      console.error("Admin OTP Verification Error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell admin-login-page">
      <aside className="auth-image-panel admin-brand-panel">
        <img
          src={adminHeroImg}
          alt="Smart Career Guidance - Empowering Brighter Futures"
          className="auth-hero-img"
        />
      </aside>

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
          <div className="auth-card" style={{ boxShadow: "none", border: "none", padding: 0, width: "100%", maxWidth: "100%", background: "transparent" }}>
            <div className="auth-logo">🛡️</div>

        {step === 1 ? (
          <>
            <h1>Create Admin Account</h1>
            <p className="auth-subtitle">Register authorized administrator access</p>

            <form onSubmit={handleRequestOtp}>
              <div className="form-group">
                <label htmlFor="adminName">Full Name</label>
                <input
                  id="adminName"
                  type="text"
                  name="name"
                  placeholder="Enter admin name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminEmail">Email Address</label>
                <input
                  id="adminEmail"
                  type="email"
                  name="email"
                  placeholder="Enter admin email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminPassword">Password</label>
                <input
                  id="adminPassword"
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminConfirmPassword">Confirm Password</label>
                <input
                  id="adminConfirmPassword"
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminCode">Admin Registration Code</label>
                <input
                  id="adminCode"
                  type="password"
                  name="adminCode"
                  placeholder="Enter secret admin registration code"
                  value={form.adminCode}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="primary-button auth-button"
                disabled={loading}
              >
                {loading ? "Sending Verification Code..." : "Continue to Verification →"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>Verify Admin Email</h1>
            <p className="auth-subtitle">
              We sent a 6-digit verification code to <strong>{maskedDestination}</strong>.
            </p>

            <form onSubmit={handleVerifyOtp}>
              <div className="form-group" style={{ textAlign: "center" }}>
                <label style={{ display: "block", marginBottom: "8px" }}>
                  Enter 6-Digit Verification Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^\d]/g, ""))}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasted = e.clipboardData.getData("text").replace(/[^\d]/g, "").slice(0, 6);
                    if (pasted) setOtp(pasted);
                  }}
                  autoFocus
                  style={{
                    letterSpacing: "8px",
                    textAlign: "center",
                    fontSize: "24px",
                    fontWeight: "bold",
                    padding: "12px",
                    borderRadius: "8px",
                    border: "2px solid #e2e8f0",
                    width: "220px",
                    margin: "0 auto",
                  }}
                  required
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || loading}
                  className="link-button"
                  style={{ fontSize: "14px", color: cooldown > 0 ? "#94a3b8" : "#db2777" }}
                >
                  {cooldown > 0
                    ? `Resend OTP in 00:${cooldown < 10 ? "0" : ""}${cooldown}`
                    : "Resend OTP"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError("");
                    setMessage("");
                  }}
                  className="link-button"
                  style={{ fontSize: "14px", color: "#64748b" }}
                >
                  ← Edit Details
                </button>
              </div>

              <button
                type="submit"
                className="primary-button auth-button"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify OTP & Complete Registration ✓"}
              </button>
            </form>
          </>
        )}

        {message && <div className="success-message">✅ {message}</div>}

        {error && <div className="error-message">❌ {error}</div>}

        <p className="auth-footer">
          Already have an admin account?{" "}
          <button
            type="button"
            className="link-button"
            onClick={onLogin}
          >
            Admin Login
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
        </div>
      </main>
    </div>
  );
}

export default AdminRegistration;
