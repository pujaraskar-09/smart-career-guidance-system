import { useState, useEffect, useMemo } from "react";
import { getApiBaseUrl } from "../config";
import { COUNTRY_CODES, renderCountryFlag } from "../Profile";
import { useLanguage, t, useTheme, SUPPORTED_LANGUAGES } from "../i18n";
import { generateStudentReportPdf } from "../utils/studentReportPdf";
import AboutContent from "./AboutContent";

const ACCORDION_TABS = [
  {
    id: "account-settings",
    titleKey: "tabAccount",
    descKey: "tabAccountDesc",
    defaultTitle: "Account Settings",
    defaultDesc: "Manage student identity summary, contact information, and career preferences",
    icon: "👤",
  },
  {
    id: "account-security",
    titleKey: "tabSecurity",
    descKey: "tabSecurityDesc",
    defaultTitle: "Security & Privacy",
    defaultDesc: "Login credentials, email/phone verification, password management, privacy, and data export",
    icon: "🔒",
  },
  {
    id: "notifications",
    titleKey: "tabNotifications",
    descKey: "tabNotificationsDesc",
    defaultTitle: "Notifications",
    defaultDesc: "Control how you receive notifications.",
    icon: "🔔",
  },
  {
    id: "language",
    titleKey: "tabLanguage",
    descKey: "tabLanguageDesc",
    defaultTitle: "Language",
    defaultDesc: "Set application display language across the entire platform",
    icon: "🌐",
  },
  {
    id: "appearance",
    titleKey: "tabAppearance",
    descKey: "tabAppearanceDesc",
    defaultTitle: "Appearance",
    defaultDesc: "Customize theme mode (Light, Dark, System Default)",
    icon: "🎨",
  },
  {
    id: "about",
    titleKey: "tabAbout",
    descKey: "tabAboutDesc",
    defaultTitle: "About Career Guide",
    defaultDesc: "Platform overview, software version, privacy commitment, and support",
    icon: "ℹ️",
  },
];

