import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '../config';

export default function CareerRecommendationView({
  studentId,
  token,
  selectedCareerId,
  onSelectCareer,
  onViewSkillGap,
  onViewRoadmap,
  onExploreCareers,
  onViewResources,
  onTakeAssessment,
  onCompleteProfile
}) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  useEffect(() => {
    if (!studentId) return;
    fetchMatches();
  }, [studentId, token]);

  const fetchMatches = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/career-matches/${studentId}/detailed`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setMatches(Array.isArray(data) ? data : []);
      } else {
        const errData = await res.json().catch(() => ({}));
        setFetchError(errData.message || 'Unable to load career recommendations at this time.');
      }
    } catch (err) {
      console.error('Error fetching career matches:', err);
      setFetchError('Network error: Unable to connect to career recommendation services.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTarget = async (careerId, title) => {
    if (onSelectCareer) {
      try {
        await onSelectCareer(careerId);
        setActionSuccessMsg(`🎯 Set "${title}" as your primary target career!`);
        setTimeout(() => setActionSuccessMsg(''), 4000);
        fetchMatches();
      } catch (err) {
        // Handled in Dashboard or parent
      }
    }
  };

  const hasPendingAssessments = matches.some((m) => m.preliminary || !m.assessmentTaken);

  return (
    <div className="module-container">
      {/* Header Banner */}
      <div className="module-header-banner">
        <div>
          <h2 className="module-title">🎯 AI Career Recommendations & Match Analysis</h2>
          <p className="module-subtitle">
            Personalized career compatibility calculated deterministically from your demonstrated skills, verified assessment scores, and career aspirations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {onTakeAssessment && hasPendingAssessments && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={onTakeAssessment}
              title="Calibrate your recommendations with the Career Assessment"
            >
              📊 Take Assessment
            </button>
          )}
          {onExploreCareers && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={onExploreCareers}
            >
              💼 Explore All 20+ Careers
            </button>
          )}
        </div>
      </div>

      {/* Methodology Explainer Strip */}
      <div style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '10px 16px',
        marginBottom: '16px',
        fontSize: '13px',
        color: '#475569',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        <div>
          <strong style={{ color: '#0f172a' }}>📐 Scoring Formula:</strong> 40% Skills Coverage + 25% Proficiency Level + 20% Profile Interests & Focus + 15% Assessment Alignment
        </div>
        {hasPendingAssessments && (
          <span style={{
            background: '#fef3c7',
            color: '#92400e',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: '600'
          }}>
            ℹ️ Preliminary Matches (Assessment Pending)
          </span>
        )}
      </div>

      {actionSuccessMsg && (
        <div className="banner-alert banner-success" role="alert">
          <span>✅</span>
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {fetchError && (
        <div className="banner-alert banner-danger" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span>❌ </span>
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            style={{ marginLeft: '12px' }}
            onClick={fetchMatches}
          >
            🔄 Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Calculating personalized career matches...</p>
        </div>
      ) : fetchError ? null : matches.length === 0 ? (
        <div className="empty-state-box" style={{ padding: '36px 24px', textAlign: 'center' }}>
          <div className="empty-icon" style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px', color: '#1e293b' }}>
            Insufficient Profile Data for Recommendations
          </h3>
          <p style={{ maxWidth: '580px', margin: '0 auto 20px', color: '#64748b', lineHeight: '1.6', fontSize: '14px' }}>
            Career recommendations are strictly evidence-based and calculated from your actual acquired skills, career interests, and verified assessment scores. To generate personalized matches, please complete at least one of the following:
          </p>

          <div style={{
            display: 'inline-flex',
            flexDirection: 'column',
            gap: '10px',
            textAlign: 'left',
            marginBottom: '24px',
            background: '#f8fafc',
            padding: '16px 24px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155'
          }}>
            <div>🛠️ <strong>Add your skills</strong> — list languages, frameworks, or tools you know in My Profile.</div>
            <div>📊 <strong>Complete the Career Assessment</strong> — evaluate your technical and aptitude profile.</div>
            <div>🎯 <strong>Set your target role or education</strong> — define your degree, branch, and career aspirations.</div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {onCompleteProfile && (
              <button type="button" className="btn btn-primary" onClick={onCompleteProfile}>
                📝 Complete Profile
              </button>
            )}
            {onTakeAssessment && (
              <button type="button" className="btn btn-outline" onClick={onTakeAssessment}>
                📊 Take Career Assessment
              </button>
            )}
            {onExploreCareers && (
              <button type="button" className="btn btn-secondary" onClick={onExploreCareers}>
                💼 Browse All 20+ Careers
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="recommendations-list">
          {matches.map((item, index) => {
            const isCurrentTarget = selectedCareerId && Number(selectedCareerId) === Number(item.careerId);
            const matchScore = item.matchPercentage || 0;
            const badgeClass =
              matchScore >= 75
                ? 'badge-top-match'
                : matchScore >= 50
                ? 'badge-strong-match'
                : matchScore >= 25
                ? 'badge-potential-match'
                : 'badge-neutral';

            return (
              <div
                key={item.careerId}
                className={`recommendation-card ${isCurrentTarget ? 'is-target-card' : ''}`}
              >
                <div className="rec-card-top">
                  <div className="rec-title-group">
                    <div className="rec-rank-badge">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                    </div>
                    <div>
                      <div className="rec-badge-row" style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="domain-pill">{item.domain || 'Technology'}</span>
                        {item.sector && (
                          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '500' }}>
                            ({item.sector})
                          </span>
                        )}
                        <span className={`match-pill ${badgeClass}`}>
                          {item.recommendationLevel || 'Match'}
                        </span>
                        {isCurrentTarget && (
                          <span className="badge badge-success">⭐ ACTIVE TARGET</span>
                        )}
                      </div>
                      <h3 className="rec-career-title" style={{ marginTop: '4px' }}>{item.title}</h3>
                    </div>
                  </div>

                  {/* Circular / Large Score Badge */}
                  <div className="rec-score-box">
                    <span className="score-number">{matchScore}%</span>
                    <span className="score-caption">Match Score</span>
                  </div>
                </div>

                {/* Role Description */}
                {item.description && (
                  <p style={{ color: '#475569', fontSize: '13.5px', lineHeight: '1.5', margin: '8px 0 10px' }}>
                    {item.description}
                  </p>
                )}

                {/* Match bar */}
                <div className="progress-bar-container" style={{ margin: '8px 0 10px' }}>
                  <div
                    className={`progress-bar-fill ${
                      matchScore >= 75 ? 'fill-green' : matchScore >= 50 ? 'fill-blue' : matchScore >= 25 ? 'fill-amber' : 'fill-slate'
                    }`}
                    style={{ width: `${Math.max(2, matchScore)}%` }}
                  ></div>
                </div>

                {/* Explainable Factor Breakdown */}
                <div style={{
                  display: 'flex',
                  gap: '6px',
                  flexWrap: 'wrap',
                  margin: '8px 0 12px',
                  fontSize: '11.5px',
                  color: '#475569'
                }}>
                  <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px' }}>
                    🛠️ Skills: <strong>{item.skillScoreContribution || 0}/40</strong> pts
                  </span>
                  <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px' }}>
                    📈 Proficiency: <strong>{item.proficiencyScoreContribution || 0}/25</strong> pts
                  </span>
                  <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px' }}>
                    🎯 Focus & Interests: <strong>{item.interestScoreContribution || 0}/20</strong> pts
                  </span>
                  <span style={{
                    background: item.assessmentTaken ? '#ecfdf5' : '#fef3c7',
                    color: item.assessmentTaken ? '#065f46' : '#92400e',
                    padding: '3px 8px',
                    borderRadius: '4px'
                  }}>
                    📊 Assessment: <strong>{item.assessmentTaken ? `${item.assessmentScoreContribution || 0}/15 pts` : 'Pending (0/15)'}</strong>
                  </span>
                </div>

                {/* Preliminary Notice */}
                {item.preliminary && (
                  <div style={{
                    background: '#fffbeb',
                    border: '1px solid #fef3c7',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    color: '#92400e',
                    margin: '8px 0 12px'
                  }}>
                    ℹ️ <strong>Preliminary Evaluation:</strong> Career Assessment has not been taken yet. Completing the assessment can contribute up to 15% validated aptitude and technical alignment.
                  </div>
                )}

                {/* Why Recommended */}
                {item.matchReason && (
                  <div style={{
                    background: '#f8fafc',
                    borderLeft: '3px solid #6366f1',
                    padding: '8px 12px',
                    borderRadius: '4px',
                    margin: '8px 0 12px',
                    fontSize: '12.5px',
                    color: '#1e293b'
                  }}>
                    <strong style={{ color: '#4338ca' }}>💡 Why Recommended:</strong> {item.matchReason}
                  </div>
                )}

                {/* Skills Breakdown */}
                <div className="rec-skills-summary">
                  {item.matchingSkills?.length > 0 && (
                    <div className="skills-row-group">
                      <strong className="text-success">✓ Acquired & Matching ({item.matchingSkills.length}):</strong>
                      <div className="tags-flex">
                        {item.matchingSkills.map((s, idx) => (
                          <span key={idx} className="skill-tag tag-matched">✓ {s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.missingSkills?.length > 0 && (
                    <div className="skills-row-group" style={{ marginTop: '8px' }}>
                      <strong className="text-warning">⚡ Recommended to Acquire ({item.missingSkills.length}):</strong>
                      <div className="tags-flex">
                        {item.missingSkills.slice(0, 5).map((s, idx) => (
                          <span key={idx} className="skill-tag tag-missing">+ {s}</span>
                        ))}
                        {item.missingSkills.length > 5 && (
                          <span className="skill-tag tag-more">+{item.missingSkills.length - 5} more</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actionable Next Steps */}
                {item.nextSteps?.length > 0 && (
                  <div style={{
                    marginTop: '12px',
                    background: '#faf5ff',
                    border: '1px solid #f3e8ff',
                    borderRadius: '6px',
                    padding: '10px 14px'
                  }}>
                    <strong style={{ fontSize: '12px', color: '#7e22ce', display: 'block', marginBottom: '6px' }}>
                      🚀 Actionable Next Steps:
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: '#3b0764', lineHeight: '1.5' }}>
                      {item.nextSteps.map((step, sIdx) => (
                        <li key={sIdx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions Bar */}
                <div className="rec-actions-bar" style={{ marginTop: '16px' }}>
                  {isCurrentTarget ? (
                    <button type="button" className="btn btn-success btn-sm" disabled>
                      ✓ Current Target Career
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSelectTarget(item.careerId, item.title)}
                    >
                      ⭐ Select as Target Career
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      if (onSelectCareer) onSelectCareer(item.careerId);
                      if (onViewSkillGap) onViewSkillGap(item.careerId);
                    }}
                  >
                    📊 View Skill Gap
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      if (onSelectCareer) onSelectCareer(item.careerId);
                      if (onViewRoadmap) onViewRoadmap(item.careerId);
                    }}
                  >
                    🗺️ View Roadmap
                  </button>

                  {onViewResources && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        const topSkill = item.missingSkills?.[0] || item.matchingSkills?.[0];
                        onViewResources(topSkill);
                      }}
                      title="Explore curated learning resources for this career"
                    >
                      📚 Learning Resources
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
