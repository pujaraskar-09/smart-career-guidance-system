import { useState, useEffect } from "react";
import { getApiBaseUrl } from "../config";

/**
 * ExpertReviewView — Student view of expert feedback
 *
 * Shows reviews posted by admins for this student.
 * Students can ONLY read; only admins can post reviews.
 */
export default function ExpertReviewView({ studentId, token }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (studentId) fetchReviews();
  }, [studentId]);

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/expert-reviews/${studentId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Could not load expert reviews. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        year: "numeric", month: "short", day: "numeric"
      });
    } catch { return dateStr; }
  };

  return (
    <div className="module-container" style={{ maxWidth: "860px" }}>

      {/* HEADER */}
      <div className="module-header-banner" style={{ marginBottom: "24px" }}>
        <div>
          <div className="progress-header-badge">EXPERT REVIEW</div>
          <h2 className="module-title">🎓 Expert Review & Feedback</h2>
          <p className="module-subtitle">
            Expert feedback and mentorship notes posted by reviewers on your profile and career journey.
          </p>
        </div>
      </div>

      {/* SCOPE NOTE */}
      <div style={{
        background: "var(--bg-secondary, #f8fafc)",
        border: "1px solid var(--border-color, #e2e8f0)",
        borderLeft: "4px solid var(--primary, #e60068)",
        borderRadius: "8px",
        padding: "10px 16px",
        marginBottom: "24px",
        fontSize: "13px",
        color: "var(--text-secondary, #64748b)",
      }}>
        📌 Reviews are posted by platform administrators or assigned mentors.
        This is <strong>human feedback</strong>, not an AI evaluation.
        It does not determine your employability — treat it as mentorship guidance.
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary, #64748b)", fontSize: "14px" }}>
          Loading expert reviews...
        </div>
      )}

      {!loading && error && (
        <div style={{ background: "#fff1f2", border: "1px solid #fca5a5", borderRadius: "8px", padding: "14px 18px", color: "#b91c1c", fontSize: "14px" }}>
          ⚠️ {error}
          <button
            onClick={fetchReviews}
            style={{ marginLeft: "12px", background: "none", border: "1px solid #b91c1c", borderRadius: "5px", padding: "3px 10px", cursor: "pointer", fontSize: "12px", color: "#b91c1c", fontWeight: "600" }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && reviews.length === 0 && (
        <div className="card" style={{ padding: "40px 28px", textAlign: "center", borderRadius: "12px" }}>
          <div style={{ fontSize: "44px", marginBottom: "12px" }}>🎓</div>
          <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary, #1e293b)", margin: "0 0 8px" }}>
            No Expert Reviews Yet
          </h3>
          <p style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px", margin: 0, maxWidth: "400px", marginInline: "auto" }}>
            No expert reviews have been posted for your profile yet.
            Ensure your profile is complete and your career goals are clearly defined to attract mentor feedback.
          </p>
        </div>
      )}

      {!loading && !error && reviews.length > 0 && (
        <div style={{ display: "grid", gap: "16px" }}>
          {reviews.map((review) => (
            <div
              key={review.id}
              className="card"
              style={{ padding: "22px 24px", borderRadius: "12px", borderLeft: "4px solid var(--primary, #e60068)" }}
            >
              {/* Review header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{
                    width: "40px", height: "40px", borderRadius: "50%",
                    background: "var(--primary, #e60068)", color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "16px", fontWeight: "700", flexShrink: 0,
                  }}>
                    {(review.reviewerName || "E")[0].toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary, #1e293b)" }}>
                      {review.reviewerName || "Expert Reviewer"}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--text-secondary, #94a3b8)" }}>
                      {formatDate(review.createdAt)}
                    </div>
                  </div>
                </div>
                <span style={{
                  background: "#fef3f2", border: "1px solid #fca5a5", borderRadius: "5px",
                  padding: "2px 10px", fontSize: "11px", fontWeight: "600", color: "#be123c",
                }}>
                  Human Feedback
                </span>
              </div>

              {/* Overall comments */}
              {review.comments && (
                <div style={{ marginBottom: "14px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--text-secondary, #64748b)", marginBottom: "5px" }}>
                    💬 Overall Comments
                  </div>
                  <p style={{ margin: 0, fontSize: "14px", color: "var(--text-secondary, #475569)", lineHeight: "1.65" }}>
                    {review.comments}
                  </p>
                </div>
              )}

              {/* Technical feedback */}
              {review.technicalFeedback && (
                <div style={{ marginBottom: "14px", padding: "12px 16px", background: "#f0f9ff", borderRadius: "8px", border: "1px solid #bae6fd" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", color: "#0369a1", marginBottom: "5px" }}>
                    💻 Technical Observations
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "#1e40af", lineHeight: "1.6" }}>
                    {review.technicalFeedback}
                  </p>
                </div>
              )}

              {/* Improvement areas */}
              {review.improvementAreas && (
                <div style={{ padding: "12px 16px", background: "#fefce8", borderRadius: "8px", border: "1px solid #fde047" }}>
                  <div style={{ fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px", color: "#854d0e", marginBottom: "5px" }}>
                    📌 Suggested Areas to Develop
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "#713f12", lineHeight: "1.6" }}>
                    {review.improvementAreas}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}