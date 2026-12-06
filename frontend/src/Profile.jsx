import { getApiBaseUrl } from "./config";
import { useEffect, useState, useMemo, useRef } from "react";

// Curated options for dropdowns and selectors
const DEGREE_OPTIONS = [
  "B.Tech",
  "B.E.",
  "BCA",
  "MCA",
  "B.Sc Computer Science",
  "B.Sc Information Technology",
  "M.Sc Computer Science",
  "Diploma in Engineering",
  "Other",
];

const YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Graduated",
];

const GENDER_OPTIONS = [
  "Male",
  "Female",
  "Other",
  "Prefer not to say",
];

const EXPERIENCE_LEVEL_OPTIONS = [
  "Fresher",
  "Entry-Level (0-1 yrs)",
  "Intermediate (1-3 yrs)",
  "Experienced (3+ yrs)",
];

const PROFICIENCY_OPTIONS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

const POPULAR_SOFT_SKILLS = [
  "Communication",
  "Problem Solving",
  "Teamwork",
  "Leadership",
  "Time Management",
  "Adaptability",
  "Critical Thinking",
  "Presentation",
  "Work Ethic",
  "Creative Thinking",
];

export const COUNTRY_CODES = [
  { code: "IN", name: "India", dialCode: "+91", flag: "🇮🇳", length: 10 },
  { code: "US", name: "United States", dialCode: "+1", flag: "🇺🇸", length: 10 },
  { code: "GB", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧", length: 10 },
  { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦", length: 10 },
  { code: "AU", name: "Australia", dialCode: "+61", flag: "🇦🇺", length: 9 },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪", length: 9 },
  { code: "SG", name: "Singapore", dialCode: "+65", flag: "🇸🇬", length: 8 },
  { code: "DE", name: "Germany", dialCode: "+49", flag: "🇩🇪", length: 11 },
  { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷", length: 9 },
  { code: "JP", name: "Japan", dialCode: "+81", flag: "🇯🇵", length: 10 },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966", flag: "🇸🇦", length: 9 },
  { code: "NZ", name: "New Zealand", dialCode: "+64", flag: "🇳🇿", length: 9 },
];

export const parsePhoneNumber = (rawPhone) => {
  if (!rawPhone || !rawPhone.toString().trim()) {
    return { selectedCountry: COUNTRY_CODES[0], nationalNumber: "" };
  }
  const cleaned = rawPhone.toString().trim();
  for (const c of COUNTRY_CODES) {
    if (cleaned.startsWith(c.dialCode)) {
      return {
        selectedCountry: c,
        nationalNumber: cleaned.substring(c.dialCode.length).trim().replace(/[^\d]/g, ""),
      };
    }
  }
  return {
    selectedCountry: COUNTRY_CODES[0],
    nationalNumber: cleaned.replace(/^\+?91/, "").replace(/[^\d]/g, "").trim(),
  };
};

export const renderCountryFlag = (code) => {
  switch (code) {
    case "IN":
      return (
        <svg width="22" height="15" viewBox="0 0 30 20" style={{ borderRadius: 2, display: "inline-block", verticalAlign: "middle" }}>
          <rect width="30" height="20" fill="#138808" />
          <rect width="30" height="13.33" fill="#ffffff" />
          <rect width="30" height="6.67" fill="#FF9933" />
          <circle cx="15" cy="10" r="3" fill="#000080" />
        </svg>
      );
    case "US":
      return (
        <svg width="22" height="15" viewBox="0 0 30 20" style={{ borderRadius: 2, display: "inline-block", verticalAlign: "middle" }}>
          <rect width="30" height="20" fill="#B22234" />
          <rect y="2.8" width="30" height="2.8" fill="#ffffff" />
          <rect y="8.4" width="30" height="2.8" fill="#ffffff" />
          <rect y="14" width="30" height="2.8" fill="#ffffff" />
          <rect width="13" height="11" fill="#3C3B6E" />
        </svg>
      );
    case "GB":
      return (
        <svg width="22" height="15" viewBox="0 0 30 20" style={{ borderRadius: 2, display: "inline-block", verticalAlign: "middle" }}>
          <rect width="30" height="20" fill="#012169" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#ffffff" strokeWidth="4" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
          <path d="M15,0 V20 M0,10 H30" stroke="#ffffff" strokeWidth="6" />
          <path d="M15,0 V20 M0,10 H30" stroke="#C8102E" strokeWidth="3" />
        </svg>
      );
    case "CA":
      return (
        <svg width="22" height="15" viewBox="0 0 30 20" style={{ borderRadius: 2, display: "inline-block", verticalAlign: "middle" }}>
          <rect width="30" height="20" fill="#FF0000" />
          <rect x="8" width="14" height="20" fill="#ffffff" />
          <polygon points="15,4 17,9 19,8 18,12 16,11 15,16 14,11 12,12 11,8 13,9" fill="#FF0000" />
        </svg>
      );
    case "AE":
      return (
        <svg width="22" height="15" viewBox="0 0 30 20" style={{ borderRadius: 2, display: "inline-block", verticalAlign: "middle" }}>
          <rect width="30" height="20" fill="#000000" />
          <rect width="30" height="13.33" fill="#ffffff" />
          <rect width="30" height="6.67" fill="#00732f" />
          <rect width="9" height="20" fill="#ff0000" />
        </svg>
      );
    default:
      return <span style={{ fontSize: "16px", lineHeight: 1 }}>🌐</span>;
  }
};

// Helper: Convert YYYY-MM-DD or other ISO date to DD/MM/YYYY
export const formatIsoToDdMmYyyy = (isoStr) => {
  if (!isoStr) return "";
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(isoStr)) return isoStr;
  const match = isoStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, yyyy, mm, dd] = match;
    return `${dd}/${mm}/${yyyy}`;
  }
  return isoStr;
};

// Helper: Validate DD/MM/YYYY and return { valid: boolean, isoDate: string, error: string }
export const validateAndConvertDdMmYyyy = (val) => {
  if (!val || !val.trim()) {
    return { valid: true, isoDate: "", error: "" };
  }
  const trimmed = val.trim();
  const parts = trimmed.split("/");
  if (parts.length !== 3) {
    return { valid: false, isoDate: "", error: "Date must be in DD/MM/YYYY format (e.g. 15/08/2003)." };
  }
  const [dStr, mStr, yStr] = parts;
  if (!/^\d{1,2}$/.test(dStr) || !/^\d{1,2}$/.test(mStr) || !/^\d{4}$/.test(yStr)) {
    return { valid: false, isoDate: "", error: "Invalid date format. Use DD/MM/YYYY." };
  }
  const day = parseInt(dStr, 10);
  const month = parseInt(mStr, 10);
  const year = parseInt(yStr, 10);

  if (month < 1 || month > 12) {
    return { valid: false, isoDate: "", error: "Month must be between 01 and 12." };
  }
  if (year < 1900) {
    return { valid: false, isoDate: "", error: "Year cannot be earlier than 1900." };
  }
  const currentYear = new Date().getFullYear();
  if (year > currentYear) {
    return { valid: false, isoDate: "", error: "Date of birth cannot be in the future." };
  }

  // Check days in given month (including leap year)
  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) {
    const monthFormatted = month < 10 ? "0" + month : month;
    return { valid: false, isoDate: "", error: `Day must be between 01 and ${daysInMonth} for month ${monthFormatted}.` };
  }

  // Check future date
  const parsedDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsedDate > today) {
    return { valid: false, isoDate: "", error: "Date of birth cannot be in the future." };
  }

  const pad = (n) => (n < 10 ? "0" + n : "" + n);
  const isoDate = `${year}-${pad(month)}-${pad(day)}`;
  return { valid: true, isoDate, error: "" };
};

