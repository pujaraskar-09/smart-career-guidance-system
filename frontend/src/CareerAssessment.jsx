import { useState, useEffect } from "react";
import { getApiBaseUrl } from "./config";

const questions = [
  // SECTION 1: Career Interests & Motivations (Q1 - Q4)
  {
    id: 1,
    category: "interest",
    sectionId: 1,
    question: "What type of career pathway excites you most in technology?",
    options: [
      "Building scalable web and mobile software applications",
      "Analyzing data patterns and creating predictive AI models",
      "Designing intuitive user experiences and product interfaces",
      "Securing networks, cloud systems, and defense infrastructure",
    ],
  },
  {
    id: 2,
    category: "interest",
    sectionId: 1,
    question: "Which professional work environment aligns best with your ideal career?",
    options: [
      "High-growth product team engineering cutting-edge software",
      "Data analytics lab uncovering trends and business intelligence",
      "Design studio crafting human-centered user experiences",
      "Enterprise infrastructure & DevOps reliability engineering",
    ],
  },
  {
    id: 3,
    category: "interest",
    sectionId: 1,
    question: "What kind of daily projects would keep you energized and engaged?",
    options: [
      "Coding end-to-end features and shipping real-world software",
      "Extracting datasets, training models, and creating dashboards",
      "Building design systems, wireframes, and interactive prototypes",
      "Automating deployments, configuring servers, and hardening security",
    ],
  },
  {
    id: 4,
    category: "interest",
    sectionId: 1,
    question: "Where do you envision yourself making the greatest professional impact?",
    options: [
      "Architecting software products used by thousands of customers",
      "Empowering decision-makers with data-driven strategic insights",
      "Elevating user satisfaction through effortless digital journeys",
      "Protecting vital enterprise assets against cyber vulnerabilities",
    ],
  },

  // SECTION 2: Technical & Problem-Solving Aptitude (Q5 - Q8)
  {
    id: 5,
    category: "technical",
    sectionId: 2,
    question: "How confident are you with core programming languages (e.g., Java, Python, JavaScript)?",
    options: [
      "Extremely confident writing clean, structured code independently",
      "Comfortable building logic and solving programming problems",
      "Familiar with basic syntax and small scripting tasks",
      "Beginner currently learning fundamental coding concepts",
    ],
  },
  {
    id: 6,
    category: "technical",
    sectionId: 2,
    question: "How comfortable are you with modern developer tools (Git, APIs, terminals)?",
    options: [
      "Proficient using Git workflows, branching, and RESTful API integrations",
      "Comfortable with standard Git commands and consuming backend APIs",
      "Basic familiarity with command lines and simple Git cloning",
      "Learning how version control and API protocols work",
    ],
  },
  {
    id: 7,
    category: "technical",
    sectionId: 2,
    question: "How quickly do you pick up new software libraries, frameworks, or SDKs?",
    options: [
      "Very rapidly by studying documentation and building hands-on projects",
      "At a steady pace using video tutorials and code examples",
      "Need substantial time and guided walkthroughs to feel confident",
      "Prefer sticking strictly to tools and languages I already know",
    ],
  },
  {
    id: 8,
    category: "problemSolving",
    sectionId: 2,
    question: "When encountering a complex runtime error or failed build, what is your approach?",
    options: [
      "Systematically isolate the fault, examine stack traces, and debug step-by-step",
      "Search developer documentation and community discussions for proven fixes",
      "Consult a teammate or mentor to review the problem together",
      "Try modifying code randomly until the error disappears",
    ],
  },

  // SECTION 3: Work Style & Team Dynamics (Q9 - Q12)
  {
    id: 9,
    category: "communication",
    sectionId: 3,
    question: "How comfortable are you presenting technical demonstrations to an audience?",
    options: [
      "Highly confident presenting project architectures to diverse groups",
      "Comfortable presenting within small, familiar team sessions",
      "Can present reasonably well with extensive prior preparation",
      "Hesitant and prefer conveying progress through written documentation",
    ],
  },
  {
    id: 10,
    category: "communication",
    sectionId: 3,
    question: "When collaborating in a group, how do you handle differing technical perspectives?",
    options: [
      "Facilitate structured discussions to evaluate trade-offs objectively",
      "Share practical evidence and calmly work toward team consensus",
      "Accept majority decisions without extensive debate",
      "Tend to step back and let others dictate project direction",
    ],
  },
  {
    id: 11,
    category: "communication",
    sectionId: 3,
    question: "How effectively can you explain complex technical ideas to non-technical users?",
    options: [
      "Effortlessly translate technical jargon into intuitive real-world analogies",
      "Generally clear when explaining core functionality simply",
      "Can explain basics but sometimes struggle with nuance",
      "Find it challenging to describe code without technical terms",
    ],
  },
  {
    id: 12,
    category: "communication",
    sectionId: 3,
    question: "What is your mindset regarding peer code reviews and constructive critique?",
    options: [
      "Value feedback as essential for growth and provide actionable peer suggestions",
      "Appreciate helpful advice and willingly update my work accordingly",
      "Accept feedback gracefully though occasionally feel self-conscious",
      "Prefer working independently without peer evaluation",
    ],
  },

  // SECTION 4: Innovation & Decision Making (Q13 - Q16)
  {
    id: 13,
    category: "problemSolving",
    sectionId: 4,
    question: "When given an open-ended problem with no existing blueprint, how do you begin?",
    options: [
      "Deconstruct core requirements, design quick prototypes, and iterate",
      "Conduct market and technical research before drafting a plan",
      "Wait for clearer instructions and explicit guidelines from leads",
      "Feel stuck until someone outlines the required steps",
    ],
  },
  {
    id: 14,
    category: "problemSolving",
    sectionId: 4,
    question: "How do you handle multiple conflicting priorities under tight project deadlines?",
    options: [
      "Categorize tasks by business impact versus effort and execute systematically",
      "Focus strictly on the nearest deadline and work in chronological order",
      "Complete whatever task feels easiest to clear the backlog",
      "Tend to feel overwhelmed when juggling simultaneous deadlines",
    ],
  },
  {
    id: 15,
    category: "problemSolving",
    sectionId: 4,
    question: "How do you evaluate whether your implemented solution is truly robust?",
    options: [
      "Conduct thorough edge-case testing, performance benchmarking, and peer checks",
      "Confirm all standard user stories and functional criteria pass",
      "Run through standard happy-path test scenarios",
      "Assume it is correct if no immediate crashes occur",
    ],
  },
  {
    id: 16,
    category: "problemSolving",
    sectionId: 4,
    question: "What drives your curiosity when tackling complex logic or computational challenges?",
    options: [
      "Finding elegant algorithms with optimal computational efficiency",
      "The satisfaction of seeing a difficult problem successfully solved",
      "Checking items off my milestone checklist to stay on schedule",
      "Loss of interest if a straightforward answer does not appear quickly",
    ],
  },

  // SECTION 5: Learning Agility & Career Goals (Q17 - Q20)
  {
    id: 17,
    category: "technical",
    sectionId: 5,
    question: "How comfortable are you modeling relational databases and handling queries?",
    options: [
      "Very confident designing schemas, indexes, and optimized SQL queries",
      "Comfortable with standard tables, relationships, and CRUD operations",
      "Understand basic database concepts but need syntax references",
      "Little to no experience managing database systems",
    ],
  },
  {
    id: 18,
    category: "technical",
    sectionId: 5,
    question: "What is your level of familiarity with software architecture (MVC, REST, microservices)?",
    options: [
      "Strong grasp of architectural patterns, separation of concerns, and clean code",
      "Familiar with client-server architecture and standard MVC structure",
      "Basic knowledge of frontend vs backend separation",
      "Just beginning to learn how full software architectures fit together",
    ],
  },
  {
    id: 19,
    category: "interest",
    sectionId: 5,
    question: "Which long-term professional identity feels most inspiring to you?",
    options: [
      "Lead Software Engineer / Technical Architect creating robust platforms",
      "Chief Data Scientist / AI Researcher driving intelligent discoveries",
      "Head of Product Experience / Principal UI Designer shaping user journeys",
      "Cloud Infrastructure Lead / Security Architect protecting digital ecosystems",
    ],
  },
  {
    id: 20,
    category: "communication",
    sectionId: 5,
    question: "How diligently do you write documentation, READMEs, and technical notes?",
    options: [
      "Rigorously maintain clear READMEs, setup guides, and inline comments",
      "Write good setup guides and comment essential functional logic",
      "Provide brief notes mainly for personal future reference",
      "Rarely document projects unless explicitly mandated",
    ],
  },
];

