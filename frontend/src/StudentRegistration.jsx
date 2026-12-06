import { useState, useEffect } from "react";
import { getApiBaseUrl } from "./config";

const COUNTRY_CODES = [
  { code: "IN", name: "India", dialCode: "+91", flag: "🇮🇳" },
  { code: "US", name: "United States", dialCode: "+1", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧" },
  { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦" },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪" },
  { code: "SG", name: "Singapore", dialCode: "+65", flag: "🇸🇬" },
  { code: "DE", name: "Germany", dialCode: "+49", flag: "🇩🇪" },
  { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷" },
  { code: "JP", name: "Japan", dialCode: "+81", flag: "🇯🇵" },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966", flag: "🇸🇦" },
  { code: "NZ", name: "New Zealand", dialCode: "+64", flag: "🇳🇿" },
];

function StudentRegistration({ onStudentAdded, onLogin, onBackToAccountType }) {
  // Step 1: Form details, Step 2: Phone OTP verification
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    email: "",
    country: COUNTRY_CODES[0],
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");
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

  const getFullPhone = () => {
    const raw = form.phone.trim().replace(/[^\d]/g, "");
    return `${form.country.dialCode}${raw}`;
  };

  // Step 1 Submit: Request Registration OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    const cleanPhone = form.phone.trim().replace(/[^\d]/g, "");
    if (cleanPhone.length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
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

    setLoading(true);
    const fullPhone = getFullPhone();

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/register/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: fullPhone,
          password: form.password,
          confirmPassword: form.confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Unable to send verification code.");
        return;
      }

      setMaskedPhone(data.maskedPhone || fullPhone);
      setCooldown(data.cooldownSeconds || 45);
      setOtp("");
      setStep(2);
      setMessage(data.message || "Verification code sent to your phone.");
    } catch (err) {
      console.error("OTP Request Error:", err);
      setError("Unable to connect to the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2 Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0 || loading) return;
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/auth/register/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: getFullPhone() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to resend code.");
        return;
      }

      setCooldown(data.cooldownSeconds || 45);
      setMessage(data.message || "New verification code sent.");
    } catch (err) {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2 Verify OTP & Create Account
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
      const res = await fetch(`${getApiBaseUrl()}/api/auth/register/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: getFullPhone(),
          password: form.password,
          confirmPassword: form.confirmPassword,
          otp: otp.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Verification failed. Invalid or expired code.");
        return;
      }

      setMessage("Account created and verified successfully!");

      // Save token and info if auto-logging in
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("studentId", data.studentId);
        localStorage.setItem("studentName", data.name);
        localStorage.setItem("role", data.role || "STUDENT");
      }

      if (onStudentAdded) {
        onStudentAdded({
          id: data.studentId,
          name: data.name,
          email: data.email,
          phone: data.phone,
          token: data.token,
        });
      }
    } catch (err) {
      console.error("Verification Error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🎯</div>

        {step === 1 ? (
          <>
            <h1>Create Your Account</h1>
            <p className="auth-subtitle">Start your personalized career journey with verified security</p>

            <form onSubmit={handleRequestOtp}>
              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="name">
                  Full Name <span style={{ color: "#e11d48" }}>*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Email Address */}
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter email address (e.g. student@gmail.com)"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              {/* Phone Number with Country Code */}
              <div className="form-group">
                <label htmlFor="phone">
                  Phone Number <span style={{ color: "#e11d48" }}>*</span>
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <select
                    style={{
                      width: "115px",
                      padding: "10px 8px",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "14px",
                      background: "#f8fafc",
                    }}
                    value={form.country.code}
                    onChange={(e) => {
                      const c = COUNTRY_CODES.find((item) => item.code === e.target.value);
                      if (c) setForm({ ...form, country: c });
                    }}
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.dialCode}
                      </option>
                    ))}
                  </select>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    placeholder="Mobile number"
                    value={form.phone}
                    onChange={handleChange}
                    style={{ flex: 1 }}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <label htmlFor="password">
                  Password <span style={{ color: "#e11d48" }}>*</span>
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirm Password <span style={{ color: "#e11d48" }}>*</span>
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </div>

              <button type="submit" className="primary-button auth-button" disabled={loading}>
                {loading ? "Sending Verification Code..." : "Create Account →"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>Verify Your Phone Number</h1>
            <p className="auth-subtitle">
              We sent a 6-digit verification code to <strong>{maskedPhone}</strong>.
            </p>

            <form onSubmit={handleVerifyOtp}>
              <div className="form-group" style={{ textAlign: "center" }}>
                <label style={{ display: "block", marginBottom: "8px" }}>Enter 6-Digit Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^\d]/g, ""))}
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

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || loading}
                  className="link-button"
                  style={{ fontSize: "14px", color: cooldown > 0 ? "#94a3b8" : "#db2777" }}
                >
                  {cooldown > 0 ? `Resend OTP in 00:${cooldown < 10 ? "0" : ""}${cooldown}` : "Resend OTP"}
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
                  ← Edit Phone / Details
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

        {/* Success message */}
        {message && <div className="success-message" style={{ marginTop: "16px" }}>✅ {message}</div>}

        {/* Error message */}
        {error && <div className="error-message" style={{ marginTop: "16px" }}>❌ {error}</div>}

        {/* Login link */}
        <p className="auth-footer" style={{ marginTop: "20px" }}>
          Already have an account?{" "}
          <button type="button" className="link-button" onClick={onLogin}>
            Login
          </button>
        </p>

        {onBackToAccountType && (
          <p className="auth-footer" style={{ marginTop: "10px" }}>
            <button type="button" className="link-button" onClick={onBackToAccountType}>
              ← Choose different account type
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

export default StudentRegistration;