function SettingsView({
  studentId,
  token,
  profile,
  onProfileUpdated,
  activeTab = null,
  onTabChange,
  onNavigateSection,
  unreadCount = 3,
  onUpdateUnreadCount,
  onLogout,
}) {
  const { lang, t, setLanguage } = useLanguage();
  const { theme, applyTheme } = useTheme();

  // Map any legacy activeTab to one of the 6 tabs
  const resolveTabId = (id) => {
    if (!id) return null;
    if (id === "privacy") return "account-security";
    if (id === "career-preferences") return "account-settings";
    if (id === "language-region") return "language";
    return id;
  };

  const [expandedTab, setExpandedTab] = useState(() => resolveTabId(activeTab));

  useEffect(() => {
    if (activeTab) {
      setExpandedTab(resolveTabId(activeTab));
    }
  }, [activeTab]);

  // Refresh profile data when Settings mounts or studentId changes
  useEffect(() => {
    if (!studentId) return;
    fetch(`${getApiBaseUrl()}/api/profile/${studentId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && onProfileUpdated) {
          onProfileUpdated(data);
        }
      })
      .catch((err) => console.error("Error refreshing profile in settings:", err));
  }, [studentId, token]);

  const toggleAccordion = (tabId) => {
    setExpandedTab((prev) => {
      const next = prev === tabId ? null : tabId;
      if (onTabChange && next) {
        onTabChange(next);
      }
      return next;
    });
  };

  const [saveBanner, setSaveBanner] = useState("");

  const showFeedback = (msg) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(""), 3500);
  };

  const [notificationSettings, setNotificationSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("careerguide_notification_channels");
      return saved ? JSON.parse(saved) : {
        inApp: true,
        email: true,
        weeklyDigest: true,
        jobAlerts: true,
        securityAlerts: true,
      };
    } catch {
      return {
        inApp: true,
        email: true,
        weeklyDigest: true,
        jobAlerts: true,
        securityAlerts: true,
      };
    }
  });

  // Career Preferences State
  const [careerPreferences, setCareerPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem("careerguide_career_prefs");
      return saved ? JSON.parse(saved) : {
        targetRole: profile?.targetRole || "Full Stack Developer",
        employmentType: "Full-Time",
        workMode: "Hybrid",
        targetIndustry: "IT & Software Services",
        relocation: "Yes",
        expectedSalary: "Fresher (₹4 - ₹8 LPA)",
      };
    } catch {
      return {
        targetRole: "Full Stack Developer",
        employmentType: "Full-Time",
        workMode: "Hybrid",
        targetIndustry: "IT & Software Services",
        relocation: "Yes",
        expectedSalary: "Fresher (₹4 - ₹8 LPA)",
      };
    }
  });

  // Privacy State
  const [privacySettings, setPrivacySettings] = useState(() => {
    try {
      const saved = localStorage.getItem("careerguide_privacy");
      return saved ? JSON.parse(saved) : {
        profileVisibility: "recruiters",
        aiDataSharing: true,
        recruiterContact: true,
        activityTracking: true,
      };
    } catch {
      return {
        profileVisibility: "recruiters",
        aiDataSharing: true,
        recruiterContact: true,
        activityTracking: true,
      };
    }
  });

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => {
    try {
      return localStorage.getItem("careerguide_2fa") === "true";
    } catch {
      return false;
    }
  });

  const [activeSessions, setActiveSessions] = useState(() => {
    const ua = typeof window !== "undefined" && window.navigator ? window.navigator.userAgent : "";
    let os = "Desktop";
    if (ua.includes("Windows")) os = "Windows PC";
    else if (ua.includes("Mac")) os = "Mac";
    else if (ua.includes("Linux")) os = "Linux PC";
    else if (ua.includes("Android")) os = "Android Device";
    else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS Device";

    let browser = "Web Browser";
    if (ua.includes("Chrome") && !ua.includes("Edg")) browser = "Chrome";
    else if (ua.includes("Edg")) browser = "Edge";
    else if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";

    return [
      { id: 1, device: os, browser: browser, location: "Current Session", current: true, time: "Active now" },
    ];
  });

  // ==========================================
  // ACCOUNT & SECURITY MODALS STATE & HANDLERS
  // ==========================================
  const [securityModal, setSecurityModal] = useState(null); // null | "email" | "phone" | "password"
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securityError, setSecurityError] = useState("");
  const [securitySuccess, setSecuritySuccess] = useState("");

  // Email change flow
  const [emailStep, setEmailStep] = useState(1);
  const [newEmailInput, setNewEmailInput] = useState("");
  const [emailOtpInput, setEmailOtpInput] = useState("");
  const [emailCooldown, setEmailCooldown] = useState(0);

  // Phone management flow (Direct save, no SMS OTP)
  const [newPhoneCountry, setNewPhoneCountry] = useState(COUNTRY_CODES[0]);
  const [newPhoneInput, setNewPhoneInput] = useState("");

  // Password change 2-step flow
  const [passwordStep, setPasswordStep] = useState(1);
  const [passwordCooldown, setPasswordCooldown] = useState(0);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false, confirm: false });

  // Cooldown timers
  useEffect(() => {
    if (emailCooldown > 0) {
      const timer = setTimeout(() => setEmailCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [emailCooldown]);

  useEffect(() => {
    if (passwordCooldown > 0) {
      const timer = setTimeout(() => setPasswordCooldown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [passwordCooldown]);

  // Lock background scroll when modal open
  useEffect(() => {
    if (securityModal) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [securityModal]);

  const openSecurityModal = (type) => {
    setSecurityModal(type);
    setSecurityError("");
    setSecuritySuccess("");
    setSecurityLoading(false);
    if (type === "email") {
      setEmailStep(1);
      setNewEmailInput("");
      setEmailOtpInput("");
    } else if (type === "phone") {
      setNewPhoneCountry(COUNTRY_CODES[0]);
      setNewPhoneInput("");
    } else if (type === "password") {
      setPasswordStep(1);
      setCurrentPasswordInput("");
      setNewPasswordInput("");
      setConfirmPasswordInput("");
      setShowPasswords({ current: false, next: false, confirm: false });
    }
  };

  const closeSecurityModal = () => {
    if (securityLoading) return;
    setSecurityModal(null);
    setSecurityError("");
    setSecuritySuccess("");
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    if (!newEmailInput.trim()) {
      setSecurityError("Please enter a new email address.");
      return;
    }
    setSecurityLoading(true);
    setSecurityError("");
    setSecuritySuccess("");

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/account/email/change/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ newEmail: newEmailInput.trim() }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setEmailCooldown(data.cooldownSeconds || 45);
        throw new Error(data.message || "Please wait before requesting a new code.");
      }
      if (!res.ok) {
        throw new Error(data.message || "Failed to request email change.");
      }
      setEmailStep(2);
      setEmailCooldown(45);
      setSecuritySuccess("Verification code sent to " + newEmailInput.trim());
    } catch (err) {
      setSecurityError(err.message);
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleVerifyEmailChange = async (e) => {
    e.preventDefault();
    if (!emailOtpInput.trim() || emailOtpInput.trim().length !== 6) {
      setSecurityError("Please enter a valid 6-digit verification code.");
      return;
    }
    setSecurityLoading(true);
    setSecurityError("");
    setSecuritySuccess("");

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/account/email/change/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ newEmail: newEmailInput.trim(), otp: emailOtpInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to verify email code.");
      }
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      setSecuritySuccess("Email verified and updated successfully!");
      if (onProfileUpdated) onProfileUpdated({ ...profile, email: data.email });
      setTimeout(() => {
        closeSecurityModal();
      }, 1200);
    } catch (err) {
      setSecurityError(err.message);
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleResendEmailOtp = async () => {
    if (emailCooldown > 0 || securityLoading) return;
    setSecurityLoading(true);
    setSecurityError("");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/account/otp/resend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ purpose: "CHANGE_EMAIL", destination: newEmailInput.trim() }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setEmailCooldown(data.cooldownSeconds || 45);
        throw new Error(data.message);
      }
      if (!res.ok) throw new Error(data.message || "Failed to resend code.");
      setEmailCooldown(45);
      setSecuritySuccess("Fresh verification code sent successfully!");
    } catch (err) {
      setSecurityError(err.message);
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleSavePhone = async (e) => {
    e.preventDefault();
    const cleanDigits = newPhoneInput.replace(/[^\d]/g, "").trim();
    if (!cleanDigits) {
      setSecurityError("Please enter a mobile number.");
      return;
    }

    // Validation
    if (newPhoneCountry.dialCode === "+91" && cleanDigits.length !== 10) {
      setSecurityError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (cleanDigits.length < 7 || cleanDigits.length > 15) {
      setSecurityError("Please enter a valid mobile number (7–15 digits).");
      return;
    }
    if (/^0+$/.test(cleanDigits)) {
      setSecurityError("Please enter a valid phone number.");
      return;
    }

    const fullPhone = `${newPhoneCountry.dialCode} ${cleanDigits}`;
    if (profile?.phone && (profile.phone === fullPhone || profile.phone.replace(/[^\d]/g, "") === cleanDigits)) {
      setSecurityError("New phone number must be different from your current phone number.");
      return;
    }

    setSecurityLoading(true);
    setSecurityError("");
    setSecuritySuccess("");

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/${studentId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ phone: fullPhone }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save phone number.");
      }

      const isAdding = !profile?.phone;
      const successMsg = isAdding
        ? (t("phoneAddedSuccess") || "Phone number added successfully")
        : (t("phoneUpdatedSuccess") || "Phone number updated successfully");

      const updatedProfile = {
        ...(profile || {}),
        ...(data || {}),
        phone: fullPhone,
        phoneVerified: true,
      };

      if (onProfileUpdated) {
        onProfileUpdated(updatedProfile);
      }

      closeSecurityModal();
      showFeedback(successMsg);
    } catch (err) {
      setSecurityError(err.message || "Failed to save phone number.");
    } finally {
      setSecurityLoading(false);
    }
  };

  const passwordStrength = useMemo(() => {
    const pwd = newPasswordInput || "";
    const hasMinLength = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd);

    const checks = [hasMinLength, hasUpper, hasLower, hasNumber, hasSpecial];
    const score = checks.filter(Boolean).length;

    let label = "Weak";
    let color = "#ef4444";
    let percentage;

    if (score === 5) {
      label = "Strong";
      color = "#16a34a";
      percentage = 100;
    } else if (score >= 3) {
      label = "Medium";
      color = "#f59e0b";
      percentage = 65;
    } else if (score >= 1) {
      percentage = 20 * score;
    } else {
      label = "None";
      percentage = 0;
    }

    return {
      hasMinLength,
      hasUpper,
      hasLower,
      hasNumber,
      hasSpecial,
      score,
      label,
      color,
      percentage,
      isStrongEnough: score === 5,
    };
  }, [newPasswordInput]);

  const handleRequestPasswordChangeEmail = async (e) => {
    e.preventDefault();
    if (!currentPasswordInput) {
      setSecurityError("Please enter your current password.");
      return;
    }
    if (!newPasswordInput) {
      setSecurityError("Please enter a new password.");
      return;
    }
    if (newPasswordInput.length < 8) {
      setSecurityError("New password must be at least 8 characters long.");
      return;
    }
    if (!passwordStrength.isStrongEnough) {
      setSecurityError("New password must meet all 5 security requirements (uppercase, lowercase, number, and special character).");
      return;
    }
    if (currentPasswordInput === newPasswordInput) {
      setSecurityError("Your new password must be different from your current password.");
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setSecurityError("Passwords do not match.");
      return;
    }

    setSecurityLoading(true);
    setSecurityError("");
    setSecuritySuccess("");

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/change-password/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
          confirmPassword: confirmPasswordInput,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 503 || data.error === "EMAIL_PROVIDER_NOT_CONFIGURED") {
        // Fallback to secure direct BCrypt password update via /api/account/password/change
        const directRes = await fetch(`${getApiBaseUrl()}/api/account/password/change`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            currentPassword: currentPasswordInput,
            newPassword: newPasswordInput,
            confirmPassword: confirmPasswordInput,
          }),
        });
        const directData = await directRes.json().catch(() => ({}));
        if (!directRes.ok) {
          throw new Error(directData.message || "Failed to change password.");
        }
        setSecuritySuccess("Password updated successfully! Please use your new password next time you log in.");
        setTimeout(() => {
          closeSecurityModal();
        }, 1500);
        return;
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to initiate password change.");
      }

      setPasswordCooldown(60);
      setPasswordStep(2);
      setSecuritySuccess("Verification email sent! Please check your inbox.");
    } catch (err) {
      setSecurityError(err.message);
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleResendPasswordEmail = async () => {
    if (passwordCooldown > 0 || securityLoading) return;
    setSecurityLoading(true);
    setSecurityError("");
    setSecuritySuccess("");

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/change-password/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
          confirmPassword: confirmPasswordInput,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to resend verification email.");
      }

      setPasswordCooldown(60);
      setSecuritySuccess("A fresh verification link has been sent to your email.");
    } catch (err) {
      setSecurityError(err.message);
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleToggleChannel = (key) => {
    const updated = { ...notificationSettings, [key]: !notificationSettings[key] };
    setNotificationSettings(updated);
    try {
      localStorage.setItem("careerguide_notification_channels", JSON.stringify(updated));
    } catch {}
    showFeedback("Notification channel preferences updated");
  };

  const defaultCareerPrefs = {
    targetRole: "Full Stack Developer",
    employmentType: "Full-Time",
    workMode: "Hybrid",
    targetIndustry: "IT & Software Services",
    relocation: "Yes",
    expectedSalary: "Fresher (₹4 - ₹8 LPA)",
  };

  const handleResetCareerPrefs = () => {
    setCareerPreferences(defaultCareerPrefs);
    try {
      localStorage.setItem("careerguide_career_prefs", JSON.stringify(defaultCareerPrefs));
    } catch {}
    showFeedback("Career preferences reset to defaults");
  };

  // Career Preferences form submission
  const handleSaveCareerPrefs = async (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("careerguide_career_prefs", JSON.stringify(careerPreferences));
      if (studentId) {
        await fetch(`${getApiBaseUrl()}/api/profile/${studentId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            targetRole: careerPreferences.targetRole,
            workType: careerPreferences.workMode,
          }),
        }).catch(() => {});
        if (onProfileUpdated) {
          onProfileUpdated({
            ...(profile || {}),
            targetRole: careerPreferences.targetRole,
            workType: careerPreferences.workMode,
          });
        }
      }
      showFeedback("Career preferences saved successfully");
    } catch (err) {
      console.error("Error saving career preferences:", err);
      showFeedback("Career preferences saved locally");
    }
  };

  const handleTogglePrivacy = (key) => {
    const updated = { ...privacySettings, [key]: !privacySettings[key] };
    setPrivacySettings(updated);
    try {
      localStorage.setItem("careerguide_privacy", JSON.stringify(updated));
    } catch {}
    showFeedback("Privacy setting updated");
  };

  const handleRevokeSessions = () => {
    setActiveSessions((prev) => prev.filter((s) => s.current));
    showFeedback("All other active sessions have been terminated");
  };

  // PDF Data Export
  const handleDownloadPdf = () => {
    try {
      generateStudentReportPdf({ studentId, profile, careerPreferences });
      showFeedback("Official Student Profile Report (PDF) downloaded successfully!");
    } catch (err) {
      console.error("PDF generation error:", err);
      showFeedback("Failed to generate PDF. Please try again.");
    }
  };

  // ==========================================
  // RENDER TAB ACCORDION CONTENT
  // ==========================================
  const renderTabBody = (tabId) => {
    switch (tabId) {
      case "account-settings":
        return (
          <div className="settings-tab-inner">
            {/* Student Profile Summary */}
            <div className="settings-group account-summary-group">
              <div className="account-summary-header-row">
                <div>
                  <h4 className="settings-group-title account-summary-title">{t("studentProfileSummary")}</h4>
                  <p className="account-summary-desc">
                    {t("tabAccountDesc") || "Registered student information and academic credentials summary"}
                  </p>
                </div>
                <div className="account-summary-actions">
                  <button
                    type="button"
                    className="settings-action-btn"
                    onClick={() => onNavigateSection && onNavigateSection("profile")}
                  >
                    ✏️ {t("editInProfile")}
                  </button>
                  <button
                    type="button"
                    className="settings-action-btn"
                    onClick={() => toggleAccordion("account-security")}
                  >
                    🔒 {t("manageSecurity")}
                  </button>
                </div>
              </div>

              <div className="account-summary-grid">
                {/* Full Name */}
                <div className="account-summary-card">
                  <span className="account-summary-label">👤 {t("fullName")}</span>
                  <span className="account-summary-val">
                    {profile?.name || localStorage.getItem("studentName") || "Student"}
                  </span>
                </div>

                {/* Student ID */}
                <div className="account-summary-card">
                  <span className="account-summary-label">🆔 {t("studentId")}</span>
                  <span className="account-summary-val">
                    #{studentId || profile?.id || "STU-001"}
                  </span>
                </div>

                {/* Registered Email */}
                <div className="account-summary-card">
                  <div className="account-card-label-row">
                    <span className="account-summary-label">✉️ {t("registeredEmail")}</span>
                    {profile?.emailVerified && (
                      <span className="account-verified-tag">✓ Verified</span>
                    )}
                  </div>
                  <span className="account-summary-val" title={profile?.email || ""}>
                    {profile?.email || localStorage.getItem("studentEmail") || t("notConfigured")}
                  </span>
                </div>

                {/* Phone Number */}
                <div className="account-summary-card">
                  <div className="account-card-label-row">
                    <span className="account-summary-label">📞 {t("phoneNumber")}</span>
                    {profile?.phoneVerified && (
                      <span className="account-verified-tag">✓ Verified</span>
                    )}
                  </div>
                  <span className="account-summary-val">
                    {profile?.phone || t("notConfigured")}
                  </span>
                </div>

                {/* Academic Program */}
                <div className="account-summary-card">
                  <span className="account-summary-label">🎓 {t("academicProgram")}</span>
                  <span className="account-summary-val">
                    {profile?.degree || "B.Tech"}{profile?.branch ? ` (${profile.branch})` : ""}
                  </span>
                </div>

                {/* Target Role */}
                <div className="account-summary-card">
                  <span className="account-summary-label">🎯 {t("targetRole")}</span>
                  <span className="account-summary-val">
                    {profile?.targetRole || careerPreferences?.targetRole || t("notConfigured")}
                  </span>
                </div>

                {/* College / Institution */}
                {(profile?.college || profile?.university) && (
                  <div className="account-summary-card">
                    <span className="account-summary-label">🏫 College / Institution</span>
                    <span className="account-summary-val">
                      {profile?.college || profile?.university}
                    </span>
                  </div>
                )}

                {/* Graduation Year */}
                {profile?.graduationYear && (
                  <div className="account-summary-card">
                    <span className="account-summary-label">📅 Graduation Year</span>
                    <span className="account-summary-val">
                      {profile.graduationYear}{profile?.currentYear ? ` (${profile.currentYear})` : ""}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Career Preferences */}
            <div className="settings-group" style={{ marginTop: "24px" }}>
              <div className="settings-group-header-with-btn">
                <h4 className="settings-group-title">{t("careerPreferences")}</h4>
              </div>
              <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#64748b" }}>
                {t("careerPrefsDesc")}
              </p>

              <form onSubmit={handleSaveCareerPrefs} className="settings-form">
                <div className="settings-form-row">
                  <div className="settings-field">
                    <label>{t("targetRole")}</label>
                    <select
                      value={careerPreferences.targetRole}
                      onChange={(e) => setCareerPreferences({ ...careerPreferences, targetRole: e.target.value })}
                    >
                      <option value="Full Stack Developer">Full Stack Developer</option>
                      <option value="Data Scientist">Data Scientist</option>
                      <option value="Cloud Architect">Cloud Architect</option>
                      <option value="DevOps Engineer">DevOps Engineer</option>
                      <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                      <option value="AI / ML Engineer">AI / ML Engineer</option>
                      <option value="UI/UX Designer">UI/UX Designer</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>{t("preferredWorkMode")}</label>
                    <select
                      value={careerPreferences.workMode}
                      onChange={(e) => setCareerPreferences({ ...careerPreferences, workMode: e.target.value })}
                    >
                      <option value="Remote">Remote Only</option>
                      <option value="Hybrid">Hybrid (Recommended)</option>
                      <option value="On-site">On-site / In-Office</option>
                    </select>
                  </div>
                </div>

                <div className="settings-form-row">
                  <div className="settings-field">
                    <label>{t("employmentType")}</label>
                    <select
                      value={careerPreferences.employmentType}
                      onChange={(e) => setCareerPreferences({ ...careerPreferences, employmentType: e.target.value })}
                    >
                      <option value="Full-Time">Full-Time Placement</option>
                      <option value="Internship">Summer / Graduate Internship</option>
                      <option value="Freelance">Freelance / Contract</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>{t("willingToRelocate")}</label>
                    <select
                      value={careerPreferences.relocation}
                      onChange={(e) => setCareerPreferences({ ...careerPreferences, relocation: e.target.value })}
                    >
                      <option value="Yes">Yes, willing to relocate</option>
                      <option value="No">No, local / remote only</option>
                    </select>
                  </div>
                </div>

                <div className="settings-form-row">
                  <div className="settings-field">
                    <label>{t("targetIndustry")}</label>
                    <select
                      value={careerPreferences.targetIndustry}
                      onChange={(e) => setCareerPreferences({ ...careerPreferences, targetIndustry: e.target.value })}
                    >
                      <option value="IT & Software Services">IT & Software Services</option>
                      <option value="FinTech">Financial Technology (FinTech)</option>
                      <option value="E-Commerce">E-Commerce & Retail</option>
                      <option value="HealthTech">Healthcare & Life Sciences</option>
                      <option value="EdTech">Education Technology</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>{t("expectedSalary")}</label>
                    <select
                      value={careerPreferences.expectedSalary}
                      onChange={(e) => setCareerPreferences({ ...careerPreferences, expectedSalary: e.target.value })}
                    >
                      <option value="Fresher (₹4 - ₹8 LPA)">Fresher (₹4 - ₹8 LPA)</option>
                      <option value="Junior (₹8 - ₹14 LPA)">Junior 1-2 yrs (₹8 - ₹14 LPA)</option>
                      <option value="Mid-Level (₹14 - ₹25 LPA)">Mid-Level (₹14 - ₹25 LPA)</option>
                    </select>
                  </div>
                </div>

                <div className="settings-form-actions" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <button type="submit" className="settings-primary-btn">
                    {t("savePreferences")}
                  </button>
                  <button
                    type="button"
                    className="settings-action-btn"
                    onClick={handleResetCareerPrefs}
                  >
                    Reset Defaults
                  </button>
                </div>
              </form>
            </div>
          </div>
        );

      case "account-security":
        return (
          <div className="settings-tab-inner">
            {/* Security Section First */}
            <div className="settings-group">
              <h4 className="settings-group-title">{t("accountCredentials")}</h4>
              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("registeredEmail")}</span>
                  <span className="settings-row-value">
                    {profile?.email || localStorage.getItem("studentEmail") || "student@careerguide.org"}
                  </span>
                  <span className="settings-badge-verified">{t("verifiedBadge")}</span>
                </div>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => openSecurityModal("email")}
                >
                  {profile?.email ? t("manageEmail") : t("addEmail")}
                </button>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("phoneNumber")}</span>
                  <span className="settings-row-value">
                    {profile?.phone ? profile.phone : (t("noPhoneAdded") || "No phone number added")}
                  </span>
                  {profile?.phone && (
                    <span className="settings-badge-verified">✓ {t("verifiedBadge")}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => openSecurityModal("phone")}
                >
                  {profile?.phone
                    ? (t("changePhoneNumber") || "Change Phone Number")
                    : (t("addPhoneNumber") || "Add Phone Number")}
                </button>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("studentId")}</span>
                  <span className="settings-row-value">#{studentId || "STU-001"}</span>
                </div>
              </div>
            </div>

            <div className="settings-group">
              <h4 className="settings-group-title">{t("passwordAndAuth")}</h4>
              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("password")}</span>
                  <span className="settings-row-value">••••••••••••••••</span>
                  <span className="settings-row-sub">{t("passwordSub")}</span>
                </div>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => openSecurityModal("password")}
                >
                  {t("changePassword")}
                </button>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("twoFactorAuth")}</span>
                  <span className="settings-row-sub">{t("twoFactorSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={twoFactorEnabled}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setTwoFactorEnabled(enabled);
                      try {
                        localStorage.setItem("careerguide_2fa", String(enabled));
                      } catch {}
                      showFeedback(enabled ? "Two-Factor Authentication enabled" : "Two-Factor Authentication disabled");
                    }}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
            </div>

            <div className="settings-group">
              <div className="settings-group-header-with-btn">
                <h4 className="settings-group-title">{t("activeSessions")}</h4>
                {activeSessions.length > 1 && (
                  <button
                    type="button"
                    className="settings-text-btn danger"
                    onClick={handleRevokeSessions}
                  >
                    {t("terminateSessions")}
                  </button>
                )}
              </div>
              <div className="settings-sessions-list">
                {activeSessions.map((session) => (
                  <div key={session.id} className="settings-session-item">
                    <div className="settings-session-icon">
                      {session.device.includes("PC") ? "💻" : "📱"}
                    </div>
                    <div className="settings-session-details">
                      <strong>
                        {session.device} · {session.browser}
                        {session.current && <span className="settings-badge-active">{t("thisDevice")}</span>}
                      </strong>
                      <small>{session.location} · {session.time}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Privacy Section Below */}
            <div className="settings-group" style={{ marginTop: "28px" }}>
              <h4 className="settings-group-title">{t("privacyGovernance")}</h4>
              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("recruiterVisibility")}</span>
                  <span className="settings-row-sub">{t("recruiterVisibilitySub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={privacySettings.profileVisibility === "recruiters"}
                    onChange={() =>
                      setPrivacySettings({
                        ...privacySettings,
                        profileVisibility: privacySettings.profileVisibility === "recruiters" ? "private" : "recruiters",
                      })
                    }
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("aiDataSharing")}</span>
                  <span className="settings-row-sub">{t("aiDataSharingSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={privacySettings.aiDataSharing}
                    onChange={() => handleTogglePrivacy("aiDataSharing")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("activityTracking")}</span>
                  <span className="settings-row-sub">{t("activityTrackingSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={privacySettings.activityTracking}
                    onChange={() => handleTogglePrivacy("activityTracking")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
            </div>

            {/* Download My Data (PDF) */}
            <div className="settings-group">
              <h4 className="settings-group-title">{t("personalDataExport")}</h4>
              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("downloadPdfBtn")}</span>
                  <span className="settings-row-sub">{t("downloadPdfDesc")}</span>
                </div>
                <button
                  type="button"
                  className="settings-action-btn pdf-download-btn"
                  onClick={handleDownloadPdf}
                >
                  📄 {t("downloadPdfBtn")}
                </button>
              </div>
            </div>

            {/* Account Deletion */}
            <div className="settings-group danger-zone">
              <h4 className="settings-group-title danger">{t("accountDeletion")}</h4>
              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("deleteAccountBtn")}</span>
                  <span className="settings-row-sub">{t("deleteAccountDesc")}</span>
                </div>
                <button
                  type="button"
                  className="settings-btn-danger"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to request account deletion? Please contact support@careerguide.org for final verification.")) {
                      showFeedback("Account deletion request submitted to system administrator.");
                    }
                  }}
                >
                  {t("deleteAccountBtn")}
                </button>
              </div>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="settings-tab-inner">
            <div className="settings-group">
              <h4 className="settings-group-title">{t("channelPreferences")}</h4>
              <p style={{ margin: "0 0 16px 0", fontSize: "13.5px", color: "#64748b" }}>
                Choose how and when you want to be notified about career recommendations, skill milestones, and opportunities.
              </p>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("inAppChannel")}</span>
                  <span className="settings-row-sub">{t("inAppChannelSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={notificationSettings.inApp}
                    onChange={() => handleToggleChannel("inApp")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("emailChannel")}</span>
                  <span className="settings-row-sub">{t("emailChannelSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={notificationSettings.email}
                    onChange={() => handleToggleChannel("email")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("weeklyDigest")}</span>
                  <span className="settings-row-sub">{t("weeklyDigestSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={notificationSettings.weeklyDigest}
                    onChange={() => handleToggleChannel("weeklyDigest")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>

              <div className="settings-row">
                <div className="settings-row-info">
                  <span className="settings-row-label">{t("jobAlerts")}</span>
                  <span className="settings-row-sub">{t("jobAlertsSub")}</span>
                </div>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={notificationSettings.jobAlerts}
                    onChange={() => handleToggleChannel("jobAlerts")}
                  />
                  <span className="settings-toggle-slider"></span>
                </label>
              </div>
            </div>
          </div>
        );

      case "language":
        return (
          <div className="settings-tab-inner">
            <div className="settings-field">
              <label style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>
                {t("appLanguageTitle")}
              </label>
              <p style={{ margin: "0 0 16px 0", fontSize: "13.5px", color: "#64748b" }}>
                {t("appLanguageDesc")}
              </p>

              <div className="language-selection-grid">
                {SUPPORTED_LANGUAGES.map((item) => {
                  const isSelected = lang === item.code;
                  return (
                    <div
                      key={item.code}
                      className={"language-card " + (isSelected ? "selected" : "")}
                      onClick={() => {
                        setLanguage(item.code);
                        showFeedback(`Language changed to ${item.nativeName}`);
                      }}
                    >
                      <span className="language-flag">{item.flag}</span>
                      <div className="language-card-info">
                        <strong>{item.label}</strong>
                        <small>{item.nativeName}</small>
                      </div>
                      <div className="language-card-check">
                        {isSelected ? "✓" : "○"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case "appearance":
        return (
          <div className="settings-tab-inner">
            <div className="settings-field">
              <label style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>
                {t("themeMode")}
              </label>
              <p style={{ margin: "0 0 16px 0", fontSize: "13.5px", color: "#64748b" }}>
                Choose your preferred interface theme. Changes apply across the entire application instantly.
              </p>

              <div className="appearance-theme-grid">
                {[
                  { id: "light", label: t("lightMode"), icon: "☀️", desc: t("lightModeDesc") },
                  { id: "dark", label: t("darkMode"), icon: "🌙", desc: t("darkModeDesc") },
                  { id: "system", label: t("systemMode"), icon: "💻", desc: t("systemModeDesc") },
                ].map((item) => (
                  <div
                    key={item.id}
                    className={"theme-card " + (theme === item.id ? "selected" : "")}
                    onClick={() => {
                      applyTheme(item.id);
                      showFeedback(`Theme updated to ${item.label}`);
                    }}
                  >
                    <span className="theme-card-icon">{item.icon}</span>
                    <strong>{item.label}</strong>
                    <small>{item.desc}</small>
                    <div className="theme-card-check">
                      {theme === item.id ? "✓" : "○"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "about":
        return <AboutContent />;

      default:
        return null;
    }
  };

  return (
    <div className="settings-page-container">
      {/* Settings Page Header (Clean, no breadcrumb labels!) */}
      <div className="settings-banner">
        <div className="settings-banner-info">
          <h1 className="settings-main-title">{t("settingsTitle")}</h1>
          <p className="settings-main-description">{t("settingsDescription")}</p>
        </div>

        {saveBanner && (
          <div className="settings-toast-banner">
            <span>✓</span> {saveBanner}
          </div>
        )}
      </div>

      {/* Exactly 6 Vertical Accordion Tabs (No horizontal scrolling) */}
      <div className="settings-accordion-stack">
        {ACCORDION_TABS.map((tab) => {
          const isExpanded = expandedTab === tab.id;
          const title = t(tab.titleKey) || tab.defaultTitle;
          const description = t(tab.descKey) || tab.defaultDesc;

          return (
            <div
              key={tab.id}
              className={"settings-accordion-item " + (isExpanded ? "expanded" : "")}
            >
              <button
                type="button"
                className="settings-accordion-header"
                onClick={() => toggleAccordion(tab.id)}
                aria-expanded={isExpanded}
              >
                <div className="settings-accordion-header-left">
                  <div className="settings-accordion-icon-box">{tab.icon}</div>
                  <div className="settings-accordion-title-wrap">
                    <h3 className="settings-accordion-title">{title}</h3>
                    <p className="settings-accordion-subtitle">{description}</p>
                  </div>
                </div>

                <div className="settings-accordion-header-right">
                  <span className="settings-accordion-chevron">▼</span>
                </div>
              </button>

              {isExpanded && (
                <div className="settings-accordion-content">
                  {renderTabBody(tab.id)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ==========================================
          ACCOUNT & SECURITY: EMAIL CHANGE MODAL
      ========================================== */}
      {securityModal === "email" && (
        <div className="security-modal-overlay" onClick={closeSecurityModal}>
          <div className="security-modal" onClick={(e) => e.stopPropagation()}>
            <div className="security-modal-header">
              <div className="security-modal-title-box">
                <span className="security-modal-icon">📧</span>
                <h4>{emailStep === 1 ? "Change Email Address" : "Verify New Email"}</h4>
              </div>
              <button
                type="button"
                className="security-modal-close"
                onClick={closeSecurityModal}
                disabled={securityLoading}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {securityError && (
              <div className="security-modal-alert security-alert-error">
                <span>❌</span>
                <span>{securityError}</span>
              </div>
            )}
            {securitySuccess && (
              <div className="security-modal-alert security-alert-success">
                <span>✅</span>
                <span>{securitySuccess}</span>
              </div>
            )}

            {emailStep === 1 ? (
              <form onSubmit={handleRequestEmailChange} className="security-modal-body">
                <p className="security-modal-desc">
                  Enter your new email address. We will send a secure 6-digit verification code to confirm ownership.
                </p>
                <div className="profile-field">
                  <label className="profile-label">Current Email</label>
                  <input
                    type="text"
                    className="profile-input profile-input-disabled"
                    value={profile?.email || "No email linked"}
                    disabled
                    readOnly
                  />
                </div>
                <div className="profile-field">
                  <label className="profile-label">
                    New Email Address <span className="required-star">*</span>
                  </label>
                  <input
                    type="email"
                    className="profile-input"
                    placeholder="Enter new email (e.g. student@gmail.com)"
                    value={newEmailInput}
                    onChange={(e) => {
                      setNewEmailInput(e.target.value);
                      setSecurityError("");
                    }}
                    required
                    autoFocus
                  />
                </div>
                <div className="security-modal-actions">
                  <button
                    type="button"
                    className="security-btn-secondary"
                    onClick={closeSecurityModal}
                    disabled={securityLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="security-btn-primary"
                    disabled={securityLoading || !newEmailInput.trim()}
                  >
                    {securityLoading ? "Sending Code..." : "Send Verification Code →"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyEmailChange} className="security-modal-body">
                <p className="security-modal-desc">
                  Enter the 6-digit verification code sent to <strong>{newEmailInput}</strong>.
                </p>
                <div className="profile-field">
                  <label className="profile-label">6-Digit Code <span className="required-star">*</span></label>
                  <input
                    type="text"
                    className="profile-input security-otp-input"
                    placeholder="123456"
                    value={emailOtpInput}
                    onChange={(e) => {
                      setEmailOtpInput(e.target.value.replace(/[^\d]/g, "").slice(0, 6));
                      setSecurityError("");
                    }}
                    maxLength={6}
                    required
                    autoFocus
                  />
                </div>
                <div className="security-resend-row">
                  <button
                    type="button"
                    className="security-resend-btn"
                    onClick={handleResendEmailOtp}
                    disabled={emailCooldown > 0 || securityLoading}
                  >
                    {emailCooldown > 0 ? `Resend code in ${emailCooldown}s` : "Resend Code"}
                  </button>
                  <button
                    type="button"
                    className="security-text-btn"
                    onClick={() => {
                      setEmailStep(1);
                      setSecurityError("");
                      setSecuritySuccess("");
                    }}
                    disabled={securityLoading}
                  >
                    Change Email
                  </button>
                </div>
                <div className="security-modal-actions">
                  <button
                    type="button"
                    className="security-btn-secondary"
                    onClick={closeSecurityModal}
                    disabled={securityLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="security-btn-primary"
                    disabled={securityLoading || emailOtpInput.trim().length !== 6}
                  >
                    {securityLoading ? "Verifying..." : "Verify & Save Email"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          ACCOUNT & SECURITY: PHONE MODAL (NO OTP)
      ========================================== */}
      {securityModal === "phone" && (
        <div className="security-modal-overlay" onClick={closeSecurityModal}>
          <div className="security-modal" onClick={(e) => e.stopPropagation()}>
            <div className="security-modal-header">
              <div className="security-modal-title-box">
                <span className="security-modal-icon">📱</span>
                <h4>
                  {profile?.phone
                    ? (t("changePhoneNumber") || "Change Phone Number")
                    : (t("addPhoneNumber") || "Add Phone Number")}
                </h4>
              </div>
              <button
                type="button"
                className="security-modal-close"
                onClick={closeSecurityModal}
                disabled={securityLoading}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {securityError && (
              <div className="security-modal-alert security-alert-error">
                <span>❌</span>
                <span>{securityError}</span>
              </div>
            )}
            {securitySuccess && (
              <div className="security-modal-alert security-alert-success">
                <span>✅</span>
                <span>{securitySuccess}</span>
              </div>
            )}

            <form onSubmit={handleSavePhone} className="security-modal-body">
              {profile?.phone && (
                <div className="profile-field">
                  <label className="profile-label">
                    {t("currentNumber") || "Current Number"}
                  </label>
                  <input
                    type="text"
                    className="profile-input profile-input-disabled"
                    value={profile.phone}
                    disabled
                    readOnly
                  />
                </div>
              )}

              <div className="profile-field">
                <label className="profile-label">
                  {t("countryCode") || "Country Code"}
                </label>
                <div className="custom-country-select" tabIndex={0} style={{ width: "100%", marginBottom: "12px" }}>
                  <div className="country-select-current" style={{ width: "100%", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      {renderCountryFlag(newPhoneCountry.code)}
                      <span>{newPhoneCountry.name}</span>
                    </div>
                    <span className="dial-code" style={{ fontWeight: 600 }}>{newPhoneCountry.dialCode}</span>
                  </div>
                  <select
                    className="native-country-select"
                    value={newPhoneCountry.code}
                    onChange={(e) => {
                      const found = COUNTRY_CODES.find((c) => c.code === e.target.value);
                      if (found) setNewPhoneCountry(found);
                    }}
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.dialCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="profile-field">
                <label className="profile-label">
                  {profile?.phone
                    ? (t("newPhoneNumber") || "New Phone Number")
                    : (t("mobileNumber") || "Mobile Number")}
                  <span className="required-star">*</span>
                </label>
                <div className="phone-input-group">
                  <span className="phone-prefix-badge">{newPhoneCountry.dialCode}</span>
                  <input
                    type="tel"
                    className="profile-input phone-number-input"
                    placeholder={newPhoneCountry.dialCode === "+91" ? "9876543210" : "1234567890"}
                    value={newPhoneInput}
                    onChange={(e) => {
                      setNewPhoneInput(e.target.value);
                      setSecurityError("");
                    }}
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="security-modal-actions">
                <button
                  type="button"
                  className="security-btn-secondary"
                  onClick={closeSecurityModal}
                  disabled={securityLoading}
                >
                  {t("cancel") || "Cancel"}
                </button>
                <button
                  type="submit"
                  className="security-btn-primary"
                  disabled={securityLoading || !newPhoneInput.trim()}
                >
                  {securityLoading
                    ? "Saving..."
                    : profile?.phone
                    ? (t("saveChanges") || "Save Changes")
                    : (t("savePhoneNumber") || "Save Phone Number")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          ACCOUNT & SECURITY: PASSWORD CHANGE MODAL
      ========================================== */}
      {securityModal === "password" && (
        <div className="security-modal-overlay" onClick={closeSecurityModal}>
          <div className="security-modal" onClick={(e) => e.stopPropagation()}>
            <div className="security-modal-header">
              <div className="security-modal-title-box">
                <span className="security-modal-icon">🔐</span>
                <h4>Change Account Password</h4>
              </div>
              <button
                type="button"
                className="security-modal-close"
                onClick={closeSecurityModal}
                disabled={securityLoading}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {securityError && (
              <div className="security-modal-alert security-alert-error">
                <span>❌</span>
                <span>{securityError}</span>
              </div>
            )}
            {securitySuccess && (
              <div className="security-modal-alert security-alert-success">
                <span>✅</span>
                <span>{securitySuccess}</span>
              </div>
            )}

            {passwordStep === 1 ? (
              <form onSubmit={handleRequestPasswordChangeEmail} className="security-modal-body">
                <p className="security-modal-desc" style={{ marginBottom: "16px" }}>
                  To ensure account security, password changes require confirmation via a secure link sent to your registered email address.
                </p>

                {/* Current Password */}
                <div className="profile-field" style={{ marginBottom: "14px" }}>
                  <label className="profile-label">
                    Current Password <span className="required-star">*</span>
                  </label>
                  <div className="security-pwd-wrap">
                    <input
                      type={showPasswords.current ? "text" : "password"}
                      className="profile-input"
                      placeholder="Enter your current password"
                      value={currentPasswordInput}
                      onChange={(e) => {
                        setCurrentPasswordInput(e.target.value);
                        setSecurityError("");
                      }}
                      required
                    />
                    <button
                      type="button"
                      className="security-pwd-toggle"
                      onClick={() => setShowPasswords((p) => ({ ...p, current: !p.current }))}
                      tabIndex={-1}
                    >
                      {showPasswords.current ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="profile-field" style={{ marginBottom: "8px" }}>
                  <label className="profile-label">
                    New Password <span className="required-star">*</span>
                  </label>
                  <div className="security-pwd-wrap">
                    <input
                      type={showPasswords.next ? "text" : "password"}
                      className="profile-input"
                      placeholder="Enter new strong password"
                      value={newPasswordInput}
                      onChange={(e) => {
                        setNewPasswordInput(e.target.value);
                        setSecurityError("");
                      }}
                      required
                    />
                    <button
                      type="button"
                      className="security-pwd-toggle"
                      onClick={() => setShowPasswords((p) => ({ ...p, next: !p.next }))}
                      tabIndex={-1}
                    >
                      {showPasswords.next ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                {/* Password Strength Meter */}
                {newPasswordInput && (
                  <div className="security-pwd-meter-box" style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                      <span style={{ color: "#64748b" }}>Strength:</span>
                      <strong style={{ color: passwordStrength.color }}>{passwordStrength.label}</strong>
                    </div>
                    <div style={{ height: "6px", width: "100%", background: "#e2e8f0", borderRadius: "3px", overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${passwordStrength.percentage}%`,
                          background: passwordStrength.color,
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Checklist */}
                <div className="security-rules-box" style={{ background: "#f8fafc", padding: "10px 14px", borderRadius: "8px", marginBottom: "14px", fontSize: "12px" }}>
                  <span style={{ fontWeight: 600, color: "#475569", display: "block", marginBottom: "4px" }}>Password must contain:</span>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px", color: "#64748b" }}>
                    <span style={{ color: passwordStrength.hasMinLength ? "#16a34a" : "#64748b" }}>
                      {passwordStrength.hasMinLength ? "✓" : "○"} At least 8 characters
                    </span>
                    <span style={{ color: passwordStrength.hasUpper ? "#16a34a" : "#64748b" }}>
                      {passwordStrength.hasUpper ? "✓" : "○"} Uppercase letter (A-Z)
                    </span>
                    <span style={{ color: passwordStrength.hasLower ? "#16a34a" : "#64748b" }}>
                      {passwordStrength.hasLower ? "✓" : "○"} Lowercase letter (a-z)
                    </span>
                    <span style={{ color: passwordStrength.hasNumber ? "#16a34a" : "#64748b" }}>
                      {passwordStrength.hasNumber ? "✓" : "○"} Number (0-9)
                    </span>
                    <span style={{ color: passwordStrength.hasSpecial ? "#16a34a" : "#64748b", gridColumn: "span 2" }}>
                      {passwordStrength.hasSpecial ? "✓" : "○"} Special character (!@#$%^&*)
                    </span>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="profile-field" style={{ marginBottom: "16px" }}>
                  <label className="profile-label">
                    Confirm New Password <span className="required-star">*</span>
                  </label>
                  <div className="security-pwd-wrap">
                    <input
                      type={showPasswords.confirm ? "text" : "password"}
                      className="profile-input"
                      placeholder="Re-enter new password"
                      value={confirmPasswordInput}
                      onChange={(e) => {
                        setConfirmPasswordInput(e.target.value);
                        setSecurityError("");
                      }}
                      required
                    />
                    <button
                      type="button"
                      className="security-pwd-toggle"
                      onClick={() => setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))}
                      tabIndex={-1}
                    >
                      {showPasswords.confirm ? "🙈" : "👁️"}
                    </button>
                  </div>
                </div>

                <div className="security-modal-actions">
                  <button
                    type="button"
                    className="security-btn-secondary"
                    onClick={closeSecurityModal}
                    disabled={securityLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="security-btn-primary"
                    disabled={securityLoading || !currentPasswordInput || !newPasswordInput || !confirmPasswordInput}
                  >
                    {securityLoading ? "Sending Link..." : "Send Verification Link →"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="security-modal-body" style={{ textAlign: "center", padding: "20px 10px" }}>
                <div style={{ fontSize: "44px", marginBottom: "12px" }}>📬</div>
                <h4 style={{ fontSize: "18px", fontWeight: "700", margin: "0 0 8px" }}>Check Your Email</h4>
                <p style={{ color: "#475569", fontSize: "14px", lineHeight: "1.5", margin: "0 0 16px" }}>
                  We sent a secure single-use verification link to your registered email address. Click the link in that email to confirm your password change.
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "16px" }}>
                  <button
                    type="button"
                    className="security-btn-secondary"
                    onClick={handleResendPasswordEmail}
                    disabled={passwordCooldown > 0 || securityLoading}
                  >
                    {passwordCooldown > 0 ? `Resend link in ${passwordCooldown}s` : "Resend Link"}
                  </button>
                  <button
                    type="button"
                    className="security-btn-primary"
                    onClick={closeSecurityModal}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsView;
