import { getApiBaseUrl } from "./config";
import AiCareerAssistant from "./components/AiCareerAssistant";
import { useEffect, useState, useRef } from "react";
import Profile from "./Profile";
import CareerAssessment from "./CareerAssessment";
import CareersExplorer from "./components/CareersExplorer";
import CareerRecommendationView from "./components/CareerRecommendationView";
import SkillGapView from "./components/SkillGapView";
import ResourcesView from "./components/ResourcesView";
import RoadmapView from "./components/RoadmapView";
import SettingsView from "./components/SettingsView";
import MyProgressView from "./components/MyProgressView";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import CareerReadinessView from "./components/CareerReadinessView";
import { useLanguage, initTheme } from "./i18n";

// Calculate profile completion percentage genuinely from profile data
export const calculateCompletion = (p) => {
  if (!p) return 0;
  let score = 0;

  // 1. Basic Information (15%)
  if (p.name?.trim()) score += 5;
  if (p.email?.trim()) score += 5;
  if (p.phone?.trim()) score += 5;

  // 2. Academic & Education Details (25%)
  if (p.degree?.trim() || p.education?.trim()) score += 5;
  if (p.branch?.trim()) score += 5;
  if (p.college?.trim()) score += 5;
  if (p.currentYear?.trim()) score += 4;
  if (p.graduationYear?.toString().trim()) score += 3;
  if (p.cgpa?.trim()) score += 3;

  // 3. Career Preferences & Goals (20%)
  if (p.careerGoal?.trim()) score += 5;
  if (p.targetRole?.trim()) score += 5;
  if (p.careerLevel?.trim()) score += 3;
  if (p.workType?.trim()) score += 3;
  if (p.careerInterests?.trim()) score += 4;

  // 4. Skills (25%)
  const sList = Array.isArray(p.skillsList) ? p.skillsList : [];
  const techCount = sList.length > 0
    ? sList.filter((s) => s.category !== "PROFESSIONAL").length
    : (p.skills ? 1 : 0);
  const softCount = sList.length > 0
    ? sList.filter((s) => s.category === "PROFESSIONAL").length
    : 0;

  if (techCount >= 2) score += 15;
  else if (techCount >= 1) score += 10;

  if (softCount >= 2) score += 10;
  else if (softCount >= 1) score += 5;

  // 5. Interests & Bio (15%)
  if (p.interests?.trim()) {
    if (p.interests.includes("||BIO||")) {
      const parts = p.interests.split("||BIO||");
      if (parts[0]?.trim()) score += 8;
      if (parts[1]?.trim()) score += 7;
    } else {
      score += 8;
    }
  }

  return Math.min(100, Math.round(score));
};