function Profile({ studentId: propStudentId, onProfileUpdated, onNavigateSection }) {
  const studentId = propStudentId || localStorage.getItem("studentId");
  const token = localStorage.getItem("token");
  const fileInputRef = useRef(null);
  const datePickerRef = useRef(null);

  // Main 3-section profile form state (Personal, Academic, Professional)
  const [form, setForm] = useState({
    // Section 1: Personal Information
    name: "",
    profilePhoto: "",
    dateOfBirth: "", // Stored internally as YYYY-MM-DD for backend compatibility
    gender: "Prefer not to say",
    city: "",
    email: "",
    phone: "",
    phoneVerified: false,
    emailVerified: false,

    // Section 2: Academic Information
    degree: "B.Tech",
    branch: "",
    specialization: "",
    college: "",
    university: "",
    currentYear: "1st Year",
    graduationYear: "",
    cgpa: "",
    percentage: "",

    // Section 3: Professional Information
    professionalSummary: "",
    experienceLevel: "Fresher",
    internshipExperience: "",
    certifications: "",
    projects: "",
    careerGoal: "",
    targetRole: "",
    careerInterests: [],
    workType: "Full-time",
  });

  // Typable Date of Birth states
  const [dobInput, setDobInput] = useState("");
  const [dobError, setDobError] = useState("");

  // Skills list state: array of { id, name, category, level }
  const [skillsList, setSkillsList] = useState([]);

  // System reference data from backend
  const [availableCareers, setAvailableCareers] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);

  // Snapshot for Discard Changes
  const [initialData, setInitialData] = useState(null);

  // Technical Skill selection (Standard dropdown only — custom typing removed)
  const [selectedTechDropdown, setSelectedTechDropdown] = useState("");
  const [newTechSkillLevel, setNewTechSkillLevel] = useState("Intermediate");

  // Soft Skills Input state
  const [newSoftSkillName, setNewSoftSkillName] = useState("");
  const [newSoftSkillLevel, setNewSoftSkillLevel] = useState("Intermediate");
  const [selectedSoftDropdown, setSelectedSoftDropdown] = useState("");

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saveToast, setSaveToast] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  // ==========================================
  // SECTION 3: CERTIFICATIONS & PROJECTS STATE
  // ==========================================
  const [certificationsList, setCertificationsList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [certLoading, setCertLoading] = useState(false);
  const [projLoading, setProjLoading] = useState(false);
  const [certActionMsg, setCertActionMsg] = useState("");
  const [certActionErr, setCertActionErr] = useState("");
  const [projActionMsg, setProjActionMsg] = useState("");
  const [projActionErr, setProjActionErr] = useState("");

  // Certification Add / Edit form state
  const [showCertForm, setShowCertForm] = useState(false);
  const [editingCertId, setEditingCertId] = useState(null);
  const [certForm, setCertForm] = useState({
    certificationName: "",
    issuingOrganization: "",
    issueDate: "",
    credentialId: "",
    credentialLink: "",
  });
  const [certFile, setCertFile] = useState(null);
  const [certFileError, setCertFileError] = useState("");
  const certFileInputRef = useRef(null);

  // Project Add / Edit form state
  const [showProjForm, setShowProjForm] = useState(false);
  const [editingProjId, setEditingProjId] = useState(null);
  const [projForm, setProjForm] = useState({
    projectName: "",
    description: "",
    technologies: "",
    projectLink: "",
  });
  const [projFile, setProjFile] = useState(null);
  const [projFileError, setProjFileError] = useState("");
  const projFileInputRef = useRef(null);

  // Document Preview Modal
  const [docPreviewModal, setDocPreviewModal] = useState({
    isOpen: false,
    title: "",
    fileUrl: "",
    fileType: "",
    fileName: "",
    downloadUrl: "",
  });

  // ==========================================
  // DYNAMIC AGE CALCULATION FROM DATE OF BIRTH
  // ==========================================
  const calculatedAge = useMemo(() => {
    if (!form.dateOfBirth) return "Not provided";
    const birthDate = new Date(form.dateOfBirth);
    if (isNaN(birthDate.getTime())) return "Not provided";
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? `${age} years` : "Not provided";
  }, [form.dateOfBirth]);

  // ==========================================
  // PROFILE PHOTO UPLOAD HANDLER
  // ==========================================
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photo size must be less than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64Data = uploadEvent.target?.result;
      if (base64Data) {
        setForm((prev) => ({ ...prev, profilePhoto: base64Data }));
        setMessage("Photo updated. Click 'Save Profile' to keep changes.");
        setError("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setForm((prev) => ({ ...prev, profilePhoto: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setMessage("Photo removed. Click 'Save Profile' to keep changes.");
  };

  // ==========================================
  // LOAD PROFILE & REFERENCE DATA
  // ==========================================
  useEffect(() => {
    if (!studentId) {
      setLoading(false);
      setError("Student ID not found. Please log in again.");
      return;
    }

    let isMounted = true;

    const fetchAllData = async () => {
      setLoading(true);
      setError("");

      const authHeaders = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      try {
        // Load available careers (public)
        fetch(`${getApiBaseUrl()}/api/careers`)
          .then((res) => (res.ok ? res.json() : []))
          .then((data) => {
            if (isMounted && Array.isArray(data)) {
              setAvailableCareers(data);
            }
          })
          .catch(() => {});

        // Load available skills (public)
        fetch(`${getApiBaseUrl()}/api/skills`)
          .then((res) => (res.ok ? res.json() : []))
          .then((data) => {
            if (isMounted && Array.isArray(data)) {
              setAvailableSkills(data);
            }
          })
          .catch(() => {});

        // Load student profile
        const profileRes = await fetch(
          `${getApiBaseUrl()}/api/profile/${studentId}`,
          { headers: authHeaders }
        );

        if (!profileRes.ok) {
          if (profileRes.status === 403) {
            throw new Error("Access denied. Please log in again.");
          }
          throw new Error("Unable to load student profile.");
        }

        const data = await profileRes.json();

        if (!isMounted) return;

        // Parse careerInterests
        const parsedCareerInterests = data.careerInterests
          ? data.careerInterests
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [];

        const loadedDobIso = data.dateOfBirth || "";
        const formattedDob = formatIsoToDdMmYyyy(loadedDobIso);

        const initialForm = {
          // Section 1: Personal Information
          name: data.name || "",
          profilePhoto: data.profilePhoto || "",
          dateOfBirth: loadedDobIso,
          gender: data.gender || "Prefer not to say",
          city: data.city || "",
          email: data.email || "",
          phone: data.phone || "",
          phoneVerified: !!data.phoneVerified,
          emailVerified: !!data.emailVerified,

          // Section 2: Academic Information
          degree: data.degree || data.education || "B.Tech",
          branch: data.branch || "",
          specialization: data.specialization || "",
          college: data.college || "",
          university: data.university || "",
          currentYear: data.currentYear || "1st Year",
          graduationYear: data.graduationYear || "",
          cgpa: data.cgpa || "",
          percentage: data.percentage || "",

          // Section 3: Professional Information
          professionalSummary: data.professionalSummary || "",
          experienceLevel: data.experienceLevel || data.careerLevel || "Fresher",
          internshipExperience: data.internshipExperience || "",
          certifications: data.certifications || "",
          projects: data.projects || "",
          careerGoal: data.careerGoal || "",
          targetRole: data.targetRole || "",
          careerInterests: parsedCareerInterests,
          workType: data.workType || "Full-time",
        };

        const initialSkills = Array.isArray(data.skillsList) ? data.skillsList : [];

        setForm(initialForm);
        setDobInput(formattedDob);
        setDobError("");
        setSkillsList(initialSkills);
        setInitialData({
          form: initialForm,
          dobInput: formattedDob,
          skillsList: initialSkills,
        });

        // Load certifications and projects
        try {
          const [certsRes, projsRes] = await Promise.all([
            fetch(`${getApiBaseUrl()}/api/profile/certifications/${studentId}`, { headers: authHeaders }),
            fetch(`${getApiBaseUrl()}/api/profile/projects/${studentId}`, { headers: authHeaders }),
          ]);
          if (certsRes.ok) {
            const certData = await certsRes.json();
            if (isMounted) setCertificationsList(certData);
          }
          if (projsRes.ok) {
            const projData = await projsRes.json();
            if (isMounted) setProjectsList(projData);
          }
        } catch (cpErr) {
          console.warn("Certifications/projects initial load warning:", cpErr);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Profile load error:", err);
          setError(err.message || "Failed to load profile.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAllData();

    return () => {
      isMounted = false;
    };
  }, [studentId, token]);

  // ==========================================
  // COMPLETION PERCENTAGE ACROSS 3 SECTIONS
  // Personal (35%) + Academic (35%) + Professional & Skills (30%) = 100%
  // ==========================================
  const completion = useMemo(() => {
    let score = 0;

    // 1. Personal Information (35%)
    if (form.name?.trim()) score += 10;
    if (form.gender?.trim() && form.gender !== "Prefer not to say") score += 7;
    else if (form.gender) score += 4;
    if (form.dateOfBirth) score += 8;
    if (form.city?.trim()) score += 5;
    if (form.profilePhoto?.trim()) score += 5;

    // 2. Academic Information (35%)
    if (form.degree?.trim()) score += 7;
    if (form.branch?.trim()) score += 7;
    if (form.college?.trim()) score += 7;
    if (form.university?.trim()) score += 5;
    if (form.currentYear?.trim()) score += 5;
    if (form.cgpa?.trim() || form.percentage?.trim()) score += 4;

    // 3. Professional Information & Skills (30%)
    if (form.professionalSummary?.trim() || form.careerGoal?.trim()) score += 7;
    if (form.experienceLevel?.trim()) score += 5;
    if (skillsList.length > 0) score += 8;
    if (certificationsList.length > 0 || form.certifications?.trim()) score += 5;
    if (projectsList.length > 0 || form.projects?.trim() || form.internshipExperience?.trim()) score += 5;

    return Math.min(100, Math.round(score));
  }, [form, skillsList, certificationsList, projectsList]);

  // Completion Badge details
  const completionBadge = useMemo(() => {
    if (completion >= 80) {
      return { text: "Profile Complete", color: "#00875a", bg: "#e3fcef" };
    }
    if (completion >= 50) {
      return { text: "Intermediate Profile", color: "#ff8b00", bg: "#fff0b3" };
    }
    return { text: "Profile Incomplete", color: "#de350b", bg: "#ffebe6" };
  }, [completion]);

  // Form input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });
    setMessage("");
    setError("");
  };

  // Typable Date of Birth handler
  const handleDobChange = (e) => {
    const val = e.target.value;
    setDobInput(val);
    setMessage("");
    setError("");

    if (!val.trim()) {
      setDobError("");
      setForm((prev) => ({ ...prev, dateOfBirth: "" }));
      return;
    }

    const res = validateAndConvertDdMmYyyy(val);
    if (res.valid) {
      setDobError("");
      setForm((prev) => ({ ...prev, dateOfBirth: res.isoDate }));
    } else {
      setDobError(res.error);
      setForm((prev) => ({ ...prev, dateOfBirth: "" }));
    }
  };

  // Calendar picker selection handler
  const handleCalendarPickerChange = (e) => {
    const val = e.target.value; // YYYY-MM-DD
    if (val) {
      const formatted = formatIsoToDdMmYyyy(val);
      setDobInput(formatted);
      setDobError("");
      setForm((prev) => ({ ...prev, dateOfBirth: val }));
    }
    setMessage("");
    setError("");
  };

  // Skills handlers
  const handleAddTechSkill = () => {
    const skillName = selectedTechDropdown.trim();
    if (!skillName) {
      setError("Please select a technical skill from the list.");
      return;
    }
    if (skillsList.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
      setError(`"${skillName}" is already in your skills list.`);
      return;
    }

    const newSkill = {
      name: skillName,
      category: "TECHNICAL",
      level: newTechSkillLevel,
    };

    setSkillsList((prev) => [...prev, newSkill]);
    setSelectedTechDropdown("");
    setError("");
    setMessage("");
  };

  const handleAddSoftSkill = () => {
    const skillName = (selectedSoftDropdown || newSoftSkillName).trim();
    if (!skillName) {
      setError("Please select or enter a professional skill.");
      return;
    }
    if (skillsList.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
      setError(`"${skillName}" is already in your skills list.`);
      return;
    }

    const newSkill = {
      name: skillName,
      category: "PROFESSIONAL",
      level: newSoftSkillLevel,
    };

    setSkillsList((prev) => [...prev, newSkill]);
    setNewSoftSkillName("");
    setSelectedSoftDropdown("");
    setError("");
    setMessage("");
  };

  const handleQuickAddSoftSkill = (skillName) => {
    if (skillsList.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
      return;
    }
    const newSkill = {
      name: skillName,
      category: "PROFESSIONAL",
      level: "Intermediate",
    };
    setSkillsList((prev) => [...prev, newSkill]);
  };

  const handleUpdateSkillLevel = (skillName, newLevel) => {
    setSkillsList((prev) =>
      prev.map((s) => (s.name === skillName ? { ...s, level: newLevel } : s))
    );
  };

  const handleRemoveSkill = (skillName) => {
    setSkillsList((prev) => prev.filter((s) => s.name !== skillName));
  };

  // ==========================================
  // CERTIFICATIONS & PROJECTS HANDLERS
  // ==========================================
  const validateUploadedFile = (file) => {
    if (!file) return { valid: false, error: "No file selected." };
    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
    if (file.size > MAX_SIZE) {
      return {
        valid: false,
        error: `File size exceeds 5MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB). Please select a file under 5MB.`,
      };
    }
    const ext = file.name.split(".").pop().toLowerCase();
    const ALLOWED_EXTS = ["pdf", "jpg", "jpeg", "png"];
    if (!ALLOWED_EXTS.includes(ext)) {
      return {
        valid: false,
        error: "Invalid file format. Only PDF, JPG, JPEG, and PNG files are allowed.",
      };
    }
    return { valid: true, error: "" };
  };

  const handleCertFileSelect = (file) => {
    if (!file) return;
    const validation = validateUploadedFile(file);
    if (!validation.valid) {
      setCertFileError(validation.error);
      setCertFile(null);
      if (certFileInputRef.current) certFileInputRef.current.value = "";
    } else {
      setCertFileError("");
      setCertFile(file);
    }
  };

  const handleProjFileSelect = (file) => {
    if (!file) return;
    const validation = validateUploadedFile(file);
    if (!validation.valid) {
      setProjFileError(validation.error);
      setProjFile(null);
      if (projFileInputRef.current) projFileInputRef.current.value = "";
    } else {
      setProjFileError("");
      setProjFile(file);
    }
  };

  const resetCertForm = () => {
    setCertForm({
      certificationName: "",
      issuingOrganization: "",
      issueDate: "",
      credentialId: "",
      credentialLink: "",
    });
    setCertFile(null);
    setCertFileError("");
    setEditingCertId(null);
    setShowCertForm(false);
    if (certFileInputRef.current) certFileInputRef.current.value = "";
  };

  const resetProjForm = () => {
    setProjForm({
      projectName: "",
      description: "",
      technologies: "",
      projectLink: "",
    });
    setProjFile(null);
    setProjFileError("");
    setEditingProjId(null);
    setShowProjForm(false);
    if (projFileInputRef.current) projFileInputRef.current.value = "";
  };

  const handleSaveCertification = async (e) => {
    if (e) e.preventDefault();
    if (!certForm.certificationName.trim()) {
      setCertActionErr("Certification name is required.");
      return;
    }
    if (!certForm.issuingOrganization.trim()) {
      setCertActionErr("Issuing organization is required.");
      return;
    }
    // REQUIRED FIELDS ENFORCEMENT
    if (!certForm.credentialId?.trim()) {
      setCertActionErr("Credential ID is required.");
      return;
    }
    if (!certForm.credentialLink?.trim()) {
      setCertActionErr("Credential Verification URL is required.");
      return;
    }
    const urlPattern = /^https?:\/\/.+/i;
    if (!urlPattern.test(certForm.credentialLink.trim())) {
      setCertActionErr("Verification URL must start with http:// or https:// and be a valid web link.");
      return;
    }

    setCertLoading(true);
    setCertActionMsg("");
    setCertActionErr("");

    try {
      const formData = new FormData();
      formData.append("certificationName", certForm.certificationName.trim());
      formData.append("issuingOrganization", certForm.issuingOrganization.trim());
      if (certForm.issueDate) formData.append("issueDate", certForm.issueDate);
      formData.append("credentialId", certForm.credentialId.trim());
      formData.append("credentialLink", certForm.credentialLink.trim());
      if (certFile) formData.append("file", certFile);

      const url = editingCertId
        ? `${getApiBaseUrl()}/api/profile/certifications/${editingCertId}`
        : `${getApiBaseUrl()}/api/profile/certifications/${studentId}`;
      const method = editingCertId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save certification.");
      }

      if (editingCertId) {
        setCertificationsList((prev) => prev.map((c) => (c.id === editingCertId ? data : c)));
        setCertActionMsg("Certification updated successfully!");
      } else {
        setCertificationsList((prev) => [data, ...prev]);
        setCertActionMsg("Certification added successfully!");
      }

      resetCertForm();
      setTimeout(() => setCertActionMsg(""), 4000);
    } catch (err) {
      console.error("Save cert error:", err);
      setCertActionErr(err.message || "Error saving certification.");
    } finally {
      setCertLoading(false);
    }
  };

  const handleEditCertification = (cert) => {
    setCertForm({
      certificationName: cert.certificationName || "",
      issuingOrganization: cert.issuingOrganization || "",
      issueDate: cert.issueDate || "",
      credentialId: cert.credentialId || "",
      credentialLink: cert.credentialLink || "",
    });
    setEditingCertId(cert.id);
    setCertFile(null);
    setCertFileError("");
    setShowCertForm(true);
    setCertActionMsg("");
    setCertActionErr("");
  };

  const handleDeleteCertification = async (certId) => {
    if (!window.confirm("Are you sure you want to delete this certification? Any attached certificate file will also be permanently removed.")) {
      return;
    }
    setCertLoading(true);
    setCertActionMsg("");
    setCertActionErr("");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/certifications/${certId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to delete certification.");
      }
      setCertificationsList((prev) => prev.filter((c) => c.id !== certId));
      setCertActionMsg("Certification deleted successfully.");
      setTimeout(() => setCertActionMsg(""), 4000);
    } catch (err) {
      console.error("Delete cert error:", err);
      setCertActionErr(err.message || "Error deleting certification.");
    } finally {
      setCertLoading(false);
    }
  };

  const handleSaveProject = async (e) => {
    if (e) e.preventDefault();
    if (!projForm.projectName.trim()) {
      setProjActionErr("Project title is required.");
      return;
    }
    if (!projForm.description.trim()) {
      setProjActionErr("Project description is required.");
      return;
    }
    if (projForm.projectLink?.trim()) {
      const urlPattern = /^https?:\/\/.+/i;
      if (!urlPattern.test(projForm.projectLink.trim())) {
        setProjActionErr("Project link must start with http:// or https:// (or leave it blank).");
        return;
      }
    }

    setProjLoading(true);
    setProjActionMsg("");
    setProjActionErr("");

    try {
      const formData = new FormData();
      formData.append("projectName", projForm.projectName.trim());
      formData.append("description", projForm.description.trim());
      if (projForm.technologies?.trim()) formData.append("technologies", projForm.technologies.trim());
      if (projForm.projectLink?.trim()) formData.append("projectLink", projForm.projectLink.trim());
      if (projFile) formData.append("file", projFile);

      const url = editingProjId
        ? `${getApiBaseUrl()}/api/profile/projects/${editingProjId}`
        : `${getApiBaseUrl()}/api/profile/projects/${studentId}`;
      const method = editingProjId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save project.");
      }

      if (editingProjId) {
        setProjectsList((prev) => prev.map((p) => (p.id === editingProjId ? data : p)));
        setProjActionMsg("Project updated successfully!");
      } else {
        setProjectsList((prev) => [data, ...prev]);
        setProjActionMsg("Project added successfully!");
      }

      resetProjForm();
      setTimeout(() => setProjActionMsg(""), 4000);
    } catch (err) {
      console.error("Save project error:", err);
      setProjActionErr(err.message || "Error saving project.");
    } finally {
      setProjLoading(false);
    }
  };

  const handleEditProject = (proj) => {
    setProjForm({
      projectName: proj.projectName || "",
      description: proj.description || "",
      technologies: proj.technologies || "",
      projectLink: proj.projectLink || "",
    });
    setEditingProjId(proj.id);
    setProjFile(null);
    setProjFileError("");
    setShowProjForm(true);
    setProjActionMsg("");
    setProjActionErr("");
  };

  const handleDeleteProject = async (projId) => {
    if (!window.confirm("Are you sure you want to delete this project? Any attached document or screenshot will also be permanently removed.")) {
      return;
    }
    setProjLoading(true);
    setProjActionMsg("");
    setProjActionErr("");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/projects/${projId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to delete project.");
      }
      setProjectsList((prev) => prev.filter((p) => p.id !== projId));
      setProjActionMsg("Project deleted successfully.");
      setTimeout(() => setProjActionMsg(""), 4000);
    } catch (err) {
      console.error("Delete project error:", err);
      setProjActionErr(err.message || "Error deleting project.");
    } finally {
      setProjLoading(false);
    }
  };

  const handleOpenDocPreview = (title, fileUrl, fileType, fileName, downloadUrl) => {
    setDocPreviewModal({
      isOpen: true,
      title,
      fileUrl,
      fileType: fileType || "",
      fileName: fileName || "document",
      downloadUrl: downloadUrl || "",
    });
  };

  const handleCloseDocPreview = () => {
    setDocPreviewModal({
      isOpen: false,
      title: "",
      fileUrl: "",
      fileType: "",
      fileName: "",
      downloadUrl: "",
    });
  };

  const handleDownloadFile = (downloadUrl, fileName) => {
    const fullUrl = downloadUrl.startsWith("http")
      ? downloadUrl
      : `${getApiBaseUrl()}${downloadUrl}&token=${encodeURIComponent(token)}`;
    const a = document.createElement("a");
    a.href = fullUrl;
    a.download = fileName || "document";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ==========================================
  // DISCARD ALL CHANGES & RESET
  // ==========================================
  const handleDiscardChanges = () => {
    if (!initialData) return;
    setForm(initialData.form);
    setDobInput(initialData.dobInput || "");
    setDobError("");
    setSkillsList(initialData.skillsList);
    setMessage("Changes discarded.");
    setError("");
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    // ==========================================
    // MANDATORY FIELD VALIDATION & ERROR SCROLL
    // ==========================================
    const errors = {};
    const errorFieldOrder = [];

    // 1. Full Name (Required)
    if (!form.name || !form.name.trim()) {
      errors.name = "Full Name is required.";
      errorFieldOrder.push("name");
    }

    // 2. Highest Education / Degree (Required)
    if (!form.degree || !form.degree.trim()) {
      errors.degree = "Highest Education / Degree is required.";
      errorFieldOrder.push("degree");
    }

    // 3. Branch / Major (Required)
    if (!form.branch || !form.branch.trim()) {
      errors.branch = "Branch / Major is required.";
      errorFieldOrder.push("branch");
    }

    // 4. College / Institution Name (Required)
    if (!form.college || !form.college.trim()) {
      errors.college = "College / Institution Name is required.";
      errorFieldOrder.push("college");
    }

    // 5. Target Career / Job Role (Required)
    const hasRole = (form.targetRole && form.targetRole.trim()) || (form.careerGoal && form.careerGoal.trim());
    if (!hasRole) {
      errors.targetRole = "Target Job Role or Career Goal is required.";
      errorFieldOrder.push("targetRole");
    }

    // 6. Date of Birth (Format & Range if entered)
    let validIsoDob = null;
    if (dobInput && dobInput.trim()) {
      const dobValidation = validateAndConvertDdMmYyyy(dobInput);
      if (!dobValidation.valid) {
        errors.dateOfBirth = dobValidation.error;
        setDobError(dobValidation.error);
        errorFieldOrder.push("dateOfBirth");
      } else {
        validIsoDob = dobValidation.isoDate;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError("Please complete all required fields highlighted below before saving.");
      setSaveToast(null);

      // Scroll to the first invalid field and focus it
      const firstInvalidId = errorFieldOrder[0];
      if (firstInvalidId) {
        setTimeout(() => {
          const el = document.getElementById(firstInvalidId);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.focus({ preventScroll: true });
          }
        }, 50);
      }
      return;
    }

    // Clear previous errors if all valid
    setFieldErrors({});

    // Check if user has an unsaved in-progress certification form with missing required fields
    if (showCertForm) {
      if (!certForm.credentialId?.trim() || !certForm.credentialLink?.trim()) {
        setError("You have an unsaved certification with missing Credential ID or Verification URL. Please complete or cancel the certification entry before saving your profile.");
        return;
      }
    }

    // Check if user has an unsaved in-progress project form with missing required fields
    if (showProjForm) {
      if (!projForm.projectName?.trim() || !projForm.description?.trim()) {
        setError("You have an unsaved project entry with missing Project Title or Description. Please complete or cancel the project entry before saving your profile.");
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        profilePhoto: form.profilePhoto || "",
        dateOfBirth: validIsoDob,
        gender: form.gender,
        city: form.city.trim(),
        degree: form.degree,
        education: form.degree,
        branch: form.branch.trim(),
        specialization: form.specialization.trim(),
        college: form.college.trim(),
        university: form.university.trim(),
        currentYear: form.currentYear,
        graduationYear: form.graduationYear ? form.graduationYear.toString().trim() : "",
        cgpa: form.cgpa.trim(),
        percentage: form.percentage.trim(),
        professionalSummary: form.professionalSummary.trim(),
        experienceLevel: form.experienceLevel,
        internshipExperience: form.internshipExperience.trim(),
        certifications: form.certifications.trim(),
        projects: form.projects.trim(),
        careerGoal: form.careerGoal.trim(),
        targetRole: form.targetRole.trim(),
        careerInterests: Array.isArray(form.careerInterests) ? form.careerInterests.join(", ") : (form.careerInterests || ""),
        careerLevel: form.experienceLevel,
        workType: form.workType,
        skillsList: skillsList.map((s) => ({
          name: s.name,
          category: s.category || "TECHNICAL",
          level: s.level || "Intermediate",
        })),
      };

      const response = await fetch(
        `${getApiBaseUrl()}/api/profile/${studentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      const updatedForm = {
        ...form,
        name: data.name || form.name,
        profilePhoto: data.profilePhoto || form.profilePhoto,
        dateOfBirth: data.dateOfBirth !== undefined ? data.dateOfBirth : form.dateOfBirth,
        gender: data.gender || form.gender,
        city: data.city || form.city,
        email: data.email !== undefined ? data.email : form.email,
        phone: data.phone !== undefined ? data.phone : form.phone,
        phoneVerified: data.phoneVerified !== undefined ? !!data.phoneVerified : form.phoneVerified,
        emailVerified: data.emailVerified !== undefined ? !!data.emailVerified : form.emailVerified,
      };
      setForm(updatedForm);

      const newFormattedDob = formatIsoToDdMmYyyy(updatedForm.dateOfBirth);
      setDobInput(newFormattedDob);
      setDobError("");

      setInitialData({
        form: { ...updatedForm },
        dobInput: newFormattedDob,
        skillsList: [...skillsList],
      });

      if (data.name) {
        localStorage.setItem("studentName", data.name);
      }

      if (onProfileUpdated) {
        onProfileUpdated(data);
      }

      // Show floating green success notification (auto-dismisses after 4 seconds)
      setSaveToast("✓ Profile updated successfully");
      setTimeout(() => {
        setSaveToast(null);
      }, 4000);

      setMessage("Profile saved successfully!");
      // Remain on page, do not redirect
    } catch (err) {
      console.error("Profile save error:", err);
      setError(err.message || "An error occurred while saving your profile.");
    } finally {
      setSaving(false);
    }
  };

  const techSkills = skillsList.filter((s) => s.category !== "PROFESSIONAL");
  const softSkills = skillsList.filter((s) => s.category === "PROFESSIONAL");

  const getProficiencyColor = (level) => {
    switch (level) {
      case "Expert":
        return { bg: "#fce8f3", color: "#b3004b", border: "#f8b4d9" };
      case "Advanced":
        return { bg: "#f0f5ff", color: "#1d39c4", border: "#adc6ff" };
      case "Intermediate":
        return { bg: "#e6f7ff", color: "#0050b3", border: "#91d5ff" };
      default:
        return { bg: "#f6ffed", color: "#389e0d", border: "#b7eb8f" };
    }
  };

  if (loading) {
    return (
      <section className="profile-container">
        <div className="dashboard-card ref-card profile-loading-card">
          <div className="profile-spinner"></div>
          <h3>Loading Student Profile...</h3>
          <p>Fetching your personal, academic, and professional details.</p>
        </div>
      </section>
    );
  }

  return (
    <div className="profile-container">
      {/* Floating Success Toast */}
      {saveToast && (
        <div className="profile-success-toast" role="alert">
          <span>{saveToast}</span>
          <button
            type="button"
            onClick={() => setSaveToast(null)}
            aria-label="Close notification"
            style={{
              background: "transparent",
              border: "none",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "14px",
              marginLeft: "8px",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* ==========================================
          HEADER & COMPLETION PROGRESS
      ========================================== */}
      <section className="dashboard-card ref-card profile-header-card">
        <div className="profile-header-main">
          <div className="profile-header-info">
            <div className="profile-avatar-large" style={{ overflow: "hidden", position: "relative" }}>
              {form.profilePhoto ? (
                <img
                  src={form.profilePhoto}
                  alt="Profile"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : form.name ? (
                form.name.charAt(0).toUpperCase()
              ) : (
                "S"
              )}
            </div>
            <div>
              <div className="profile-header-title-row">
                <h2 className="profile-title">{form.name || "Student Profile"}</h2>
                <span
                  className="profile-completion-badge"
                  style={{
                    backgroundColor: completionBadge.bg,
                    color: completionBadge.color,
                  }}
                >
                  {completionBadge.text}
                </span>
              </div>
              <p className="profile-subtitle">
                Complete your profile sections to receive tailored AI career roadmaps and job readiness scoring.
              </p>
            </div>
          </div>

          <div className="profile-completion-meter">
            <div className="profile-meter-header">
              <span className="profile-meter-label">Profile Completion</span>
              <span className="profile-meter-value">{completion}%</span>
            </div>
            <div className="profile-progress-bar-bg">
              <div
                className="profile-progress-bar-fill"
                style={{
                  width: `${completion}%`,
                  backgroundColor:
                    completion >= 80 ? "#00875a" : completion >= 50 ? "#ff3b8d" : "#ff8b00",
                }}
              />
            </div>
          </div>
        </div>

        {/* Global Alert Messages */}
        {message && (
          <div className="profile-alert profile-alert-success">
            <span>✅</span>
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="profile-alert profile-alert-error">
            <span>❌</span>
            <span>{error}</span>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit} className="profile-form" noValidate>

        {/* ==========================================
            SECTION 1: PERSONAL INFORMATION
        ========================================== */}
        <section className="dashboard-card ref-card profile-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">👤</div>
            <div>
              <h3 className="ref-card-title">1. Personal Information</h3>
              <p className="ref-card-subtitle">Your identity, profile photo, and demographic details</p>
            </div>
          </div>

          {/* Profile Photo Uploader */}
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "24px", padding: "16px", background: "#fff5f9", borderRadius: "12px", border: "1px dashed #f4c8dc" }}>
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                background: "#ff3b8d",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: "700",
                overflow: "hidden",
                flexShrink: 0,
                border: "3px solid #ffffff",
                boxShadow: "0 4px 12px rgba(255, 59, 141, 0.2)",
              }}
            >
              {form.profilePhoto ? (
                <img
                  src={form.profilePhoto}
                  alt="Avatar"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : form.name ? (
                form.name.charAt(0).toUpperCase()
              ) : (
                "S"
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: "600", fontSize: "15px", color: "#1e293b", marginBottom: "4px" }}>
                Profile Picture
              </div>
              <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#64748b" }}>
                Upload a JPG, PNG, or WEBP image under 2MB.
              </p>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: "none" }}
                  onChange={handlePhotoUpload}
                />
                <button
                  type="button"
                  className="profile-btn-small"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload New Photo
                </button>
                {form.profilePhoto && (
                  <button
                    type="button"
                    className="profile-btn-small-danger"
                    onClick={handleRemovePhoto}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="profile-grid">
            {/* Full Name */}
            <div className="profile-field">
              <label htmlFor="name" className="profile-label">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                className={`profile-input ${fieldErrors.name ? "profile-input-error" : ""}`}
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
              {fieldErrors.name && (
                <span className="profile-field-error">⚠️ {fieldErrors.name}</span>
              )}
              <small className="profile-help-text">Displayed on recommendations, reports, and assessments.</small>
            </div>

            {/* Date of Birth (Typable DD/MM/YYYY with calendar picker trigger) */}
            <div className="profile-field">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label htmlFor="dateOfBirth" className="profile-label">
                  Date of Birth
                </label>
                <span className="profile-format-tag">DD/MM/YYYY</span>
              </div>
              <div className="profile-dob-wrapper">
                <input
                  id="dateOfBirth"
                  type="text"
                  name="dobInput"
                  className={`profile-input ${dobError ? "profile-input-error" : ""}`}
                  placeholder="DD/MM/YYYY (e.g. 15/08/2003)"
                  value={dobInput}
                  onChange={handleDobChange}
                  maxLength={10}
                />
                <button
                  type="button"
                  className="profile-calendar-btn"
                  title="Choose from calendar"
                  onClick={() => {
                    if (datePickerRef.current) {
                      if (typeof datePickerRef.current.showPicker === "function") {
                        datePickerRef.current.showPicker();
                      } else {
                        datePickerRef.current.focus();
                        datePickerRef.current.click();
                      }
                    }
                  }}
                >
                  📅
                </button>
                <input
                  type="date"
                  ref={datePickerRef}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="profile-hidden-date-picker"
                  value={form.dateOfBirth || ""}
                  max={new Date().toISOString().split("T")[0]}
                  min="1900-01-01"
                  onChange={handleCalendarPickerChange}
                />
              </div>
              {dobError ? (
                <div className="profile-field-error">⚠️ {dobError}</div>
              ) : (
                <small className="profile-help-text">Directly type DD/MM/YYYY or click 📅 to select.</small>
              )}
            </div>

            {/* Age (Auto-calculated) */}
            <div className="profile-field">
              <label className="profile-label">
                Age <span style={{ fontSize: "11px", fontWeight: "normal", color: "#00875a", marginLeft: "4px" }}>● Auto-calculated</span>
              </label>
              <input
                type="text"
                className="profile-input profile-input-disabled"
                value={calculatedAge}
                disabled
                readOnly
                style={{ background: "#f8fafc", color: "#334155", fontWeight: "600" }}
              />
              <small className="profile-help-text">Dynamically derived from your date of birth.</small>
            </div>

            {/* Gender */}
            <div className="profile-field">
              <label htmlFor="gender" className="profile-label">
                Gender <span className="required-star">*</span>
              </label>
              <select
                id="gender"
                name="gender"
                className="profile-select"
                value={form.gender}
                onChange={handleChange}
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <small className="profile-help-text">Used for personalized dashboard demographic insights.</small>
            </div>

            {/* Current City / Location */}
            <div className="profile-field">
              <label htmlFor="city" className="profile-label">
                Current City / Location
              </label>
              <input
                id="city"
                type="text"
                name="city"
                className="profile-input"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Pune, Bangalore, Mumbai"
              />
              <small className="profile-help-text">Helps recommend local events, job openings, and career fairs.</small>
            </div>

            {/* Contact Information & Security Row */}
            <div className="profile-field full-width" style={{ marginTop: "14px", paddingTop: "18px", borderTop: "1px dashed #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <span style={{ fontSize: "14.5px", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "6px" }}>
                    📞 Contact Information
                  </span>
                  <span style={{ fontSize: "12px", color: "#64748b" }}>
                    Secure contact credentials synchronized across your account
                  </span>
                </div>
                {onNavigateSection && (
                  <button
                    type="button"
                    onClick={() => onNavigateSection("settings", "account-security")}
                    style={{
                      background: "#f1f5f9",
                      color: "#334155",
                      border: "1px solid #cbd5e1",
                      borderRadius: "6px",
                      padding: "4px 10px",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      lineHeight: "1.2",
                      transition: "all 0.15s ease",
                    }}
                    title="Manage Email & Phone in Account Settings"
                  >
                    <span>🔒</span>
                    <span>Manage</span>
                  </button>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
                {/* Registered Email */}
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Registered Email</span>
                    {form.email && <span className="verified-tag">✓ Verified</span>}
                  </div>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: "#1e293b", wordBreak: "break-all" }}>
                    {form.email || "No email registered"}
                  </div>
                </div>

                {/* Registered Phone */}
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>Phone Number</span>
                    {form.phone ? (
                      <span className="verified-tag">✓ Verified</span>
                    ) : (
                      <span style={{ fontSize: "11px", color: "#94a3b8", background: "#f1f5f9", padding: "2px 8px", borderRadius: "6px" }}>Not Added</span>
                    )}
                  </div>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: form.phone ? "#1e293b" : "#94a3b8" }}>
                    {form.phone || "No phone number added"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            SECTION 2: ACADEMIC INFORMATION
        ========================================== */}
        <section className="dashboard-card ref-card profile-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">🎓</div>
            <div>
              <h3 className="ref-card-title">2. Academic Information</h3>
              <p className="ref-card-subtitle">Your degree, institution, timeline, and educational track record</p>
            </div>
          </div>

          <div className="profile-grid">
            {/* Degree */}
            <div className="profile-field">
              <label htmlFor="degree" className="profile-label">
                Current Degree / Program <span className="required-star">*</span>
              </label>
              <select
                id="degree"
                name="degree"
                className={`profile-select ${fieldErrors.degree ? "profile-input-error" : ""}`}
                value={form.degree}
                onChange={handleChange}
              >
                {DEGREE_OPTIONS.map((deg) => (
                  <option key={deg} value={deg}>
                    {deg}
                  </option>
                ))}
              </select>
              {fieldErrors.degree && (
                <span className="profile-field-error">⚠️ {fieldErrors.degree}</span>
              )}
            </div>

            {/* Branch */}
            <div className="profile-field">
              <label htmlFor="branch" className="profile-label">
                Branch / Major <span className="required-star">*</span>
              </label>
              <input
                id="branch"
                type="text"
                name="branch"
                className={`profile-input ${fieldErrors.branch ? "profile-input-error" : ""}`}
                value={form.branch}
                onChange={handleChange}
                placeholder="e.g. Computer Science, Mechanical"
                required
              />
              {fieldErrors.branch && (
                <span className="profile-field-error">⚠️ {fieldErrors.branch}</span>
              )}
            </div>

            {/* Specialization */}
            <div className="profile-field">
              <label htmlFor="specialization" className="profile-label">
                Specialization / Minor
              </label>
              <input
                id="specialization"
                type="text"
                name="specialization"
                className="profile-input"
                value={form.specialization}
                onChange={handleChange}
                placeholder="e.g. AI & Data Science, Cloud Computing"
              />
            </div>

            {/* College */}
            <div className="profile-field">
              <label htmlFor="college" className="profile-label">
                College / Institute Name <span className="required-star">*</span>
              </label>
              <input
                id="college"
                type="text"
                name="college"
                className={`profile-input ${fieldErrors.college ? "profile-input-error" : ""}`}
                value={form.college}
                onChange={handleChange}
                placeholder="e.g. Pune Institute of Computer Technology"
                required
              />
              {fieldErrors.college && (
                <span className="profile-field-error">⚠️ {fieldErrors.college}</span>
              )}
            </div>

            {/* University */}
            <div className="profile-field">
              <label htmlFor="university" className="profile-label">
                University / Board
              </label>
              <input
                id="university"
                type="text"
                name="university"
                className="profile-input"
                value={form.university}
                onChange={handleChange}
                placeholder="e.g. Savitribai Phule Pune University"
              />
            </div>

            {/* Current Academic Year */}
            <div className="profile-field">
              <label htmlFor="currentYear" className="profile-label">
                Current Year of Study
              </label>
              <select
                id="currentYear"
                name="currentYear"
                className="profile-select"
                value={form.currentYear}
                onChange={handleChange}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Expected Graduation Year */}
            <div className="profile-field">
              <label htmlFor="graduationYear" className="profile-label">
                Expected Graduation Year
              </label>
              <input
                id="graduationYear"
                type="number"
                name="graduationYear"
                className="profile-input"
                value={form.graduationYear}
                onChange={handleChange}
                placeholder="e.g. 2026"
                min="2000"
                max="2035"
              />
            </div>

            {/* CGPA */}
            <div className="profile-field">
              <label htmlFor="cgpa" className="profile-label">
                CGPA (out of 10)
              </label>
              <input
                id="cgpa"
                type="text"
                name="cgpa"
                className="profile-input"
                value={form.cgpa}
                onChange={handleChange}
                placeholder="e.g. 8.75"
              />
            </div>

            {/* Percentage */}
            <div className="profile-field">
              <label htmlFor="percentage" className="profile-label">
                Percentage Equivalent (%)
              </label>
              <input
                id="percentage"
                type="text"
                name="percentage"
                className="profile-input"
                value={form.percentage}
                onChange={handleChange}
                placeholder="e.g. 82.5"
              />
            </div>
          </div>
        </section>

        {/* ==========================================
            SECTION 3: PROFESSIONAL INFORMATION
        ========================================== */}
        <section className="dashboard-card ref-card profile-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">💼</div>
            <div>
              <h3 className="ref-card-title">3. Professional & Career Information</h3>
              <p className="ref-card-subtitle">Your career objectives, work experience, certifications, and skills</p>
            </div>
          </div>

          <div className="profile-grid">
            {/* Career Goal */}
            <div className="profile-field">
              <label htmlFor="careerGoal" className="profile-label">
                Primary Career Goal
              </label>
              <input
                id="careerGoal"
                type="text"
                name="careerGoal"
                className={`profile-input ${fieldErrors.targetRole && !form.careerGoal ? "profile-input-error" : ""}`}
                value={form.careerGoal}
                onChange={handleChange}
                placeholder="e.g. Become a Senior Full-Stack Engineer"
              />
            </div>

            {/* Target Role */}
            <div className="profile-field">
              <label htmlFor="targetRole" className="profile-label">
                Target Job Role <span className="required-star">*</span>
              </label>
              <input
                id="targetRole"
                type="text"
                name="targetRole"
                className={`profile-input ${fieldErrors.targetRole ? "profile-input-error" : ""}`}
                value={form.targetRole}
                onChange={handleChange}
                placeholder="e.g. Cloud Solutions Architect"
                required
              />
              {fieldErrors.targetRole && (
                <span className="profile-field-error">⚠️ {fieldErrors.targetRole}</span>
              )}
            </div>

            {/* Experience Level */}
            <div className="profile-field">
              <label htmlFor="experienceLevel" className="profile-label">
                Current Experience Level
              </label>
              <select
                id="experienceLevel"
                name="experienceLevel"
                className="profile-select"
                value={form.experienceLevel}
                onChange={handleChange}
              >
                {EXPERIENCE_LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* Work Type Preference */}
            <div className="profile-field">
              <label htmlFor="workType" className="profile-label">
                Preferred Work Arrangement
              </label>
              <select
                id="workType"
                name="workType"
                className="profile-select"
                value={form.workType}
                onChange={handleChange}
              >
                <option value="Full-time">Full-time</option>
                <option value="Internship">Internship</option>
                <option value="Part-time">Part-time</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          {/* Professional Summary */}
          <div className="profile-field" style={{ marginTop: "16px" }}>
            <label htmlFor="professionalSummary" className="profile-label">
              Professional Summary / Bio
            </label>
            <textarea
              id="professionalSummary"
              name="professionalSummary"
              className="profile-textarea"
              rows={3}
              value={form.professionalSummary}
              onChange={handleChange}
              placeholder="Briefly describe your passion, core strengths, and career aspirations..."
            />
          </div>

          {/* Internship Experience */}
          <div className="profile-field" style={{ marginTop: "16px" }}>
            <label htmlFor="internshipExperience" className="profile-label">
              Internship / Work Experience Details
            </label>
            <textarea
              id="internshipExperience"
              name="internshipExperience"
              className="profile-textarea"
              rows={3}
              value={form.internshipExperience}
              onChange={handleChange}
              placeholder="Company name, role, responsibilities, and achievements..."
            />
          </div>

          {/* ============================================================
              CERTIFICATIONS & LICENSURES SUB-SECTION (WITH MANDATORY FIELDS)
          ============================================================ */}
          <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid #fce7f3" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>📜</span> Verified Certifications & Licensures
                </h4>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#64748b" }}>
                  Add verified badges, licenses, and official course completions.
                </p>
              </div>

              {!showCertForm && (
                <button
                  type="button"
                  className="profile-btn-small"
                  onClick={() => {
                    resetCertForm();
                    setShowCertForm(true);
                  }}
                >
                  + Add Certification
                </button>
              )}
            </div>

            {/* Certifications Feedback Messages */}
            {certActionMsg && (
              <div className="profile-alert profile-alert-success" style={{ marginBottom: "16px" }}>
                <span>✅</span>
                <span>{certActionMsg}</span>
              </div>
            )}
            {certActionErr && (
              <div className="profile-alert profile-alert-error" style={{ marginBottom: "16px" }}>
                <span>❌</span>
                <span>{certActionErr}</span>
              </div>
            )}

            {/* Certification Add/Edit Form Box */}
            {showCertForm && (
              <div className="cert-proj-form-card">
                <div className="cert-proj-form-header">
                  <h5>{editingCertId ? "Edit Certification" : "Add New Certification"}</h5>
                  <button type="button" className="profile-close-btn" onClick={resetCertForm}>
                    ✕
                  </button>
                </div>

                <div className="cert-proj-form-grid">
                  <div>
                    <label className="profile-label">Certification Name <span className="required-star">*</span></label>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder="e.g. AWS Certified Solutions Architect"
                      value={certForm.certificationName}
                      onChange={(e) => setCertForm((prev) => ({ ...prev, certificationName: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label className="profile-label">Issuing Organization <span className="required-star">*</span></label>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder="e.g. Amazon Web Services, Coursera, Google"
                      value={certForm.issuingOrganization}
                      onChange={(e) => setCertForm((prev) => ({ ...prev, issuingOrganization: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label className="profile-label">Issue Date</label>
                    <input
                      type="date"
                      className="profile-input"
                      value={certForm.issueDate}
                      onChange={(e) => setCertForm((prev) => ({ ...prev, issueDate: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="profile-label">Credential ID / License No. <span className="required-star">*</span></label>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder="e.g. AWS-PSA-982341"
                      value={certForm.credentialId}
                      onChange={(e) => setCertForm((prev) => ({ ...prev, credentialId: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="cert-proj-form-full">
                    <label className="profile-label">Credential Verification URL <span className="required-star">*</span></label>
                    <input
                      type="url"
                      className="profile-input"
                      placeholder="https://www.credly.com/badges/..."
                      value={certForm.credentialLink}
                      onChange={(e) => setCertForm((prev) => ({ ...prev, credentialLink: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Document Upload Zone */}
                  <div className="cert-proj-form-full">
                    <label className="profile-label">
                      Certificate Document (PDF, JPG, PNG — Max 5MB)
                    </label>
                    
                    <input
                      type="file"
                      ref={certFileInputRef}
                      style={{ display: "none" }}
                      accept=".pdf,image/png,image/jpeg,image/jpg"
                      onChange={(e) => handleCertFileSelect(e.target.files?.[0])}
                    />

                    <div
                      className="cert-proj-dropzone"
                      onClick={() => certFileInputRef.current?.click()}
                    >
                      <span className="cert-proj-drop-icon">📎</span>
                      {certFile ? (
                        <div className="cert-proj-file-selected">
                          <span className="cert-proj-filename">📄 {certFile.name}</span>
                          <span className="cert-proj-filesize">
                            ({(certFile.size / (1024 * 1024)).toFixed(2)} MB)
                          </span>
                          <button
                            type="button"
                            className="cert-proj-file-remove"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCertFile(null);
                              if (certFileInputRef.current) certFileInputRef.current.value = "";
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="cert-proj-drop-text">
                          <span style={{ fontWeight: "600", color: "#db2777" }}>Click to select certificate file</span> or drag and drop here
                          <span style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginTop: "2px" }}>
                            Supported: PDF, JPG, PNG (Max 5MB)
                          </span>
                        </div>
                      )}
                    </div>
                    {certFileError && <div className="cert-proj-file-err">⚠️ {certFileError}</div>}
                  </div>
                </div>

                <div className="cert-proj-form-actions">
                  <button
                    type="button"
                    className="profile-btn-small"
                    onClick={handleSaveCertification}
                    disabled={certLoading}
                  >
                    {certLoading ? "Saving..." : editingCertId ? "Update Certification" : "Add Certification"}
                  </button>
                  <button
                    type="button"
                    className="profile-btn-small-secondary"
                    onClick={resetCertForm}
                    disabled={certLoading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Certifications List View */}
            {certificationsList.length > 0 ? (
              <div className="cert-proj-grid">
                {certificationsList.map((cert) => (
                  <div key={cert.id} className="cert-card">
                    <div className="cert-card-icon">📜</div>
                    <div className="cert-card-content">
                      <div className="cert-card-title-row">
                        <h6 className="cert-card-title">{cert.certificationName}</h6>
                        <div className="cert-card-actions">
                          <button
                            type="button"
                            className="cert-card-btn"
                            title="Edit"
                            onClick={() => handleEditCertification(cert)}
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="cert-card-btn-danger"
                            title="Delete"
                            onClick={() => handleDeleteCertification(cert.id)}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>

                      <div className="cert-card-org">
                        <span>🏢 {cert.issuingOrganization}</span>
                        {cert.issueDate && <span>📅 {cert.issueDate}</span>}
                      </div>

                      <div className="cert-card-meta">
                        {cert.credentialId && <span>🆔 ID: {cert.credentialId}</span>}
                      </div>

                      {/* File attachment preview & verification link buttons */}
                      <div className="cert-card-links">
                        {cert.fileUrl && (
                          <button
                            type="button"
                            className="cert-pill-link"
                            onClick={() =>
                              handleOpenDocPreview(
                                cert.certificationName,
                                cert.fileUrl,
                                cert.fileType,
                                cert.fileName,
                                cert.downloadUrl
                              )
                            }
                          >
                            <span>👁️</span> Preview Document
                          </button>
                        )}

                        {cert.credentialLink && (
                          <a
                            href={cert.credentialLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cert-pill-link cert-pill-external"
                          >
                            <span>🔗</span> Verify Online ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              !showCertForm && (
                <div className="cert-proj-empty">
                  <span>📜</span>
                  <p>No verified certifications added yet. Click "+ Add Certification" to add your credentials.</p>
                </div>
              )
            )}
          </div>

          {/* ============================================================
              PROJECTS SUB-SECTION
          ============================================================ */}
          <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid #fce7f3" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                  <span>🚀</span> Academic & Personal Projects
                </h4>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#64748b" }}>
                  Showcase GitHub repositories, live links, and project architecture reports.
                </p>
              </div>

              {!showProjForm && (
                <button
                  type="button"
                  className="profile-btn-small"
                  onClick={() => {
                    resetProjForm();
                    setShowProjForm(true);
                  }}
                >
                  + Add Project
                </button>
              )}
            </div>

            {/* Project Feedback Messages */}
            {projActionMsg && (
              <div className="profile-alert profile-alert-success" style={{ marginBottom: "16px" }}>
                <span>✅</span>
                <span>{projActionMsg}</span>
              </div>
            )}
            {projActionErr && (
              <div className="profile-alert profile-alert-error" style={{ marginBottom: "16px" }}>
                <span>❌</span>
                <span>{projActionErr}</span>
              </div>
            )}

            {/* Project Add/Edit Form Box */}
            {showProjForm && (
              <div className="cert-proj-form-card">
                <div className="cert-proj-form-header">
                  <h5>{editingProjId ? "Edit Project" : "Add New Project"}</h5>
                  <button type="button" className="profile-close-btn" onClick={resetProjForm}>
                    ✕
                  </button>
                </div>

                <div className="cert-proj-form-grid">
                  <div className="cert-proj-form-full">
                    <label className="profile-label">Project Title <span className="required-star">*</span></label>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder="e.g. AI Career Guidance & Assessment Platform"
                      value={projForm.projectName}
                      onChange={(e) => setProjForm((prev) => ({ ...prev, projectName: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="cert-proj-form-full">
                    <label className="profile-label">Technologies Used</label>
                    <input
                      type="text"
                      className="profile-input"
                      placeholder="e.g. React, Spring Boot, PostgreSQL, Docker"
                      value={projForm.technologies}
                      onChange={(e) => setProjForm((prev) => ({ ...prev, technologies: e.target.value }))}
                    />
                  </div>

                  <div className="cert-proj-form-full">
                    <label className="profile-label">Project / Repository Link (URL)</label>
                    <input
                      type="url"
                      className="profile-input"
                      placeholder="https://github.com/username/project"
                      value={projForm.projectLink}
                      onChange={(e) => setProjForm((prev) => ({ ...prev, projectLink: e.target.value }))}
                    />
                  </div>

                  <div className="cert-proj-form-full">
                    <label className="profile-label">Project Description <span className="required-star">*</span></label>
                    <textarea
                      className="profile-textarea"
                      rows={3}
                      placeholder="Outline key features, your technical role, and problems solved..."
                      value={projForm.description}
                      onChange={(e) => setProjForm((prev) => ({ ...prev, description: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Project Document / Screenshot Upload Zone */}
                  <div className="cert-proj-form-full">
                    <label className="profile-label">
                      Project Report / Screenshot / Architecture Diagram (PDF, JPG, PNG — Max 5MB)
                    </label>
                    
                    <input
                      type="file"
                      ref={projFileInputRef}
                      style={{ display: "none" }}
                      accept=".pdf,image/png,image/jpeg,image/jpg"
                      onChange={(e) => handleProjFileSelect(e.target.files?.[0])}
                    />

                    <div
                      className="cert-proj-dropzone"
                      onClick={() => projFileInputRef.current?.click()}
                    >
                      <span className="cert-proj-drop-icon">📎</span>
                      {projFile ? (
                        <div className="cert-proj-file-selected">
                          <span className="cert-proj-filename">📄 {projFile.name}</span>
                          <span className="cert-proj-filesize">
                            ({(projFile.size / (1024 * 1024)).toFixed(2)} MB)
                          </span>
                          <button
                            type="button"
                            className="cert-proj-file-remove"
                            onClick={(e) => {
                              e.stopPropagation();
                              setProjFile(null);
                              if (projFileInputRef.current) projFileInputRef.current.value = "";
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="cert-proj-drop-text">
                          <span style={{ fontWeight: "600", color: "#db2777" }}>Click to select project document</span> or drag and drop here
                          <span style={{ display: "block", fontSize: "11px", color: "#94a3b8", marginTop: "2px" }}>
                            Supported: PDF, JPG, PNG (Max 5MB)
                          </span>
                        </div>
                      )}
                    </div>
                    {projFileError && <div className="cert-proj-file-err">⚠️ {projFileError}</div>}
                  </div>
                </div>

                <div className="cert-proj-form-actions">
                  <button
                    type="button"
                    className="profile-btn-small"
                    onClick={handleSaveProject}
                    disabled={projLoading}
                  >
                    {projLoading ? "Saving..." : editingProjId ? "Update Project" : "Add Project"}
                  </button>
                  <button
                    type="button"
                    className="profile-btn-small-secondary"
                    onClick={resetProjForm}
                    disabled={projLoading}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Projects List View */}
            {projectsList.length > 0 ? (
              <div className="cert-proj-grid">
                {projectsList.map((proj) => (
                  <div key={proj.id} className="cert-card">
                    <div className="cert-card-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>🚀</div>
                    <div className="cert-card-content">
                      <div className="cert-card-title-row">
                        <h6 className="cert-card-title">{proj.projectName}</h6>
                        <div className="cert-card-actions">
                          <button
                            type="button"
                            className="cert-card-btn"
                            title="Edit"
                            onClick={() => handleEditProject(proj)}
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="cert-card-btn-danger"
                            title="Delete"
                            onClick={() => handleDeleteProject(proj.id)}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>

                      {proj.technologies && (
                        <div className="proj-card-tech">
                          🛠️ {proj.technologies}
                        </div>
                      )}

                      <p className="proj-card-desc">{proj.description}</p>

                      {/* File attachment preview & repository link buttons */}
                      <div className="cert-card-links">
                        {proj.fileUrl && (
                          <button
                            type="button"
                            className="cert-pill-link"
                            onClick={() =>
                              handleOpenDocPreview(
                                proj.projectName,
                                proj.fileUrl,
                                proj.fileType,
                                proj.fileName,
                                proj.downloadUrl
                              )
                            }
                          >
                            <span>👁️</span> Preview Attachment
                          </button>
                        )}

                        {proj.projectLink && (
                          <a
                            href={proj.projectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cert-pill-link cert-pill-external"
                          >
                            <span>🔗</span> View Project ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              !showProjForm && (
                <div className="cert-proj-empty">
                  <span>🚀</span>
                  <p>No projects documented yet. Click "+ Add Project" to showcase your portfolio.</p>
                </div>
              )
            )}
          </div>

          {/* ============================================================
              TECHNICAL SKILLS SUB-SECTION (CUSTOM SKILL REMOVED)
          ============================================================ */}
          <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid #fce7f3" }}>
            <h4 style={{ margin: "0 0 12px", fontSize: "16px", fontWeight: "600", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>⚡</span> Technical Skills & Proficiencies
            </h4>

            {/* Add Skill Toolbar: Standard list dropdown + level only */}
            <div className="profile-skill-add-box">
              <div className="profile-skill-add-fields">
                <div style={{ flex: 2 }}>
                  <label className="profile-sublabel">Select Standard Technical Skill</label>
                  <select
                    className="profile-select"
                    value={selectedTechDropdown}
                    onChange={(e) => setSelectedTechDropdown(e.target.value)}
                  >
                    <option value="">-- Choose standard skill --</option>
                    {availableSkills
                      .filter((s) => s.category !== "PROFESSIONAL")
                      .map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label className="profile-sublabel">Proficiency Level</label>
                  <select
                    className="profile-select"
                    value={newTechSkillLevel}
                    onChange={(e) => setNewTechSkillLevel(e.target.value)}
                  >
                    {PROFICIENCY_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="profile-add-skill-btn"
                  onClick={handleAddTechSkill}
                >
                  + Add Skill
                </button>
              </div>
            </div>

            {/* Technical Skills List */}
            {techSkills.length > 0 ? (
              <div className="profile-skills-grid">
                {techSkills.map((s) => {
                  const colors = getProficiencyColor(s.level);
                  return (
                    <div
                      key={s.name}
                      className="profile-skill-card"
                      style={{ borderLeftColor: colors.color }}
                    >
                      <div className="profile-skill-card-info">
                        <span className="profile-skill-card-name">{s.name}</span>
                        <select
                          className="profile-skill-level-select"
                          value={s.level}
                          onChange={(e) => handleUpdateSkillLevel(s.name, e.target.value)}
                          style={{
                            backgroundColor: colors.bg,
                            color: colors.color,
                            borderColor: colors.border,
                          }}
                        >
                          {PROFICIENCY_OPTIONS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        className="profile-skill-remove-btn"
                        onClick={() => handleRemoveSkill(s.name)}
                        title="Remove skill"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="profile-skills-empty">No technical skills added yet. Select from the dropdown above.</p>
            )}
          </div>

          {/* ============================================================
              PROFESSIONAL & SOFT SKILLS SUB-SECTION
          ============================================================ */}
          <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid #fce7f3" }}>
            <h4 style={{ margin: "0 0 12px", fontSize: "16px", fontWeight: "600", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🤝</span> Professional & Soft Skills
            </h4>

            {/* Add Soft Skill Toolbar */}
            <div className="profile-skill-add-box">
              <div className="profile-skill-add-fields">
                <div>
                  <label className="profile-sublabel">Select From Common Soft Skills</label>
                  <select
                    className="profile-select"
                    value={selectedSoftDropdown}
                    onChange={(e) => {
                      setSelectedSoftDropdown(e.target.value);
                      if (e.target.value) setNewSoftSkillName("");
                    }}
                  >
                    <option value="">-- Choose standard skill --</option>
                    {POPULAR_SOFT_SKILLS.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="profile-sublabel">Or Type Custom Skill</label>
                  <input
                    type="text"
                    className="profile-input"
                    placeholder="e.g. Stakeholder Management"
                    value={newSoftSkillName}
                    onChange={(e) => {
                      setNewSoftSkillName(e.target.value);
                      if (e.target.value) setSelectedSoftDropdown("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSoftSkill();
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="profile-sublabel">Proficiency Level</label>
                  <select
                    className="profile-select"
                    value={newSoftSkillLevel}
                    onChange={(e) => setNewSoftSkillLevel(e.target.value)}
                  >
                    {PROFICIENCY_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="profile-add-skill-btn"
                  onClick={handleAddSoftSkill}
                >
                  + Add Skill
                </button>
              </div>
            </div>

            {/* Soft Skills List */}
            {softSkills.length > 0 ? (
              <div className="profile-skills-grid">
                {softSkills.map((s) => {
                  const colors = getProficiencyColor(s.level);
                  return (
                    <div
                      key={s.name}
                      className="profile-skill-card"
                      style={{ borderLeftColor: colors.color }}
                    >
                      <div className="profile-skill-card-info">
                        <span className="profile-skill-card-name">{s.name}</span>
                        <select
                          className="profile-skill-level-select"
                          value={s.level}
                          onChange={(e) => handleUpdateSkillLevel(s.name, e.target.value)}
                          style={{
                            backgroundColor: colors.bg,
                            color: colors.color,
                            borderColor: colors.border,
                          }}
                        >
                          {PROFICIENCY_OPTIONS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        className="profile-skill-remove-btn"
                        onClick={() => handleRemoveSkill(s.name)}
                        title="Remove skill"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="profile-skills-empty">No professional skills added yet.</p>
            )}

            {/* Popular Soft Skills Quick-Add Pills */}
            <div style={{ marginTop: "16px" }}>
              <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px", fontWeight: "600" }}>
                Quick Add Popular Soft Skills:
              </div>
              <div className="profile-pills-container">
                {POPULAR_SOFT_SKILLS.map((skill) => {
                  const added = softSkills.some((s) => s.name.toLowerCase() === skill.toLowerCase());
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`profile-pill ${added ? "active" : ""}`}
                      onClick={() => (added ? handleRemoveSkill(skill) : handleQuickAddSoftSkill(skill))}
                    >
                      <span>{added ? "✓" : "+"}</span>
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================
            FORM ACTIONS (SAVE / DISCARD)
            Separated with clean 14px gap in .profile-form-actions
        ========================================== */}
        <div className="profile-form-actions">
          <button
            type="submit"
            className="profile-save-btn"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="profile-btn-spinner"></span>
                Saving Profile...
              </>
            ) : (
              "💾 Save Profile"
            )}
          </button>

          <button
            type="button"
            className="profile-discard-btn"
            onClick={handleDiscardChanges}
            disabled={saving}
          >
            Discard Changes
          </button>
        </div>
      </form>

      {/* ============================================================
          DOCUMENT PREVIEW MODAL (PDF & IMAGE INLINE VIEWER)
      ============================================================ */}
      {docPreviewModal.isOpen && (
        <div className="doc-modal-overlay" onClick={handleCloseDocPreview}>
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <div className="doc-modal-title-box">
                <span className="doc-modal-icon">
                  {docPreviewModal.fileType?.includes("pdf") ? "📕" : "🖼️"}
                </span>
                <div>
                  <h4 className="doc-modal-title">{docPreviewModal.title}</h4>
                  <span className="doc-modal-subtitle">
                    {docPreviewModal.fileName}
                  </span>
                </div>
              </div>
              <div className="doc-modal-header-actions">
                <a
                  href={`${getApiBaseUrl()}${docPreviewModal.fileUrl}?token=${encodeURIComponent(token)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="doc-modal-open-tab"
                  title="Open in new window"
                >
                  ↗ Open in new tab
                </a>
                <button
                  type="button"
                  className="security-modal-close"
                  onClick={handleCloseDocPreview}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="doc-modal-body">
              {docPreviewModal.fileType?.includes("pdf") || docPreviewModal.fileName?.endsWith(".pdf") ? (
                <iframe
                  src={`${getApiBaseUrl()}${docPreviewModal.fileUrl}?token=${encodeURIComponent(token)}`}
                  title={docPreviewModal.title}
                  className="doc-modal-iframe"
                />
              ) : (
                <div className="doc-modal-image-wrapper">
                  <img
                    src={`${getApiBaseUrl()}${docPreviewModal.fileUrl}?token=${encodeURIComponent(token)}`}
                    alt={docPreviewModal.title}
                    className="doc-modal-image"
                  />
                </div>
              )}
            </div>

            <div className="doc-modal-footer">
              <button
                type="button"
                className="profile-btn-small-secondary"
                onClick={handleCloseDocPreview}
              >
                Close Preview
              </button>
              <button
                type="button"
                className="profile-btn-small"
                onClick={() => handleDownloadFile(docPreviewModal.downloadUrl, docPreviewModal.fileName)}
              >
                📥 Download Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