const sections = [
  {
    id: 1,
    title: "Career Interests & Motivations",
    subtitle: "Discover your core passions, technology domains, and vocational drivers",
    questionIds: [1, 2, 3, 4],
  },
  {
    id: 2,
    title: "Technical & Problem-Solving Aptitude",
    subtitle: "Evaluate your coding confidence, developer workflow, and debugging mindset",
    questionIds: [5, 6, 7, 8],
  },
  {
    id: 3,
    title: "Work Style & Team Dynamics",
    subtitle: "Assess your collaborative habits, technical communication, and feedback receptivity",
    questionIds: [9, 10, 11, 12],
  },
  {
    id: 4,
    title: "Innovation & Decision Making",
    subtitle: "Measure your approach to ambiguity, prioritization, and analytical rigor",
    questionIds: [13, 14, 15, 16],
  },
  {
    id: 5,
    title: "Learning Agility & Career Goals",
    subtitle: "Explore long-term architectural depth, data fluency, and professional trajectory",
    questionIds: [17, 18, 19, 20],
  },
];

function CareerAssessment({ studentId, onAssessmentCompleted, onNavigateSection }) {
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [highlightedId, setHighlightedId] = useState(null);

  // Load existing assessment or restore draft answers
  useEffect(() => {
    if (studentId) {
      try {
        const saved = localStorage.getItem(`career_assessment_answers_${studentId}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
            setAnswers(parsed);
            return;
          }
        }
      } catch (e) {
        console.warn("Failed to load assessment draft", e);
      }

      const token = localStorage.getItem("token");
      fetch(`${getApiBaseUrl()}/api/assessments/${studentId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => {
          if (res.ok) return res.json();
          return null;
        })
        .then((data) => {
          if (data && data.overallScore !== undefined && data.overallScore !== null) {
            setResult(data);
          }
        })
        .catch(() => {});
    }
  }, [studentId]);

  // Real-time calculation
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).filter(
    (id) => answers[id] !== undefined && answers[id] !== null
  ).length;
  const progressPercentage = Math.round((answeredCount / totalQuestions) * 100);
  const isComplete = answeredCount === totalQuestions;

  const handleAnswer = (questionId, optionIndex) => {
    setAnswers((prev) => {
      const updated = {
        ...prev,
        [questionId]: optionIndex,
      };
      if (studentId) {
        try {
          localStorage.setItem(
            `career_assessment_answers_${studentId}`,
            JSON.stringify(updated)
          );
        } catch (_) {}
      }
      return updated;
    });

    if (highlightedId === questionId) {
      setHighlightedId(null);
    }
    setError("");
  };

  const calculateScores = () => {
    const scores = {
      technical: [],
      interest: [],
      problemSolving: [],
      communication: [],
    };

    questions.forEach((item) => {
      const answer = answers[item.id];
      if (answer !== undefined && answer !== null) {
        // Scoring formula: index 0 -> 100%, 1 -> 75%, 2 -> 50%, 3 -> 25%
        const score = (4 - answer) * 25;
        if (scores[item.category]) {
          scores[item.category].push(score);
        }
      }
    });

    const average = (values) => {
      if (!values || values.length === 0) return 0;
      return Math.round(
        values.reduce((sum, value) => sum + value, 0) / values.length
      );
    };

    const technicalScore = average(scores.technical);
    const interestScore = average(scores.interest);
    const problemSolvingScore = average(scores.problemSolving);
    const communicationScore = average(scores.communication);

    const overallScore = Math.round(
      (technicalScore + interestScore + problemSolvingScore + communicationScore) / 4
    );

    return {
      technicalScore,
      interestScore,
      problemSolvingScore,
      communicationScore,
      overallScore,
    };
  };

  const submitAssessment = async () => {
    if (!studentId) {
      setError("Student information not found. Please login again.");
      return;
    }

    if (!isComplete) {
      const remaining = totalQuestions - answeredCount;
      setError(
        `Please answer all 20 questions to view your personalized career recommendations. (${remaining} question${remaining > 1 ? "s" : ""} remaining)`
      );

      // Scroll smoothly to the first unanswered question
      const firstUnanswered = questions.find(
        (q) => answers[q.id] === undefined || answers[q.id] === null
      );
      if (firstUnanswered) {
        setHighlightedId(firstUnanswered.id);
        const el = document.getElementById(`assessment-question-${firstUnanswered.id}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
      return;
    }

    const scores = calculateScores();
    setLoading(true);
    setError("");
    setHighlightedId(null);

    try {
      const url =
        `${getApiBaseUrl()}/api/assessments/${studentId}` +
        `?technicalScore=${scores.technicalScore}` +
        `&interestScore=${scores.interestScore}` +
        `&problemSolvingScore=${scores.problemSolvingScore}` +
        `&communicationScore=${scores.communicationScore}`;

      const token = localStorage.getItem("token");
      const response = await fetch(url, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Assessment submission failed.");
      }

      const data = await response.json();
      setResult(data);

      if (studentId) {
        try {
          localStorage.removeItem(`career_assessment_answers_${studentId}`);
        } catch (_) {}
      }

      if (typeof onAssessmentCompleted === "function") {
        onAssessmentCompleted(data);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
      const mainEl = document.querySelector(".dashboard-main");
      if (mainEl) mainEl.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Assessment Error:", err);
      setError(
        err.message || "Unable to submit assessment. Please ensure backend services are available."
      );
    } finally {
      setLoading(false);
    }
  };

  const restartAssessment = () => {
    setAnswers({});
    setResult(null);
    setError("");
    setHighlightedId(null);
    if (studentId) {
      try {
        localStorage.removeItem(`career_assessment_answers_${studentId}`);
      } catch (_) {}
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    const mainEl = document.querySelector(".dashboard-main");
    if (mainEl) mainEl.scrollTo({ top: 0, behavior: "smooth" });
  };

  // =========================
  // RESULT SCREEN
  // =========================
  if (result) {
    return (
      <section className="card assessment-container" style={{ maxWidth: "960px", margin: "0 auto" }}>
        <div className="card-header" style={{ paddingBottom: "12px", borderBottom: "1px solid #f1f5f9" }}>
          <div>
            <h3 style={{ fontSize: "20px", fontWeight: 700, color: "#1a1a24", margin: 0, lineHeight: 1.25 }}>
              Assessment Completed 🎉
            </h3>
            <p style={{ margin: "4px 0 0 0", color: "#6e6e7e", fontSize: "14px", lineHeight: 1.45 }}>
              Your profile has been analyzed across 4 core dimensions.
            </p>
          </div>
        </div>

                {/* 4 Assessment Dimensions in a 2x2 CSS Grid */}
        <div className="assessment-dimensions">
          <div className="assessment-dimension-card tech">
            <div className="assessment-dim-header">
              <span className="assessment-dim-title">Technical Aptitude</span>
              <span className="assessment-dim-icon">💻</span>
            </div>
            <div className="assessment-dim-score">{result.technicalScore}%</div>
            <div className="assessment-dim-bar">
              <div
                className="assessment-dim-bar-fill"
                style={{
                  width: `${result.technicalScore}%`,
                  background: "#3b82f6",
                }}
              />
            </div>
          </div>

          <div className="assessment-dimension-card interest">
            <div className="assessment-dim-header">
              <span className="assessment-dim-title">Domain Interest</span>
              <span className="assessment-dim-icon">🎯</span>
            </div>
            <div className="assessment-dim-score">{result.interestScore}%</div>
            <div className="assessment-dim-bar">
              <div
                className="assessment-dim-bar-fill"
                style={{
                  width: `${result.interestScore}%`,
                  background: "#ec4899",
                }}
              />
            </div>
          </div>

          <div className="assessment-dimension-card problem">
            <div className="assessment-dim-header">
              <span className="assessment-dim-title">Problem Solving</span>
              <span className="assessment-dim-icon">🧩</span>
            </div>
            <div className="assessment-dim-score">{result.problemSolvingScore}%</div>
            <div className="assessment-dim-bar">
              <div
                className="assessment-dim-bar-fill"
                style={{
                  width: `${result.problemSolvingScore}%`,
                  background: "#8b5cf6",
                }}
              />
            </div>
          </div>

          <div className="assessment-dimension-card comm">
            <div className="assessment-dim-header">
              <span className="assessment-dim-title">Communication & Collaboration</span>
              <span className="assessment-dim-icon">🤝</span>
            </div>
            <div className="assessment-dim-score">{result.communicationScore}%</div>
            <div className="assessment-dim-bar">
              <div
                className="assessment-dim-bar-fill"
                style={{
                  width: `${result.communicationScore}%`,
                  background: "#10b981",
                }}
              />
            </div>
          </div>
        </div>

        {/* Overall Assessment Score Card */}
        <div className="assessment-overall-card">
          <div className="assessment-overall-badge">
            <span style={{ fontSize: "16px" }}>⭐</span>
            <span className="assessment-overall-badge-text">
              Overall Assessment Score: {result.overallScore}%
            </span>
          </div>

          <p className="assessment-overall-explanation">
            Your overall score is based on your technical aptitude, domain interest, problem-solving ability, and communication & collaboration.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "8px",
              margin: "12px 0 16px 0",
            }}
          >
            <span style={{ fontSize: "12px", background: "#eff6ff", color: "#1d4ed8", padding: "4px 12px", borderRadius: "12px", fontWeight: 600, border: "1px solid #bfdbfe" }}>
              Technical Aptitude: {result.technicalScore}%
            </span>
            <span style={{ fontSize: "12px", background: "#fdf2f8", color: "#be185d", padding: "4px 12px", borderRadius: "12px", fontWeight: 600, border: "1px solid #fbcfe8" }}>
              Domain Interest: {result.interestScore}%
            </span>
            <span style={{ fontSize: "12px", background: "#f5f3ff", color: "#6d28d9", padding: "4px 12px", borderRadius: "12px", fontWeight: 600, border: "1px solid #ddd6fe" }}>
              Problem Solving: {result.problemSolvingScore}%
            </span>
            <span style={{ fontSize: "12px", background: "#ecfdf5", color: "#047857", padding: "4px 12px", borderRadius: "12px", fontWeight: 600, border: "1px solid #a7f3d0" }}>
              Communication & Collaboration: {result.communicationScore}%
            </span>
          </div>

          <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#1a1a24", margin: "16px 0 8px 0", lineHeight: 1.25 }}>
            Your Assessment is Successfully Recorded
          </h3>

          <p style={{ maxWidth: "560px", margin: "0 auto 20px auto", color: "#6e6e7e", fontSize: "14px", lineHeight: 1.5 }}>
            Your assessment scores are synchronized with your student profile. Visit your Dashboard to view custom career recommendations, suggested skill learning paths, and personalized guidance.
          </p>

          <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap", marginTop: "16px" }}>
            {typeof onNavigateSection === "function" && (
              <>
                <button
                  type="button"
                  className="primary-button"
                  style={{
                    background: "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
                    border: "none",
                    padding: "10px 22px",
                    borderRadius: "10px",
                    color: "#ffffff",
                    fontSize: "14px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                  onClick={() => onNavigateSection("recommendations")}
                >
                  View Recommendations →
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  style={{
                    background: "#f8fafc",
                    border: "1px solid #cbd5e1",
                    padding: "10px 20px",
                    borderRadius: "10px",
                    color: "#334155",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  onClick={() => onNavigateSection("progress")}
                >
                  View My Progress
                </button>
              </>
            )}

            <button
              type="button"
              className="secondary-button"
              style={{
                background: "#ffffff",
                border: "1px solid #fbcfe8",
                padding: "10px 20px",
                borderRadius: "10px",
                color: "#be185d",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
              onClick={restartAssessment}
            >
              🔄 Retake Assessment
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================
  // VERTICAL ASSESSMENT PAGE
  // =========================
  return (
    <div className="assessment-container" style={{ maxWidth: "960px", margin: "0 auto" }}>
      {/* 1. Introduction Card */}
      <div className="assessment-intro-card">
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "8px" }}>
          <span style={{ fontSize: "32px", lineHeight: 1 }}>🧭</span>
          <div>
            <h2 className="assessment-intro-title">
              Career Assessment
            </h2>
            <p className="assessment-intro-sub">
              Complete all 20 questions below. There are no time limits—scroll through each section and choose the answer that reflects your genuine preferences.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Compact Real-Time Progress Card */}
      <div className="assessment-progress-card">
        <div className="assessment-progress-top">
          <div className="assessment-progress-label">
            <span>Assessment Progress</span>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                padding: "2px 10px",
                borderRadius: "12px",
                backgroundColor:
                  answeredCount === totalQuestions
                    ? "#ecfdf5"
                    : answeredCount > 0
                    ? "#fdf2f8"
                    : "#f1f5f9",
                color:
                  answeredCount === totalQuestions
                    ? "#047857"
                    : answeredCount > 0
                    ? "#db2777"
                    : "#64748b",
                border:
                  answeredCount === totalQuestions
                    ? "1px solid #a7f3d0"
                    : answeredCount > 0
                    ? "1px solid #fbcfe8"
                    : "1px solid #e2e8f0",
              }}
            >
              {answeredCount === totalQuestions
                ? "🎉 Assessment Ready"
                : answeredCount > 0
                ? "In Progress"
                : "Not Started"}
            </span>
          </div>
          <span className="assessment-progress-pct">{progressPercentage}% Completed</span>
        </div>

        <p className="assessment-progress-subtitle">
          <span><strong>{answeredCount}</strong> of <strong>{totalQuestions}</strong> questions answered</span>
          <span>•</span>
          <span>{totalQuestions - answeredCount} remaining</span>
        </p>

        <div className="assessment-bar-track">
          <div
            className="assessment-bar-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* 3. 5 Thematic Sections & 20 Questions (Single Vertical Flow) */}
      {sections.map((sec) => {
        const sectionAnswered = sec.questionIds.filter(
          (qid) => answers[qid] !== undefined && answers[qid] !== null
        ).length;
        const isSectionComplete = sectionAnswered === sec.questionIds.length;

        return (
          <div key={sec.id} className="assessment-section-block" style={{ marginBottom: "28px" }}>
            <div className="assessment-section-header">
              <div>
                <h4 className="assessment-section-title">
                  Section {sec.id} of {sections.length}: {sec.title}
                </h4>
                <p className="assessment-section-subtitle">
                  {sec.subtitle}
                </p>
              </div>
              <span className={`assessment-section-pill ${isSectionComplete ? "all-done" : ""}`}>
                {sec.questionIds.length} questions ({sectionAnswered} answered)
              </span>
            </div>

            {/* Questions for this section */}
            <div className="assessment-section-questions">
              {sec.questionIds.map((qid) => {
                const q = questions.find((item) => item.id === qid);
                if (!q) return null;

                const isAnswered = answers[qid] !== undefined && answers[qid] !== null;
                const isHighlighted = highlightedId === qid;
                const formattedNum = String(qid).padStart(2, "0");

                return (
                  <div
                    key={qid}
                    id={`assessment-question-${qid}`}
                    className={`assessment-q-card ${isAnswered ? "answered" : ""} ${
                      isHighlighted ? "highlight-unanswered" : ""
                    }`}
                  >
                    <div className="assessment-q-top">
                      <span className={`q-badge ${isAnswered ? "q-badge-answered" : "q-badge-unanswered"}`}>
                        {isAnswered ? `✓ Question ${formattedNum}` : `Question ${formattedNum}`}
                      </span>
                      <span style={{ fontSize: "12px", color: isAnswered ? "#047857" : "#64748b", fontWeight: 600 }}>
                        {isAnswered ? "Completed" : "Pending"}
                      </span>
                    </div>

                    <h3 className="assessment-q-title">
                      {q.question}
                    </h3>

                    <div className="assessment-options-stack">
                      {q.options.map((optText, optIdx) => {
                        const isSelected = answers[qid] === optIdx;
                        const letter = String.fromCharCode(65 + optIdx);

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            className={`assessment-option-btn ${isSelected ? "selected" : ""}`}
                            onClick={() => handleAnswer(qid, optIdx)}
                            aria-pressed={isSelected}
                          >
                            <div className="option-left">
                              <span className="option-letter">{letter}</span>
                              <span className="option-text">{optText}</span>
                            </div>
                            <div className="option-radio">
                              {isSelected && <div className="option-radio-inner" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* 4. Bottom Assessment Summary & Submission Card */}
      <div className={`assessment-summary-card ${isComplete ? "ready" : ""}`}>
        <h4 className="assessment-summary-title">
          {isComplete ? "🎉 Assessment Ready for Submission" : "Complete All 20 Questions"}
        </h4>
        <p className="assessment-summary-sub">
          {isComplete
            ? "All 20 questions completed! Click below to compute your scores and update your personalized career recommendations."
            : `Please answer all 20 questions to view your personalized career recommendations. (${totalQuestions - answeredCount} question${totalQuestions - answeredCount > 1 ? "s" : ""} remaining)`}
        </p>

        {error && (
          <div className="assessment-validation-alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
          {isComplete ? (
            <button
              type="button"
              className="assessment-submit-btn"
              disabled={loading}
              onClick={submitAssessment}
            >
              {loading ? "Submitting..." : "Submit Assessment ✓"}
            </button>
          ) : (
            <button
              type="button"
              className="assessment-incomplete-btn"
              onClick={submitAssessment}
            >
              Answer Remaining Questions ({totalQuestions - answeredCount})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CareerAssessment;