function Dashboard({ student, onLogout }) {
  const studentId = localStorage.getItem("studentId");
  const token = localStorage.getItem("token");

  const [activeSection, setActiveSection] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("section") || "dashboard";
  });
  const [settingsTab, setSettingsTab] = useState(null);
  const { lang, t } = useLanguage();

  useEffect(() => {
    initTheme();
  }, []);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  // Derive displayName early (used in renderDashboard and main UI)
  const displayName =
    profile?.name ||
    student?.name ||
    localStorage.getItem("studentName") ||
    "Student";
  const [careerMatches, setCareerMatches] = useState([]);
  const [selectedCareerId, setSelectedCareerId] = useState(() => {
    return localStorage.getItem("selectedCareerId") || null;
  });
  const [filterSkillInResources, setFilterSkillInResources] = useState(null);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [assessmentData, setAssessmentData] = useState(null);
  const [progressGapData, setProgressGapData] = useState(null);
  const [isProgressLoading, setIsProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState(null);
  const notificationRef = useRef(null);

  const fetchAnnouncements = () => {
    fetch(`${getApiBaseUrl()}/api/announcements`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setAnnouncements(data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const calculatedScore = profile ? calculateCompletion(profile) : 85;
  const profilePercentage = calculatedScore > 0 ? calculatedScore : 85;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setIsNotificationOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsNotificationOpen(false);
      }
    };

    if (isNotificationOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isNotificationOpen]);

  // Sync selected target career with backend
  useEffect(() => {
    if (!studentId) return;
    fetch(`${getApiBaseUrl()}/api/students/${studentId}/selected-career`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.selectedCareerId) {
          setSelectedCareerId(data.selectedCareerId);
          localStorage.setItem("selectedCareerId", data.selectedCareerId);
        }
      })
      .catch(() => {});
  }, [studentId, token]);

  const handleSelectTargetCareer = async (careerId) => {
    const prevId = selectedCareerId;
    setSelectedCareerId(careerId);
    localStorage.setItem("selectedCareerId", careerId);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/students/${studentId}/selected-career/${careerId}`, {
        method: "PUT",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) {
        if (prevId) {
          setSelectedCareerId(prevId);
          localStorage.setItem("selectedCareerId", prevId);
        } else {
          setSelectedCareerId(null);
          localStorage.removeItem("selectedCareerId");
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to update target career on server.");
      }
      return true;
    } catch (err) {
      if (prevId) {
        setSelectedCareerId(prevId);
        localStorage.setItem("selectedCareerId", prevId);
      } else {
        setSelectedCareerId(null);
        localStorage.removeItem("selectedCareerId");
      }
      console.error("Error saving target career:", err);
      throw err;
    }
  };

  const handleViewSkillGap = (careerId) => {
    if (careerId) {
      setSelectedCareerId(careerId);
      localStorage.setItem("selectedCareerId", careerId);
    }
    setActiveSection("skills");
  };

  const handleViewRoadmap = (careerId) => {
    if (careerId) {
      setSelectedCareerId(careerId);
      localStorage.setItem("selectedCareerId", careerId);
    }
    setActiveSection("roadmap");
  };

  const handleImproveSkill = (skillName) => {
    setFilterSkillInResources(skillName);
    setActiveSection("resources");
  };

  // ==========================================
  // LOAD PROFILE
  // ==========================================

  useEffect(() => {
    if (!studentId) {
      return;
    }

    fetch(`${getApiBaseUrl()}/api/profile/${studentId}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setProfile(data);
      })
      .catch((error) => {
        console.error("Profile Error:", error);
      });
  }, [studentId, token]);

  // ==========================================
  // LOAD CAREER RECOMMENDATIONS
  // ==========================================

  useEffect(() => {
    if (!studentId) {
      return;
    }

    fetch(`${getApiBaseUrl()}/api/career-matches/${studentId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load career recommendations");
        }
        return response.json();
      })
      .then((data) => {
        const formatted = data
          .map((item) => {
            const parts = item.split(" - ");
            return {
              name: parts[0],
              match: parts[1]
                ? Number(
                    parts[1]
                      .replace("% Match", "")
                      .trim()
                  )
                : 0,
            };
          })
          .sort((a, b) => b.match - a.match);

        setCareerMatches(formatted);
      })
      .catch((error) => {
        console.error("Career Recommendation Error:", error);
        setCareerMatches([]);
      });
  }, [studentId, token]);

  useEffect(() => {
    if (window.innerWidth <= 850) {
      const mainEl = document.querySelector(".dashboard-main");
      if (mainEl) {
        mainEl.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.scrollTo({ left: 0, top: 0, behavior: "instant" });
    }
    if (document.documentElement) document.documentElement.scrollLeft = 0;
    if (document.body) document.body.scrollLeft = 0;
  }, [activeSection]);

  // ==========================================
  // PROGRESS DATA FETCHING
  // ==========================================

  const fetchProgressData = async () => {
    if (!studentId) return;
    setIsProgressLoading(true);
    setProgressError(null);
    try {
      // 1. Fetch assessment result
      const assessRes = await fetch(`${getApiBaseUrl()}/api/assessments/${studentId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (assessRes.ok) {
        const aData = await assessRes.json();
        if (aData && aData.overallScore !== undefined && aData.overallScore !== null) {
          setAssessmentData(aData);
        } else {
          setAssessmentData(null);
        }
      } else {
        setAssessmentData(null);
      }

      // 2. Fetch skill gap if career selected
      if (selectedCareerId) {
        const gapRes = await fetch(`${getApiBaseUrl()}/api/skill-gaps/${studentId}/${selectedCareerId}/detailed`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (gapRes.ok) {
          const gData = await gapRes.json();
          setProgressGapData(gData);
        } else {
          setProgressGapData(null);
        }
      }
    } catch (err) {
      console.error("Error fetching progress data:", err);
      setProgressError("Unable to load progress right now. Please try again.");
    } finally {
      setIsProgressLoading(false);
    }
  };

  useEffect(() => {
    if (activeSection === "progress") {
      fetchProgressData();
    }
    if (activeSection === "settings" && studentId) {
      fetch(`${getApiBaseUrl()}/api/profile/${studentId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setProfile(data);
        })
        .catch(() => {});
    }
  }, [activeSection, studentId, selectedCareerId, token]);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("studentId");
    localStorage.removeItem("studentName");

    if (onLogout) {
      onLogout();
    }
  };

  // ==========================================
  // NAVIGATION BUTTON
  // ==========================================

  const renderNavigationButton = (
    id,
    icon,
    label
  ) => {
    return (
      <button
        type="button"
        className={`nav-item ${
          activeSection === id ? "active" : ""
        }`}
        onClick={() => setActiveSection(id)}
      >
        <span>{icon}</span>
        {label}
      </button>
    );
  };

  // ==========================================
  // DASHBOARD HOME
  // ==========================================

  const renderDashboard = () => {
    const bestCareer =
      careerMatches.length > 0
        ? careerMatches[0]
        : null;

    // Profile information
    const skillList = profile?.skills
      ? profile.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const skillCount = skillList.length;

    const profilePercentage = calculateCompletion(profile);

    const educationDisplay = profile?.education || "B.Tech CSE";
    const branchDisplay = profile?.branch ? `(${profile.branch})` : "(Not set)";
    const careerGoalDisplay = profile?.careerGoal || "Not Set";
    const careerGoalSub = profile?.careerGoal ? "Active goal" : "Set your goal";

    // Dynamic milestone stages for Career Journey
    const hasProfile = Boolean(profile?.name || profile?.education || profile?.branch);
    const hasSkills = skillCount > 0;
    const hasAssessment = careerMatches.length > 0;

    const stages = [
      {
        id: "profile",
        label: "Profile",
        status: hasProfile ? "Completed" : "In Progress",
      },
      {
        id: "skills",
        label: "Skills",
        status: hasSkills ? "Completed" : hasProfile ? "In Progress" : "Pending",
      },
      {
        id: "assessment",
        label: "Assessment",
        status: hasAssessment ? "Completed" : hasSkills ? "In Progress" : "Pending",
      },
      {
        id: "career",
        label: "Career Recommendation",
        status: hasAssessment ? "Completed" : "Pending",
      },
      {
        id: "skillgap",
        label: "Skill Gap",
        status: hasAssessment ? "In Progress" : "Pending",
      },
      {
        id: "roadmap",
        label: "Learning Roadmap",
        status: "Pending",
      },
    ];

    return (
      <div className="dashboard-card-stack ref-dashboard-stack">
        {/* WELCOME CARD */}
        <section className="dashboard-card ref-welcome-card">
          <div className="ref-welcome-content">
            <span className="ref-welcome-tag">WELCOME BACK,</span>
            <h2 className="ref-welcome-name">
              {displayName}! 👋
            </h2>
            <p className="ref-welcome-tagline">
              Build your skills. Discover your career path. Get career-ready.
            </p>
          </div>

          <div className="ref-welcome-graphic-wrap">
            <p className="ref-welcome-quote">
              “A better career<br />starts with a<br />clearer you.”
            </p>
            <svg
              className="ref-mountain-svg"
              viewBox="0 0 200 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <ellipse cx="50" cy="115" rx="50" ry="25" fill="#fdeaf2" opacity="0.6" />
              <ellipse cx="160" cy="118" rx="55" ry="28" fill="#fdeaf2" opacity="0.6" />
              <path d="M40 120 L110 32 L180 120 Z" fill="#f6c7d9" opacity="0.75" />
              <path d="M48 120 L112 28 L168 120 Z" fill="#ee9cb9" />
              <path d="M112 28 L168 120 L128 120 Z" fill="#d97598" opacity="0.55" />
              <path
                d="M130 120 Q112 90 124 70 T112 28"
                stroke="#ffffff"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="3 5"
                opacity="0.85"
              />
              <line x1="112" y1="28" x2="112" y2="12" stroke="#b3004b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M112 12 L132 18 L112 24 Z" fill="#e60068" />
            </svg>
          </div>
        </section>

        {/* CARD 1: YOUR CAREER PROFILE */}
        <section className="dashboard-card card ref-card ref-profile-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">👤</div>
            <div>
              <h3 className="ref-card-title">Your Career Profile</h3>
              <p className="ref-card-subtitle">Your information at a glance</p>
            </div>
          </div>

          <div className="ref-profile-body">
            <div className="ref-info-grid">
              <div className="ref-info-item">
                <div className="ref-info-label">
                  <span>🎓</span> Education
                </div>
                <strong className="ref-info-val">{educationDisplay}</strong>
                <small className="ref-info-sub">{branchDisplay}</small>
              </div>

              <div className="ref-info-item">
                <div className="ref-info-label">
                  <span>🎯</span> Career Goal
                </div>
                <strong className="ref-info-val">{careerGoalDisplay}</strong>
                <small className="ref-info-sub">{careerGoalSub}</small>
              </div>

              <div className="ref-info-item">
                <div className="ref-info-label">
                  <span>🗂️</span> Skills Added
                </div>
                <strong className="ref-info-val">{skillCount}</strong>
                <small className="ref-info-sub">
                  {skillCount > 0 ? "Skills added" : "Add your skills"}
                </small>
              </div>
            </div>

            <div className="ref-profile-completion-row">
              <div className="ref-progress-block">
                <div className="ref-progress-meta">
                  <span>Profile Completion</span>
                  <strong>{profilePercentage}%</strong>
                </div>
                <div className="ref-progress-track">
                  <div
                    className="ref-progress-fill"
                    style={{ width: `${profilePercentage}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                className="ref-btn-primary ref-update-profile-btn"
                onClick={() => setActiveSection("profile")}
              >
                Update Profile →
              </button>
            </div>
          </div>
        </section>

        {/* CARD 2: RECOMMENDED CAREER */}
        <section className="dashboard-card card ref-card ref-action-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">🎯</div>
            <div>
              <h3 className="ref-card-title">Recommended Career</h3>
              <p className="ref-card-subtitle">Based on your profile and assessment</p>
            </div>
          </div>

          <div className="ref-card-body-centered">
            {bestCareer ? (
              <div className="ref-career-match-found">
                <div className="ref-match-badge">{bestCareer.match}% Match</div>
                <div className="ref-empty-text-wrap">
                  <h4 className="ref-career-title">{bestCareer.name}</h4>
                  <p className="ref-career-desc">
                    Based on your profile and assessment recommendations.
                  </p>
                  <button
                    type="button"
                    className="ref-btn-outline"
                    onClick={() => setActiveSection("careers")}
                  >
                    View Career →
                  </button>
                </div>
              </div>
            ) : (
              <div className="ref-empty-state">
                <div className="ref-empty-icon">📄🔍</div>
                <div className="ref-empty-text-wrap">
                  <h4 className="ref-empty-title">Complete your assessment</h4>
                  <p className="ref-empty-desc">
                    to receive personalized career recommendations.
                  </p>
                  <button
                    type="button"
                    className="ref-btn-outline"
                    onClick={() => setActiveSection("assessment")}
                  >
                    Take Assessment →
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CARD 3: TOP SKILL TO IMPROVE */}
        <section className="dashboard-card card ref-card ref-action-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">📊</div>
            <div>
              <h3 className="ref-card-title">Top Skill to Improve</h3>
              <p className="ref-card-subtitle">Based on skill gap analysis</p>
            </div>
          </div>

          <div className="ref-card-body-centered">
            <div className="ref-empty-state">
              <div className="ref-empty-icon">🌱</div>
              <div className="ref-empty-text-wrap">
                <h4 className="ref-empty-title">Complete career analysis</h4>
                <p className="ref-empty-desc">
                  to identify your priority skills.
                </p>
                <button
                  type="button"
                  className="ref-btn-outline"
                  onClick={() => setActiveSection("skills")}
                >
                  View Skill Gap →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CARD 4: INTERVIEW READINESS */}
        <section className="dashboard-card card ref-card ref-action-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">🎤</div>
            <div>
              <h3 className="ref-card-title">Interview Readiness</h3>
              <p className="ref-card-subtitle">Practice and improve your interview skills</p>
            </div>
          </div>

          <div className="ref-card-body-centered">
            <div className="ref-empty-state">
              <div className="ref-empty-icon">👥💬</div>
              <div className="ref-empty-text-wrap">
                <h4 className="ref-empty-title">Start preparing for interviews</h4>
                <p className="ref-empty-desc">
                  with personalized guidance and practice.
                </p>
                <button
                  type="button"
                  className="ref-btn-outline"
                  onClick={() => setActiveSection("readiness")}
                >
                  Practice Interview →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH CARD: YOUR CAREER JOURNEY */}
        <section className="dashboard-card card ref-card ref-journey-card">
          <div className="ref-card-header">
            <div className="ref-card-icon-box">🗺️</div>
            <div>
              <h3 className="ref-card-title">Your Career Journey</h3>
              <p className="ref-card-subtitle">Track your progress across key milestones</p>
            </div>
          </div>

          <div className="ref-timeline-wrap">
            <div className="ref-timeline-track">
              {stages.map((stage, idx) => {
                const isCompleted = stage.status === "Completed";
                const isInProgress = stage.status === "In Progress";

                // Check if connector line to next node should be active (pink)
                const hasNext = idx < stages.length - 1;
                const nextIsActive =
                  stages[idx + 1]?.status === "Completed" ||
                  stages[idx + 1]?.status === "In Progress";
                const lineClass = isCompleted && nextIsActive ? "active" : "";

                return (
                  <div
                    key={stage.id}
                    className={`ref-timeline-node ${stage.status.toLowerCase().replace(" ", "-")}`} style={{ cursor: "pointer" }} onClick={() => setActiveSection(stage.id === "career" ? "recommendation" : stage.id === "skillgap" ? "skills" : stage.id)}
                  >
                    {hasNext && (
                      <div className={`ref-timeline-line ${lineClass}`} />
                    )}

                    <div className="ref-timeline-dot">
                      {isCompleted ? (
                        <span>✓</span>
                      ) : isInProgress ? (
                        <div className="ref-dot-inner" />
                      ) : null}
                    </div>

                    <div className="ref-node-info">
                      <span className="ref-node-label">{stage.label}</span>
                      <span className="ref-node-status">{stage.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  };

  // ==========================================
  // CAREERS
  // ==========================================

  const renderCareers = () => {
    return (
      <section className="card">
        <div className="card-header">
          <div>
            <h3>💼 Career Recommendations</h3>

            <p>
              Careers matched to your profile
            </p>
          </div>
        </div>

        {careerMatches.length > 0 ? (
          <div className="career-list">
            {careerMatches.map(
              (career, index) => (
                <div
                  className="career-row"
                  key={`${career.name}-${index}`}
                >
                  <div className="row-icon">
                    {index === 0
                      ? "🥇"
                      : index === 1
                      ? "🥈"
                      : index === 2
                      ? "🥉"
                      : "🎯"}
                  </div>

                  <div className="row-content">
                    <strong>
                      {career.name}
                    </strong>

                    <small>
                      Personalized career match
                    </small>
                  </div>

                  <div className="match">
                    {career.match}% Match
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <div className="no-data">
            <p>
              No career recommendations yet.
            </p>

            <p>
              Complete your assessment first.
            </p>

            <button
              type="button"
              className="primary-button"
              onClick={() =>
                setActiveSection("assessment")
              }
            >
              Take Assessment
            </button>
          </div>
        )}
      </section>
    );
  };

  // ==========================================
  // SKILL GAP
  // ==========================================

  const renderSkills = () => {
    return (
      <section className="card">
        <div className="card-header">
          <div>
            <h3>🎯 Skill Gap</h3>

            <p>
              Skills you need to improve
            </p>
          </div>
        </div>

        <div className="no-data">
          <p>
            Skill-gap analysis will be generated
            after your career recommendation.
          </p>
        </div>
      </section>
    );
  };

  // ==========================================
  // RESOURCES
  // ==========================================

  const renderResources = () => {
    return (
      <section className="card">
        <div className="card-header">
          <div>
            <h3>📚 Resources</h3>

            <p>
              Learning resources for your career
            </p>
          </div>
        </div>

        <div className="no-data">
          <p>
            Personalized courses, tutorials and
            practice resources will appear here.
          </p>
        </div>
      </section>
    );
  };

  // ==========================================
  // ROADMAP
  // ==========================================

  const renderRoadmap = () => {
    return (
      <section className="card">
        <div className="card-header">
          <div>
            <h3>🗺️ Career Roadmap</h3>

            <p>
              Your step-by-step learning journey
            </p>
          </div>
        </div>

        <div className="no-data">
          <p>
            Your personalized roadmap will
            appear after career recommendation.
          </p>
        </div>
      </section>
    );
  };


  // ==========================================
  // PROGRESS
  // ==========================================

  const getSkillsArray = () => {
    if (profile?.skillsList && Array.isArray(profile.skillsList) && profile.skillsList.length > 0) {
      return profile.skillsList;
    }
    if (profile?.skills && typeof profile.skills === "string") {
      return profile.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name, idx) => ({ id: idx, name, level: "INTERMEDIATE" }));
    }
    return [];
  };

  const getSkillProficiency = (level) => {
    const l = (level || "").toUpperCase();
    switch (l) {
      case "BEGINNER":
        return { percent: 35, label: "Beginner", color: "#3b82f6" };
      case "INTERMEDIATE":
        return { percent: 65, label: "Intermediate", color: "#8b5cf6" };
      case "ADVANCED":
        return { percent: 85, label: "Advanced", color: "#ec4899" };
      case "EXPERT":
        return { percent: 100, label: "Expert", color: "#10b981" };
      default:
        return { percent: 50, label: "Proficient", color: "#8b5cf6" };
    }
  };

  const renderProgress = () => {
    // 1. Profile Completion (0 - 100)
    const profileScore = calculateCompletion(profile);

    // 2. Assessment Score (real score or null if not taken)
    const hasAssessment = assessmentData && assessmentData.overallScore !== undefined && assessmentData.overallScore !== null;
    const assessmentScore = hasAssessment ? assessmentData.overallScore : null;

    // 3. Skills Score (average proficiency of tracked skills)
    const skillsList = getSkillsArray();
    const hasSkills = skillsList.length > 0;
    const skillsAverage = hasSkills
      ? Math.round(
          skillsList.reduce((acc, s) => acc + getSkillProficiency(s.level).percent, 0) / skillsList.length
        )
      : null;

    // 4. Career Readiness Score (from gapData or assessment fallback)
    const hasReadiness = progressGapData && progressGapData.readinessPercentage !== undefined && progressGapData.readinessPercentage !== null;
    const readinessScore = hasReadiness
      ? progressGapData.readinessPercentage
      : hasAssessment
      ? assessmentData.overallScore
      : null;

    // 5. Deterministic Overall Progress:
    // Profile (25%) + Skills (25%) + Assessment (25%) + Readiness/Career alignment (25%)
    const profilePart = (profileScore / 100) * 25;
    const skillsPart = hasSkills ? (skillsAverage / 100) * 25 : 0;
    const assessmentPart = hasAssessment ? (assessmentScore / 100) * 25 : 0;
    const readinessPart = readinessScore !== null
      ? (readinessScore / 100) * 25
      : (selectedCareerId ? 10 : 0);
    const overallProgress = Math.min(100, Math.round(profilePart + skillsPart + assessmentPart + readinessPart));

    // Donut chart math: radius 58, circumference ~364.42
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (circumference * overallProgress) / 100;

    // Career Journey Steps (Real student state)
    const journeySteps = [
      {
        id: "profile",
        label: "Profile",
        section: "profile",
        status: profileScore >= 70 ? "completed" : profileScore > 0 ? "current" : "pending",
        statusText: profileScore >= 70 ? "Completed" : profileScore > 0 ? "In Progress" : "Pending",
      },
      {
        id: "skills",
        label: "Skills",
        section: "skills",
        status: skillsList.length >= 2 ? "completed" : skillsList.length > 0 ? "current" : "pending",
        statusText: skillsList.length >= 2 ? "Completed" : skillsList.length > 0 ? "In Progress" : "Pending",
      },
      {
        id: "assessment",
        label: "Assessment",
        section: "assessment",
        status: hasAssessment ? "completed" : profileScore >= 70 ? "current" : "pending",
        statusText: hasAssessment ? "Completed" : "Pending",
      },
      {
        id: "match",
        label: "Career Match",
        section: "recommendation",
        status: selectedCareerId ? "completed" : hasAssessment ? "current" : "pending",
        statusText: selectedCareerId ? "Completed" : "Pending",
      },
      {
        id: "skillgap",
        label: "Skill Gap",
        section: "skills",
        status: progressGapData ? "completed" : selectedCareerId ? "current" : "pending",
        statusText: progressGapData ? "Completed" : "Pending",
      },
      {
        id: "roadmap",
        label: "Learning",
        section: "roadmap",
        status: progressGapData ? "current" : "pending",
        statusText: progressGapData ? "In Progress" : "Pending",
      },
      {
        id: "readiness",
        label: "Career Readiness",
        section: "readiness",
        status: readinessScore !== null && readinessScore >= 75 ? "completed" : progressGapData ? "current" : "pending",
        statusText: readinessScore !== null && readinessScore >= 75 ? "Ready" : "Pending",
      },
    ];

    // Next Best Action (Highest-priority incomplete step)
    let nextAction = {
      title: "Continue Career Roadmap",
      description: "Follow your personalized roadmap milestones and practice interview preparation.",
      btnText: "View Roadmap →",
      targetSection: "roadmap",
    };

    if (profileScore < 70) {
      nextAction = {
        title: "Complete Your Student Profile",
        description: "Add your degree, academic details, and career goals to personalize guidance.",
        btnText: "Complete Profile →",
        targetSection: "profile",
      };
    } else if (skillsList.length < 2) {
      nextAction = {
        title: "Add Technical Skills",
        description: "Add your programming skills and proficiencies to evaluate your industry fit.",
        btnText: "Add Skills →",
        targetSection: "profile",
      };
    } else if (!hasAssessment) {
      nextAction = {
        title: "Take Career Assessment",
        description: "Complete your assessment to unlock personalized recommendations and match scores.",
        btnText: "Take Assessment →",
        targetSection: "assessment",
      };
    } else if (!selectedCareerId) {
      nextAction = {
        title: "Select Target Career",
        description: "Explore career matches and select your target career goal to analyze skill gaps.",
        btnText: "Explore Careers →",
        targetSection: "recommendation",
      };
    } else if (!progressGapData || (progressGapData?.missingSkills && progressGapData.missingSkills.length > 0)) {
      nextAction = {
        title: "Review Skill Gap Analysis",
        description: "Analyze missing competencies and access curated resources for your target role.",
        btnText: "Review Skill Gap →",
        targetSection: "skills",
      };
    }

    // Top skills for Skill Development Chart (up to 6)
    const displaySkills = skillsList.slice(0, 6);

    return (
      <div className="progress-dashboard-container">
        {/* MOTIVATIONAL BANNER */}
        <div className="progress-banner">
          <div className="progress-banner-icon" aria-hidden="true">🚀</div>
          <div className="progress-banner-content">
            <h4>Keep moving forward!</h4>
            <p>Track your preparation and take the next step toward your career goal.</p>
          </div>
        </div>

        {/* LOADING & ERROR STATES */}
        {isProgressLoading && (
          <div className="progress-loading-banner">
            <span className="progress-spinner" aria-hidden="true"></span>
            <span>Refreshing your career progress data...</span>
          </div>
        )}

        {progressError && (
          <div className="progress-error-card">
            <span>⚠️ {progressError}</span>
            <button
              type="button"
              className="progress-retry-btn"
              onClick={fetchProgressData}
            >
              Retry
            </button>
          </div>
        )}

        {/* MIDDLE ROW 1: CAREER PROGRESS DONUT + PROGRESS SUMMARY */}
        <div className="progress-grid-2col">
          {/* OVERALL CAREER PROGRESS CARD */}
          <section className="card progress-card progress-donut-card">
            <div className="card-header progress-card-header">
              <div>
                <h3 className="progress-card-title">🎯 Career Progress</h3>
                <p className="progress-card-subtitle">Overall Career Readiness</p>
              </div>
            </div>

            <div className="progress-donut-wrapper">
              <svg
                className="progress-donut-svg"
                viewBox="0 0 140 140"
                aria-label={`Overall progress: ${overallProgress}%`}
                role="img"
              >
                <circle
                  className="progress-donut-bg"
                  cx="70"
                  cy="70"
                  r={radius}
                />
                <circle
                  className="progress-donut-fg"
                  cx="70"
                  cy="70"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="progress-donut-text">
                <span className="progress-donut-percent">{overallProgress}%</span>
                <span className="progress-donut-sub">Readiness</span>
              </div>
            </div>

            <p className="progress-donut-caption">
              {overallProgress >= 75
                ? "🌟 Excellent progress! You're nearly career-ready."
                : overallProgress >= 45
                ? "📈 Good momentum! Keep closing your pending milestones."
                : "🚀 Great start! Complete your profile and assessment to accelerate."}
            </p>
          </section>

          {/* PROGRESS SUMMARY CARD */}
          <section className="card progress-card">
            <div className="card-header progress-card-header">
              <div>
                <h3 className="progress-card-title">📊 Progress Summary</h3>
                <p className="progress-card-subtitle">Key milestone completion</p>
              </div>
            </div>

            <div className="progress-summary-list">
              {/* Profile */}
              <div className="progress-summary-item">
                <div className="progress-summary-header">
                  <span className="progress-summary-label">👤 Profile</span>
                  <span className="progress-summary-value">{profileScore}%</span>
                </div>
                <div className="progress-summary-bar-bg">
                  <div
                    className="progress-summary-bar-fill fill-profile"
                    style={{ width: `${profileScore}%` }}
                  ></div>
                </div>
              </div>

              {/* Assessment */}
              <div className="progress-summary-item">
                <div className="progress-summary-header">
                  <span className="progress-summary-label">📝 Assessment</span>
                  <span className={`progress-summary-value ${!hasAssessment ? "is-pending" : ""}`}>
                    {hasAssessment ? `${assessmentScore}%` : "Not started"}
                  </span>
                </div>
                <div className="progress-summary-bar-bg">
                  <div
                    className="progress-summary-bar-fill fill-assessment"
                    style={{ width: `${hasAssessment ? assessmentScore : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Skills */}
              <div className="progress-summary-item">
                <div className="progress-summary-header">
                  <span className="progress-summary-label">💡 Skills Development</span>
                  <span className={`progress-summary-value ${!hasSkills ? "is-pending" : ""}`}>
                    {hasSkills ? `${skillsAverage}%` : "Not started"}
                  </span>
                </div>
                <div className="progress-summary-bar-bg">
                  <div
                    className="progress-summary-bar-fill fill-skills"
                    style={{ width: `${hasSkills ? skillsAverage : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Career Readiness */}
              <div className="progress-summary-item">
                <div className="progress-summary-header">
                  <span className="progress-summary-label">🏆 Career Readiness</span>
                  <span className={`progress-summary-value ${readinessScore === null ? "is-pending" : ""}`}>
                    {readinessScore !== null ? `${readinessScore}%` : "Not started"}
                  </span>
                </div>
                <div className="progress-summary-bar-bg">
                  <div
                    className="progress-summary-bar-fill fill-readiness"
                    style={{ width: `${readinessScore !== null ? readinessScore : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* SKILL DEVELOPMENT CHART CARD */}
        <section className="card progress-card">
          <div className="card-header progress-card-header">
            <div>
              <h3 className="progress-card-title">📈 Skill Development</h3>
              <p className="progress-card-subtitle">Track your skill improvement</p>
            </div>
            {hasSkills && (
              <span className="progress-badge">
                {skillsList.length} {skillsList.length === 1 ? "Skill" : "Skills"} Tracked
              </span>
            )}
          </div>

          {hasSkills ? (
            <div className="skill-dev-chart" role="list" aria-label="Skill proficiency list">
              {displaySkills.map((skill, index) => {
                const prof = getSkillProficiency(skill.level);
                return (
                  <div
                    key={skill.id || index}
                    className="skill-bar-row"
                    role="listitem"
                    title={`${skill.name}: ${prof.label} (${prof.percent}%)`}
                  >
                    <div className="skill-bar-name" title={skill.name}>
                      {skill.name}
                    </div>
                    <div className="skill-bar-track">
                      <div
                        className="skill-bar-fill"
                        style={{
                          width: `${prof.percent}%`,
                          backgroundColor: prof.color,
                        }}
                      ></div>
                    </div>
                    <div className="skill-bar-badge" style={{ color: prof.color }}>
                      {prof.label} ({prof.percent}%)
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="skill-empty-state">
              <p className="skill-empty-text">
                No verified skills recorded in your profile yet. Add your programming languages, frameworks, or tools to track your skill development.
              </p>
              <button
                type="button"
                className="progress-action-btn"
                onClick={() => setActiveSection("profile")}
              >
                + Add Skills to Profile
              </button>
            </div>
          )}
        </section>

        {/* CAREER JOURNEY CARD */}
        <section className="card progress-card">
          <div className="card-header progress-card-header">
            <div>
              <h3 className="progress-card-title">🗺️ Career Journey</h3>
              <p className="progress-card-subtitle">Your step-by-step career preparation tracker</p>
            </div>
          </div>

          <div className="journey-tracker-container">
            <div className="journey-tracker" role="list" aria-label="Career Journey Steps">
              <div className="journey-line" aria-hidden="true"></div>
              {journeySteps.map((step) => {
                const isCompleted = step.status === "completed";
                const isCurrent = step.status === "current";
                return (
                  <button
                    type="button"
                    key={step.id}
                    className={`journey-step ${step.status}`}
                    role="listitem"
                    onClick={() => setActiveSection(step.section)}
                    title={`Navigate to ${step.label} (${step.statusText})`}
                  >
                    <div className="journey-step-circle">
                      {isCompleted ? "✓" : isCurrent ? "→" : "○"}
                    </div>
                    <span className="journey-step-label">{step.label}</span>
                    <span className="journey-step-status">{step.statusText}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* BOTTOM ROW: PROGRESS INSIGHTS + NEXT BEST ACTION */}
        <div className="progress-grid-2col">
          {/* PROGRESS INSIGHTS CARD */}
          <section className="card progress-card">
            <div className="card-header progress-card-header">
              <div>
                <h3 className="progress-card-title">💡 Progress Insights</h3>
                <p className="progress-card-subtitle">Real-time status breakdown</p>
              </div>
            </div>

            <ul className="progress-insights-list">
              <li className="progress-insight-item">
                <span className="insight-icon">{profileScore >= 70 ? "✓" : "⚠️"}</span>
                <span className="insight-text">
                  {profileScore >= 70
                    ? `Profile is well-completed (${profileScore}%)`
                    : `Profile is ${profileScore}% complete (academic & career details recommended)`}
                </span>
              </li>

              <li className="progress-insight-item">
                <span className="insight-icon">{hasAssessment ? "✓" : "⚠️"}</span>
                <span className="insight-text">
                  {hasAssessment
                    ? `Career assessment completed with ${assessmentScore}% score`
                    : "Career assessment pending — evaluate technical & interest fit"}
                </span>
              </li>

              <li className="progress-insight-item">
                <span className="insight-icon">{hasSkills ? "📚" : "○"}</span>
                <span className="insight-text">
                  {hasSkills
                    ? `${skillsList.length} ${skillsList.length === 1 ? "skill" : "skills"} tracked (${
                        skillsList.filter((s) => ["ADVANCED", "EXPERT"].includes((s.level || "").toUpperCase())).length
                      } advanced/expert)`
                    : "No skills recorded yet in your profile"}
                </span>
              </li>

              <li className="progress-insight-item">
                <span className="insight-icon">{selectedCareerId ? "🎯" : "○"}</span>
                <span className="insight-text">
                  {selectedCareerId
                    ? "Target career path selected and active"
                    : "Target career not chosen yet — explore career recommendations"}
                </span>
              </li>

              <li className="progress-insight-item">
                <span className="insight-icon">{readinessScore !== null ? "⚡" : "○"}</span>
                <span className="insight-text">
                  {readinessScore !== null
                    ? `Career readiness evaluated at ${readinessScore}%`
                    : "Career readiness analysis pending"}
                </span>
              </li>
            </ul>
          </section>

          {/* NEXT BEST ACTION CARD */}
          <section className="card progress-card progress-next-action-card">
            <div className="card-header progress-card-header">
              <div>
                <h3 className="progress-card-title">⚡ Next Best Action</h3>
                <p className="progress-card-subtitle">Highest-priority recommendation</p>
              </div>
            </div>

            <div className="next-action-content">
              <div className="next-action-badge">Recommended Next Step</div>
              <h4 className="next-action-title">{nextAction.title}</h4>
              <p className="next-action-desc">{nextAction.description}</p>
              <button
                type="button"
                className="progress-action-btn next-action-btn"
                onClick={() => setActiveSection(nextAction.targetSection)}
              >
                {nextAction.btnText}
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  };
  // ==========================================
  // CONTENT
  // ==========================================

  const renderContent = () => {
    switch (activeSection) {
      case "profile":
        return (
          <Profile
            studentId={studentId}
            onProfileUpdated={setProfile}
            onNavigateSection={(sec, tab) => {
              if (tab) setSettingsTab(tab);
              setActiveSection(sec);
            }}
          />
        );

      case "settings":
        return (
          <SettingsView
            studentId={studentId}
            token={token}
            profile={profile}
            onProfileUpdated={setProfile}
            activeTab={settingsTab}
            onTabChange={(tabId) => setSettingsTab(tabId)}
            onNavigateSection={(sec) => setActiveSection(sec)}
            onLogout={handleLogout}
          />
        );

      case "assessment":
        return (
          <CareerAssessment
            studentId={studentId}
            onAssessmentCompleted={(newAssessment) => {
              setAssessmentData(newAssessment);
              // Refresh recommendations and progress
              if (studentId) {
                fetch(`${getApiBaseUrl()}/api/career-matches/${studentId}`, {
                  headers: token ? { Authorization: `Bearer ${token}` } : {},
                })
                  .then((res) => (res.ok ? res.json() : []))
                  .then((data) => {
                    const formatted = data
                      .map((item) => {
                        const parts = item.split(" - ");
                        return {
                          name: parts[0],
                          match: parts[1]
                            ? Number(parts[1].replace("% Match", "").trim())
                            : 0,
                        };
                      })
                      .sort((a, b) => b.match - a.match);
                    setCareerMatches(formatted);
                  })
                  .catch(() => {});
              }
            }}
            onNavigateSection={(sec) => setActiveSection(sec)}
          />
        );

      case "recommendation":
      case "recommendations":
        return (
          <CareerRecommendationView
            studentId={studentId}
            token={token}
            selectedCareerId={selectedCareerId}
            onSelectCareer={handleSelectTargetCareer}
            onViewSkillGap={handleViewSkillGap}
            onViewRoadmap={handleViewRoadmap}
            onExploreCareers={() => setActiveSection("careers")}
            onViewResources={(skillName) => {
              if (skillName) setFilterSkillInResources(skillName);
              setActiveSection("resources");
            }}
            onTakeAssessment={() => setActiveSection("assessment")}
            onCompleteProfile={() => setActiveSection("profile")}
          />
        );

      case "careers":
        return (
          <CareersExplorer
            studentId={studentId}
            token={token}
            selectedCareerId={selectedCareerId}
            onSelectCareer={handleSelectTargetCareer}
            onViewSkillGap={handleViewSkillGap}
            onViewRoadmap={handleViewRoadmap}
            onViewRecommendations={() => setActiveSection("recommendations")}
            onViewResources={() => setActiveSection("resources")}
          />
        );

      case "skills":
        return (
          <SkillGapView
            studentId={studentId}
            token={token}
            selectedCareerId={selectedCareerId}
            onSelectCareer={handleSelectTargetCareer}
            onImproveSkill={handleImproveSkill}
            onViewRoadmap={handleViewRoadmap}
            onCompleteProfile={() => setActiveSection("profile")}
            onExploreCareers={() => setActiveSection("careers")}
            onViewResources={(skillName) => {
              if (skillName) setFilterSkillInResources(skillName);
              setActiveSection("resources");
            }}
          />
        );

      case "resources":
        return (
          <ResourcesView
            studentId={studentId}
            token={token}
            selectedCareerId={selectedCareerId}
            filterSkill={filterSkillInResources}
            onClearSkillFilter={() => setFilterSkillInResources(null)}
          />
        );

      case "roadmap":
        return (
          <RoadmapView
            studentId={studentId}
            token={token}
            selectedCareerId={selectedCareerId}
            onSelectCareer={handleSelectTargetCareer}
            onExploreCareers={() => setActiveSection("careers")}
            onImproveSkill={handleImproveSkill}
          />
        );

      case "progress":
        return (
          <MyProgressView
            profile={profile}
            assessmentData={assessmentData}
            progressGapData={progressGapData}
            selectedCareerId={selectedCareerId}
            isProgressLoading={isProgressLoading}
            progressError={progressError}
            onRetry={fetchProgressData}
            onNavigateSection={(sec) => setActiveSection(sec)}
          />
        );

      case "resume":
        return (
          <ResumeAnalyzer
            profile={profile}
            selectedCareerId={selectedCareerId}
            onNavigateSection={(sec) => setActiveSection(sec)}
          />
        );

      case "readiness":
        return (
          <CareerReadinessView
            profile={profile}
            assessmentData={assessmentData}
            progressGapData={progressGapData}
            careerMatches={careerMatches}
            selectedCareerId={selectedCareerId}
            onNavigateSection={(sec) => setActiveSection(sec)}
            onSelectCareer={handleSelectTargetCareer}
          />
        );

      default:
        return renderDashboard();
    }
  };


  const totalNotifications = announcements.length + (profilePercentage < 100 ? 1 : 0);


  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-logo">
            🎯
          </div>

          <div>
            <h2>{t("brandName")}</h2>

            <p>
              {t("brandSubtitle")}
            </p>
          </div>

        </div>

        <p className="menu-heading">
          {t("menu")}
        </p>

        <nav className="navigation">
          {renderNavigationButton("dashboard", "🏠", t("dashboard"))}
          {renderNavigationButton("profile", "👤", t("myProfile"))}
          {renderNavigationButton("assessment", "📝", t("assessment"))}
          {renderNavigationButton("careers", "💼", t("careers"))}
          {renderNavigationButton("recommendation", "🎯", t("recommendations"))}
          {renderNavigationButton("skills", "📊", t("skillGap"))}
          {renderNavigationButton("resources", "📖", t("resources"))}
          {renderNavigationButton("roadmap", "🗺️", t("roadmap"))}
          {renderNavigationButton("progress", "📈", t("progress"))}
          {renderNavigationButton("readiness", "🏆", t("readiness"))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className={`nav-item ${activeSection === "settings" ? "active" : ""}`}
            onClick={() => {
              setSettingsTab(null);
              setActiveSection("settings");
            }}
          >
            <span>⚙️</span>
            {t("settings")}
          </button>

          <button type="button" className="nav-item" onClick={onLogout}>
            <span>🚪</span>
            {t("logout")}
          </button>
        </div>

      </aside>

      {/* MAIN */}

      <main className="dashboard-main">

        <div className="dashboard-content">

          {/* TOPBAR */}

          <header className="topbar header">

            <div>
              <h1>
                {activeSection === "dashboard"
                  ? t("dashboard")
                  : activeSection === "profile"
                  ? t("myProfile")
                  : activeSection === "settings"
                  ? t("settings")
                  : activeSection === "assessment"
                  ? t("assessment")
                  : activeSection === "recommendation" || activeSection === "recommendations"
                  ? t("recommendations")
                  : activeSection === "careers"
                  ? t("careers")
                  : activeSection === "skills"
                  ? t("skillGap")
                  : activeSection === "resources"
                  ? t("resources")
                  : activeSection === "roadmap"
                  ? t("roadmap")
                  : activeSection === "progress"
                  ? t("progress")
                  : activeSection === "resume"
                  ? t("resumeAnalyzer")
                  : activeSection === "readiness"
                  ? t("readiness")
                  : t("dashboard")}
              </h1>

              <p>
                {t("systemSubtitle")}
              </p>
            </div>

            <div className="top-actions">

              <div className="notification-wrapper" ref={notificationRef}>
                <button
                  type="button"
                  className={`notification ${isNotificationOpen ? "active" : ""}`}
                  title={t("notifications")}
                  aria-label={t("notifications")}
                  aria-expanded={isNotificationOpen}
                  onClick={() => {
                    fetchAnnouncements();
                    setIsNotificationOpen((prev) => !prev);
                  }}
                >
                  🔔
                  {totalNotifications > 0 && (
                    <span className="notification-bell-badge" aria-label={`${totalNotifications} notifications`}>
                      {totalNotifications}
                    </span>
                  )}
                </button>

                {isNotificationOpen && (
                  <div
                    className="notification-dropdown-panel"
                    role="region"
                    aria-label="Notifications"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="notification-dropdown-header">
                      <div className="notification-dropdown-title-wrap">
                        <h4 className="notification-dropdown-title">{t("notifications") || "Notifications"}</h4>
                        <span className="notification-dropdown-count">
                          {totalNotifications} {totalNotifications === 1 ? "notification" : "notifications"}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="notification-dropdown-close-btn"
                        onClick={() => setIsNotificationOpen(false)}
                        aria-label="Close notifications"
                        title="Close"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="notification-dropdown-body" style={{ maxHeight: "420px", overflowY: "auto" }}>
                      {/* Real Announcements from Database */}
                      {announcements.map((ann) => {
                        const iconMap = {
                          "Career Guidance": "💡",
                          "Assessment": "📝",
                          "Learning Resources": "📖",
                          "Placement": "💼",
                          "General": "📢",
                        };
                        const icon = iconMap[ann.type] || "📢";
                        const dateStr = ann.createdAt
                          ? new Date(ann.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Recently";

                        return (
                          <div
                            key={ann.id}
                            className="notification-dropdown-card"
                            style={{ cursor: "default" }}
                          >
                            <div className="notification-dropdown-card-icon">{icon}</div>
                            <div className="notification-dropdown-card-content">
                              <div className="notification-dropdown-card-top">
                                <strong className="notification-dropdown-card-title">{ann.title}</strong>
                                <span className="notification-dropdown-card-time">{dateStr}</span>
                              </div>
                              <span
                                style={{
                                  display: "inline-block",
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  color: "#2563eb",
                                  background: "#eff6ff",
                                  padding: "2px 6px",
                                  borderRadius: "4px",
                                  marginBottom: "4px",
                                  width: "fit-content",
                                }}
                              >
                                {ann.type || "Announcement"} • {ann.targetAudience || "All Students"}
                              </span>
                              <p className="notification-dropdown-card-msg" style={{ margin: "4px 0" }}>
                                {ann.message}
                              </p>
                              <div className="notification-dropdown-card-action" style={{ fontSize: "11px", color: "#6b7280" }}>
                                <span>Sent by {ann.createdByName || "Administrator"}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Profile completion reminder if profile not 100% */}
                      {profilePercentage < 100 && (
                        <div
                          className="notification-dropdown-card"
                          onClick={() => {
                            setActiveSection("profile");
                            setIsNotificationOpen(false);
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              setActiveSection("profile");
                              setIsNotificationOpen(false);
                            }
                          }}
                        >
                          <div className="notification-dropdown-card-icon">🎉</div>
                          <div className="notification-dropdown-card-content">
                            <div className="notification-dropdown-card-top">
                              <strong className="notification-dropdown-card-title">Profile Completion Reminder</strong>
                              <span className="notification-dropdown-card-time">Action Needed</span>
                            </div>
                            <p className="notification-dropdown-card-msg">
                              Your profile is {profilePercentage}% complete. Add your target role and resume to unlock personalized career roadmaps.
                            </p>
                            <div className="notification-dropdown-card-action">
                              <span>Complete Profile →</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {totalNotifications === 0 && (
                        <div style={{ padding: "24px", textAlign: "center", color: "#6b7280", fontSize: "13px" }}>
                          No notifications or announcements at this time.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="header-settings-btn"
                title={t("settingsIcon")}
                aria-label={t("settingsIcon")}
                onClick={() => {
                  setSettingsTab(null);
                  setActiveSection("settings");
                }}
              >
                ⚙️
              </button>

              <button
                type="button"
                className="header-profile-btn"
                onClick={() => setActiveSection("profile")}
                title={t("profileIcon")}
                aria-label={t("profileIcon")}
              >
                <div className="avatar">
                  {displayName
                    .charAt(0)
                    .toUpperCase()}
                </div>
              </button>

            </div>

          </header>

          {/* CURRENT PAGE */}

          <div className="dashboard-content-area">
            {renderContent()}
          </div>

        </div>

        {/* AI BUTTON */}

        {!isAiAssistantOpen && (
          <button
            type="button"
            className="ai-button"
            title="Career AI Assistant"
            onClick={() => setIsAiAssistantOpen(true)}
          >
            🤖
          </button>
        )}

        <AiCareerAssistant
          studentId={studentId}
          token={token}
          selectedCareerId={selectedCareerId}
          isOpen={isAiAssistantOpen}
          onClose={() => setIsAiAssistantOpen(false)}
          onNavigateSection={(section) => {
            setActiveSection(section);
          }}
        />

      </main>

    </div>
  );
}

export default Dashboard;