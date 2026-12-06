import { useState } from "react";
import { getApiBaseUrl } from "../config";

/**
 * AiCareerGuidanceView — Proactive Structured AI Career Guidance Panel
 *
 * This component generates a one-shot structured guidance report by calling
 * POST /api/ai/career-guidance. It shows labeled cards for each section of
 * the guidance. Unlike the floating chat, this is a proactive, readable panel.
 */
export default function AiCareerGuidanceView({
  studentId,
  token,
  selectedCareerId,
  onNavigateSection,
}) {
  const [guidance, setGuidance] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [generated, setGenerated] = useState(false);

  const generateGuidance = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/ai/career-guidance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(
          selectedCareerId ? { targetCareerId: Number(selectedCareerId) } : {}
        ),
      });

      if (!res.ok) {
        if (res.status === 401) {
          setError("Please log in to generate AI career guidance.");
          return;
        }
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      setGuidance(data);
      setGenerated(true);
    } catch (err) {
      setError(
        "Career guidance is temporarily unavailable. Please try again in a moment."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------------------------
  // RENDER HELPERS
  // ----------------------------------------------------------

  const SectionCard = ({ icon, title, items, isText }) => {
    if (!items) return null;
    const hasContent = isText
      ? items && items.trim()
      : Array.isArray(items) && items.length > 0;
    if (!hasContent) return null;

    return (
      <div
        className="card"
        style={{
          marginBottom: "16px",
          padding: "20px 24px",
          borderRadius: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
          <span style={{ fontSize: "20px" }}>{icon}</span>
          <h3 style={{ fontSize: "15px", fontWeight: "700", margin: 0, color: "var(--text-primary, #1e293b)" }}>
            {title}
          </h3>
        </div>
        {isText ? (
          <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.6", color: "var(--text-secondary, #475569)" }}>
            {items}
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: "20px", listStyle: "none" }}>
            {items.map((item, idx) => (
              <li
                key={idx}
                style={{
                  padding: "6px 0",
                  fontSize: "14px",
                  lineHeight: "1.55",
                  color: "var(--text-secondary, #475569)",
                  borderBottom:
                    idx < items.length - 1
                      ? "1px solid var(--border-color, #f1f5f9)"
                      : "none",
                  paddingLeft: "0",
                  display: "flex",
                  gap: "8px",
                  alignItems: "flex-start",
                }}
              >
                <span style={{ color: "var(--primary, #e60068)", fontWeight: "700", flexShrink: 0, marginTop: "2px" }}>
                  {idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const SkeletonCard = () => (
    <div
      className="card"
      style={{
        marginBottom: "16px",
        padding: "20px 24px",
        borderRadius: "12px",
        animation: "pulse 1.5s ease-in-out infinite",
      }}
    >
      <div style={{ height: "16px", background: "var(--border-color, #e2e8f0)", borderRadius: "8px", marginBottom: "12px", width: "40%" }} />
      <div style={{ height: "12px", background: "var(--border-color, #e2e8f0)", borderRadius: "6px", marginBottom: "8px", width: "90%" }} />
      <div style={{ height: "12px", background: "var(--border-color, #e2e8f0)", borderRadius: "6px", marginBottom: "8px", width: "75%" }} />
      <div style={{ height: "12px", background: "var(--border-color, #e2e8f0)", borderRadius: "6px", width: "60%" }} />
    </div>
  );

  // ----------------------------------------------------------
  // MAIN RENDER
  // ----------------------------------------------------------

  return (
    <div className="module-container" style={{ maxWidth: "860px" }}>
      {/* HEADER */}
      <div className="module-header-banner" style={{ marginBottom: "24px" }}>
        <div>
          <div className="progress-header-badge">AI-POWERED · GEMINI</div>
          <h2 className="module-title">✨ AI Career Guidance</h2>
          <p className="module-subtitle">
            Generate a personalized guidance report based on your current profile, skills, and selected career path.
          </p>
        </div>
      </div>

      {/* GENERATE BUTTON AREA */}
      {!generated && !isLoading && (
        <div
          className="card"
          style={{
            padding: "36px 28px",
            textAlign: "center",
            marginBottom: "20px",
            borderRadius: "12px",
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🤖</div>
          <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "10px", color: "var(--text-primary, #1e293b)" }}>
            Ready to Generate Your Personalized Guidance
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", marginBottom: "24px", maxWidth: "500px", margin: "0 auto 24px" }}>
            Based on your profile, skills, assessments, and selected career path, the AI will suggest development areas, learning sequence, project ideas, and interview preparation topics.
          </p>

          {!selectedCareerId && (
            <div style={{
              background: "#fffbeb",
              border: "1px solid #fcd34d",
              borderRadius: "8px",
              padding: "10px 16px",
              marginBottom: "20px",
              fontSize: "13px",
              color: "#92400e",
            }}>
              💡 <strong>Tip:</strong> Select a target career first for more personalized guidance.{" "}
              <button
                type="button"
                onClick={() => onNavigateSection && onNavigateSection("recommendation")}
                style={{ background: "none", border: "none", color: "var(--primary, #e60068)", fontWeight: "600", cursor: "pointer", textDecoration: "underline", padding: 0 }}
              >
                View Career Recommendations →
              </button>
            </div>
          )}

          <button
            type="button"
            className="btn-primary"
            onClick={generateGuidance}
            style={{
              padding: "12px 32px",
              fontSize: "15px",
              fontWeight: "600",
              borderRadius: "8px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            ✨ Generate My Career Guidance
          </button>
        </div>
      )}

      {/* LOADING SKELETON */}
      {isLoading && (
        <div>
          <div style={{ textAlign: "center", padding: "16px 0 24px", color: "var(--text-secondary, #64748b)", fontSize: "14px" }}>
            <span style={{ fontSize: "22px" }}>🤖</span>
            <br />
            <span style={{ fontWeight: "600" }}>Generating your personalized guidance...</span>
            <br />
            <span style={{ fontSize: "12px" }}>This may take a few seconds.</span>
          </div>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div
          style={{
            background: "#fff1f2",
            border: "1px solid #fca5a5",
            borderRadius: "8px",
            padding: "14px 18px",
            color: "#b91c1c",
            fontSize: "14px",
            marginBottom: "20px",
          }}
        >
          ⚠️ {error}
          <button
            type="button"
            onClick={generateGuidance}
            style={{
              marginLeft: "12px",
              background: "none",
              border: "1px solid #b91c1c",
              borderRadius: "6px",
              color: "#b91c1c",
              padding: "4px 12px",
              fontSize: "13px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* GUIDANCE SECTIONS */}
      {guidance && !isLoading && (
        <div>
          {/* AI label + regenerate */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
            <span style={{ fontSize: "12px", color: "var(--text-secondary, #64748b)", fontWeight: "600" }}>
              ✨ AI-Generated · {guidance.modelUsed || "AI Career Engine"}
            </span>
            <button
              type="button"
              onClick={() => {
                setGuidance(null);
                setGenerated(false);
                setError(null);
              }}
              style={{
                background: "none",
                border: "1px solid var(--border-color, #e2e8f0)",
                borderRadius: "6px",
                padding: "5px 14px",
                fontSize: "12px",
                cursor: "pointer",
                color: "var(--text-secondary, #64748b)",
                fontWeight: "600",
              }}
            >
              🔄 Generate Again
            </button>
          </div>

          <SectionCard
            icon="🎯"
            title="About This Career Path"
            items={guidance.careerContext}
            isText
          />

          <SectionCard
            icon="👤"
            title="Your Profile Summary"
            items={guidance.profileSummary}
            isText
          />

          <SectionCard
            icon="✅"
            title="Strengths Reflected in Your Profile"
            items={guidance.strengthsFromProfile}
          />

          <SectionCard
            icon="🔍"
            title="Areas You May Want to Develop"
            items={guidance.areasToExplore}
          />

          <SectionCard
            icon="🗺️"
            title="Suggested Learning Sequence"
            items={guidance.suggestedLearningSequence}
          />

          <SectionCard
            icon="🏗️"
            title="Practical Project Ideas"
            items={guidance.practicalProjectIdeas}
          />

          <SectionCard
            icon="💼"
            title="Interview Preparation Topics"
            items={guidance.interviewPreparationTips}
          />

          <SectionCard
            icon="❓"
            title="Questions to Explore Further"
            items={guidance.followUpQuestions}
          />

          {/* QUICK LINKS */}
          <div className="card" style={{ marginBottom: "16px", padding: "16px 24px", borderRadius: "12px" }}>
            <p style={{ margin: "0 0 12px", fontSize: "13px", fontWeight: "700", color: "var(--text-primary, #1e293b)" }}>
              📌 Continue Your Journey
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {[
                { label: "📊 View Skill Gap", section: "skills" },
                { label: "🗺️ View Roadmap", section: "roadmap" },
                { label: "📖 Browse Resources", section: "resources" },
                { label: "💼 Explore Careers", section: "careers" },
                { label: "📋 Interview Prep", section: "readiness" },
              ].map((link) => (
                <button
                  key={link.section}
                  type="button"
                  onClick={() => onNavigateSection && onNavigateSection(link.section)}
                  style={{
                    padding: "6px 14px",
                    fontSize: "12px",
                    fontWeight: "600",
                    borderRadius: "6px",
                    border: "1px solid var(--border-color, #e2e8f0)",
                    background: "var(--bg-secondary, #f8fafc)",
                    color: "var(--text-secondary, #475569)",
                    cursor: "pointer",
                  }}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* DISCLAIMER */}
          <div
            style={{
              background: "var(--bg-secondary, #f8fafc)",
              border: "1px solid var(--border-color, #e2e8f0)",
              borderLeft: "4px solid var(--primary, #e60068)",
              borderRadius: "8px",
              padding: "14px 18px",
              marginBottom: "24px",
              fontSize: "12px",
              color: "var(--text-secondary, #64748b)",
              lineHeight: "1.6",
            }}
          >
            <strong style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--primary, #e60068)" }}>
              ℹ️ Important Note
            </strong>
            <br />
            {guidance.disclaimer ||
              "This guidance is generated based on information currently available in this system — your profile, skills, and the curated career knowledge base. It is intended as a starting point for your career exploration, not a professional assessment or employment guarantee."}
          </div>
        </div>
      )}
    </div>
  );
}
