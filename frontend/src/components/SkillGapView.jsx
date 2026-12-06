import React, { useState, useEffect, useMemo } from 'react';
import { getApiBaseUrl } from '../config';

export default function SkillGapView({
  studentId,
  token,
  selectedCareerId,
  onSelectCareer,
  onImproveSkill,
  onViewRoadmap,
  onCompleteProfile,
  onExploreCareers,
  onViewResources
}) {
  const [careers, setCareers] = useState([]);
  const [activeCareerId, setActiveCareerId] = useState(selectedCareerId || '');
  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [showCalculationDetails, setShowCalculationDetails] = useState(false);

  useEffect(() => {
    fetchCareersList();
  }, []);

  useEffect(() => {
    if (selectedCareerId) {
      setActiveCareerId(selectedCareerId);
    }
  }, [selectedCareerId]);

  useEffect(() => {
    if (activeCareerId && studentId) {
      fetchGapData(activeCareerId);
    }
  }, [activeCareerId, studentId]);

  const fetchCareersList = async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/careers`);
      if (res.ok) {
        const list = await res.json();
        setCareers(list);
        if (!activeCareerId && list.length > 0) {
          const initialId = selectedCareerId || list[0].id;
          setActiveCareerId(initialId);
        }
      } else {
        console.error('Failed to load careers:', res.statusText);
      }
    } catch (err) {
      console.error('Error fetching careers list:', err);
    }
  };

  const fetchGapData = async (careerId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/skill-gaps/${studentId}/${careerId}/detailed`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setGapData(data);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to analyze skill gaps for this career.');
      }
    } catch (err) {
      console.error('Error loading skill gap:', err);
      setError('Unable to connect to the server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCareerChange = (e) => {
    const newId = Number(e.target.value);
    setActiveCareerId(newId);
  };

  const handleSetTargetCareer = () => {
    if (onSelectCareer && activeCareerId) {
      onSelectCareer(activeCareerId);
    }
  };

  const handleResourceClick = (skillName) => {
    if (onImproveSkill) {
      onImproveSkill(skillName);
    } else if (onViewResources) {
      onViewResources(skillName);
    }
  };

  const isTargetCareer = Boolean(selectedCareerId && Number(selectedCareerId) === Number(activeCareerId));

  const strongList = gapData?.strongSkills || [];
  const improveList = gapData?.improveSkills || [];
  const missingList = gapData?.missingSkills || [];
  const readinessScore = gapData?.readinessPercentage || 0;
  const totalSkillsRequired = gapData?.totalSkillsRequired || 0;

  // Helper to map text levels to percentage and rank
  const getLevelInfo = (levelStr) => {
    if (!levelStr) return { pct: 0, label: 'Not Recorded', rank: 0 };
    const l = levelStr.trim().toLowerCase();
    if (l === 'expert') return { pct: 100, label: 'Expert', rank: 4 };
    if (l === 'advanced' || l === 'strong') return { pct: 75, label: 'Advanced', rank: 3 };
    if (l === 'intermediate') return { pct: 50, label: 'Intermediate', rank: 2 };
    if (l === 'beginner') return { pct: 25, label: 'Beginner', rank: 1 };
    return { pct: 0, label: 'Not Recorded', rank: 0 };
  };

  // Combine all skills for the chart and list
  const allSkills = useMemo(() => {
    return [
      ...improveList.map((s) => ({ ...s, statusKey: 'IMPROVE' })),
      ...missingList.map((s) => ({ ...s, statusKey: 'NOT_RECORDED' })),
      ...strongList.map((s) => ({ ...s, statusKey: 'STRONG' }))
    ];
  }, [strongList, improveList, missingList]);

  // Top 3 Priority Recommendations
  const prioritySkills = useMemo(() => {
    const list = [
      ...missingList.map((s) => ({
        ...s,
        urgency: s.priority === 'HIGH' ? 1 : 3,
        reason: 'Core prerequisite missing from your profile',
        actionText: '→ Learn this skill'
      })),
      ...improveList.map((s) => ({
        ...s,
        urgency: s.priority === 'HIGH' ? 2 : 4,
        reason: `Upgrade required from ${s.studentLevel} to ${s.requiredLevel}`,
        actionText: '→ Upgrade this skill'
      }))
    ];
    list.sort((a, b) => a.urgency - b.urgency);
    return list.slice(0, 3);
  }, [missingList, improveList]);

  // Filtered skills for cards section
  const filteredSkills = useMemo(() => {
    if (activeFilter === 'STRONG') return strongList.map((s) => ({ ...s, statusKey: 'STRONG' }));
    if (activeFilter === 'IMPROVE') return improveList.map((s) => ({ ...s, statusKey: 'IMPROVE' }));
    if (activeFilter === 'NOT_RECORDED') return missingList.map((s) => ({ ...s, statusKey: 'NOT_RECORDED' }));
    return allSkills;
  }, [activeFilter, allSkills, strongList, improveList, missingList]);

  return (
    <div className="module-container" style={{ padding: '0 4px' }}>
      {/* 1. Header & Career Selector */}
      <div className="skillgap-header-card">
        <div className="skillgap-header-left">
          <h2>🎯 Skill Gap Analysis & Readiness</h2>
          <p>Truthful, data-driven comparison between your demonstrated skills and actual career prerequisites.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="skillgap-selector-box">
            <label htmlFor="career-select">Comparing Against:</label>
            <select
              id="career-select"
              className="skillgap-career-dropdown"
              value={activeCareerId || ''}
              onChange={handleCareerChange}
            >
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} {selectedCareerId && Number(selectedCareerId) === Number(c.id) ? '★ (Your Target)' : ''}
                </option>
              ))}
            </select>
          </div>

          {isTargetCareer ? (
            <span
              style={{
                background: '#fdf2f8',
                color: '#89003b',
                border: '1px solid #fbcfe8',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12.5px',
                fontWeight: '700',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              ⭐ Active Target Career
            </span>
          ) : (
            onSelectCareer && activeCareerId && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleSetTargetCareer}
                style={{
                  fontSize: '12px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                Set as My Target Career
              </button>
            )
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="loading-container" style={{ padding: '60px 0', textAlign: 'center' }}>
          <div className="spinner"></div>
          <p style={{ marginTop: '14px', color: '#64748b', fontWeight: '500' }}>
            Analyzing verified skills and catalog prerequisites...
          </p>
        </div>
      ) : error ? (
        /* Error State */
        <div
          style={{
            background: '#fff1f2',
            border: '1px solid #fecdd3',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center',
            margin: '20px 0'
          }}
        >
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚠️</div>
          <h4 style={{ color: '#9f1239', margin: '0 0 6px 0' }}>Unable to load Skill Gap Analysis</h4>
          <p style={{ color: '#881337', fontSize: '14px', marginBottom: '16px' }}>{error}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => fetchGapData(activeCareerId)}
            style={{ padding: '8px 18px' }}
          >
            🔄 Try Again
          </button>
        </div>
      ) : !gapData ? (
        /* Empty Selection State */
        <div className="empty-state-box" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="empty-icon" style={{ fontSize: '40px' }}>📊</div>
          <h3>Select a career above to analyze skill gaps</h3>
          <p style={{ color: '#64748b' }}>Choose any career from our catalog to compare against your profile skills.</p>
        </div>
      ) : gapData.status === 'NO_STUDENT_SKILLS' ? (
        /* Insufficient Data State: No Student Skills */
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '40px 24px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📝</div>
          <h3 style={{ color: '#0f172a', marginBottom: '8px', fontWeight: '700' }}>
            No Skills Recorded in Your Profile
          </h3>
          <p style={{ color: '#64748b', maxWidth: '580px', margin: '0 auto 20px auto', fontSize: '14.5px', lineHeight: '1.6' }}>
            To show an honest and truthful skill gap analysis, CareerGuide needs your actual skills. 
            We do not fabricate skills or assume abilities that haven't been added to your profile.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {onCompleteProfile && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={onCompleteProfile}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
              >
                📝 Add Skills in My Profile
              </button>
            )}
            {onExploreCareers && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onExploreCareers}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
              >
                💼 Browse All Careers
              </button>
            )}
          </div>
        </div>
      ) : gapData.status === 'NO_REQUIREMENTS' ? (
        /* Insufficient Data State: No Career Requirements */
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '40px 24px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
          <h3 style={{ color: '#0f172a', marginBottom: '8px', fontWeight: '700' }}>
            No Prerequisite Skills Configured
          </h3>
          <p style={{ color: '#64748b', maxWidth: '560px', margin: '0 auto 20px auto', fontSize: '14.5px' }}>
            This career path does not currently define required prerequisite skills in the catalog. 
            You can explore its overview or choose another career to analyze.
          </p>
          {onExploreCareers && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onExploreCareers}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              💼 Explore Other Careers
            </button>
          )}
        </div>
      ) : (
        /* Complete Calculated Gap View */
        <>
          {/* 2. Top Summary Cards: 4 clear metrics */}
          <div className="skillgap-summary-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {/* Card 1: Total Required */}
            <div className="skillgap-summary-card" style={{ borderLeft: '4px solid #89003b', background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)' }}>
              <div className="skillgap-card-icon-bubble" style={{ background: '#fce7f3', color: '#89003b' }}>🎯</div>
              <div className="skillgap-card-info">
                <div className="skillgap-card-label">Required Skills</div>
                <div className="skillgap-card-count">{totalSkillsRequired}</div>
                <div className="skillgap-card-subtext">Unique prerequisites in catalog</div>
              </div>
            </div>

            {/* Card 2: Skills You Have */}
            <div className="skillgap-summary-card card-have">
              <div className="skillgap-card-icon-bubble">✓</div>
              <div className="skillgap-card-info">
                <div className="skillgap-card-label">Skills You Have</div>
                <div className="skillgap-card-count">{strongList.length}</div>
                <div className="skillgap-card-subtext">Meets or exceeds required level</div>
              </div>
            </div>

            {/* Card 3: Skills to Improve */}
            <div className="skillgap-summary-card card-improve">
              <div className="skillgap-card-icon-bubble">⚡</div>
              <div className="skillgap-card-info">
                <div className="skillgap-card-label">Skills to Improve</div>
                <div className="skillgap-card-count">{improveList.length}</div>
                <div className="skillgap-card-subtext">Beginner level needing upgrade</div>
              </div>
            </div>

            {/* Card 4: Skills Not Recorded */}
            <div className="skillgap-summary-card card-missing">
              <div className="skillgap-card-icon-bubble">✕</div>
              <div className="skillgap-card-info">
                <div className="skillgap-card-label">Not in Profile</div>
                <div className="skillgap-card-count">{missingList.length}</div>
                <div className="skillgap-card-subtext">Not yet recorded in your profile</div>
              </div>
            </div>
          </div>

          {/* Readiness & Recommendation Strip */}
          <div className="skillgap-readiness-banner">
            <div className="skillgap-readiness-score-box">
              <div className="skillgap-score-circle">
                <span>{readinessScore}%</span>
              </div>
              <div className="skillgap-score-text">
                <h4>Readiness Match: {gapData.careerTitle}</h4>
                <p>{gapData.overallRecommendation}</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setShowCalculationDetails(!showCalculationDetails)}
                style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '8px' }}
              >
                {showCalculationDetails ? 'Hide Audit Details' : 'ℹ️ How Is This Calculated?'}
              </button>

              {onViewRoadmap && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onViewRoadmap(activeCareerId)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '6px 14px' }}
                >
                  🗺️ View Full Career Roadmap
                </button>
              )}
            </div>
          </div>

          {/* Transparent Calculation & Audit Breakdown Accordion */}
          {showCalculationDetails && (
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '16px 20px',
                marginBottom: '24px',
                fontSize: '13px',
                color: '#334155'
              }}
            >
              <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🔍 Transparent Readiness Calculation Formula</span>
              </div>
              <p style={{ margin: '0 0 8px 0', lineHeight: '1.5' }}>
                {gapData.readinessExplanation}
              </p>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', fontFamily: 'monospace', fontSize: '12px', color: '#7e22ce', marginBottom: '8px' }}>
                Formula: {gapData.calculationFormula}
              </div>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#64748b', fontStyle: 'italic' }}>
                Note: This percentage evaluates catalog prerequisite alignment. Realistic employment readiness also requires hands-on projects, problem solving, and interview preparation.
              </p>
            </div>
          )}

          {/* 3. Priority Recommendations: "What Should You Learn First?" */}
          {prioritySkills.length > 0 && (
            <div className="skillgap-priority-box">
              <h3 className="skillgap-priority-title">🚀 What Should You Learn First?</h3>
              <p className="skillgap-priority-subtitle" style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px 0' }}>
                Top priority skills that will provide the highest boost to your career readiness.
              </p>

              <div className="skillgap-priority-grid">
                {prioritySkills.map((item, idx) => (
                  <div key={item.skillId || idx} className="skillgap-priority-card">
                    <span className="skillgap-priority-badge">#{idx + 1} Priority</span>
                    <h4>{item.skillName}</h4>
                    <p className="skillgap-priority-reason">
                      <strong>Target:</strong> {item.requiredLevel} · {item.reason}
                    </p>
                    <button
                      type="button"
                      className="skillgap-priority-btn"
                      onClick={() => handleResourceClick(item.skillName)}
                    >
                      {item.actionText}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Horizontal Bar Comparison Chart */}
          <div className="skillgap-chart-card">
            <div className="skillgap-chart-header">
              <div>
                <h3>📊 Skill Proficiency Comparison (Your Level vs Required Level)</h3>
                <p>Visual comparison showing your recorded proficiency against role requirements.</p>
              </div>

              <div className="skillgap-chart-legend">
                <div className="legend-item">
                  <span className="legend-dot-user"></span>
                  <span>Your Recorded Level</span>
                </div>
                <div className="legend-item">
                  <span className="legend-dot-req"></span>
                  <span>Required Level</span>
                </div>
              </div>
            </div>

            {/* Scale Markers */}
            <div className="skillgap-chart-scale">
              <span>0% (Not in Profile)</span>
              <span>25% (Beginner)</span>
              <span>50% (Intermediate)</span>
              <span>75% (Advanced)</span>
              <span>100% (Expert)</span>
            </div>

            {/* Chart Rows */}
            <div className="skillgap-chart-rows">
              {allSkills.map((item) => {
                const your = getLevelInfo(item.studentLevel);
                const req = getLevelInfo(item.requiredLevel);
                const isStrong = item.statusKey === 'STRONG';
                const isImprove = item.statusKey === 'IMPROVE';
                const isMissing = item.statusKey === 'NOT_RECORDED';

                return (
                  <div key={item.skillId} className="skillgap-chart-row">
                    <div className="skillgap-row-name-col" title={item.skillName}>
                      <span className="skill-name">{item.skillName}</span>
                      <span className="skill-type">{item.skillType || 'Skill'}</span>
                    </div>

                    <div className="skillgap-row-bars-col">
                      {/* Your Level Bar */}
                      <div className="skillgap-bar-wrap">
                        <div className="skillgap-bar-track" title={`Your Level: ${your.label} (${your.pct}%)`}>
                          <div
                            className="skillgap-bar-fill-user"
                            style={{ width: `${Math.max(your.pct, your.pct === 0 ? 0 : 4)}%` }}
                          ></div>
                        </div>
                        <span className="skillgap-bar-val">
                          {your.pct > 0 ? `${your.label} (${your.pct}%)` : 'Not in Profile (0%)'}
                        </span>
                      </div>

                      {/* Required Level Bar */}
                      <div className="skillgap-bar-wrap">
                        <div className="skillgap-bar-track" title={`Required: ${req.label} (${req.pct}%)`}>
                          <div
                            className="skillgap-bar-fill-req"
                            style={{ width: `${Math.max(req.pct, 4)}%` }}
                          ></div>
                        </div>
                        <span className="skillgap-bar-val">
                          Required: {req.label} ({req.pct}%)
                        </span>
                      </div>
                    </div>

                    {/* Status Indicator */}
                    <div className="skillgap-row-status-col">
                      {isStrong && (
                        <span className="skill-status-tag tag-strong">✓ Strong</span>
                      )}
                      {isImprove && (
                        <span className="skill-status-tag tag-improve">⚠ Needs Upgrade</span>
                      )}
                      {isMissing && (
                        <span className="skill-status-tag tag-missing">✕ Not Recorded</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Skills Breakdown Cards Section with Filter Tabs */}
          <div className="skillgap-list-section">
            <div className="skillgap-list-header">
              <h3>Skills Breakdown & Action Items</h3>

              <div className="skillgap-filter-buttons">
                <button
                  type="button"
                  className={`skillgap-filter-btn ${activeFilter === 'ALL' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('ALL')}
                >
                  All Prerequisites ({totalSkillsRequired})
                </button>
                <button
                  type="button"
                  className={`skillgap-filter-btn ${activeFilter === 'IMPROVE' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('IMPROVE')}
                >
                  ⚠ Needs Upgrade ({improveList.length})
                </button>
                <button
                  type="button"
                  className={`skillgap-filter-btn ${activeFilter === 'NOT_RECORDED' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('NOT_RECORDED')}
                >
                  ✕ Not in Profile ({missingList.length})
                </button>
                <button
                  type="button"
                  className={`skillgap-filter-btn ${activeFilter === 'STRONG' ? 'active' : ''}`}
                  onClick={() => setActiveFilter('STRONG')}
                >
                  ✓ Strong ({strongList.length})
                </button>
              </div>
            </div>

            <div className="skillgap-cards-grid">
              {filteredSkills.map((item) => {
                const your = getLevelInfo(item.studentLevel);
                const req = getLevelInfo(item.requiredLevel);
                const isStrong = item.statusKey === 'STRONG';
                const isImprove = item.statusKey === 'IMPROVE';
                const isMissing = item.statusKey === 'NOT_RECORDED';

                return (
                  <div
                    key={item.skillId}
                    className={`skillgap-action-card ${
                      isStrong ? 'card-state-strong' : isImprove ? 'card-state-improve' : 'card-state-missing'
                    }`}
                  >
                    <div className="skillgap-card-header-row">
                      <span className="skill-type-pill">{item.skillType || 'Skill'}</span>
                      {isStrong && <span className="skill-status-tag tag-strong">✓ Strong</span>}
                      {isImprove && <span className="skill-status-tag tag-improve">⚠ Needs Upgrade</span>}
                      {isMissing && <span className="skill-status-tag tag-missing">✕ Not in Profile</span>}
                    </div>

                    <h4 className="skillgap-card-skill-title">{item.skillName}</h4>

                    <div className="skillgap-card-level-compare">
                      <div className="level-compare-item">
                        <span>Your Recorded Level:</span>
                        <strong style={{ color: your.pct > 0 ? '#1e293b' : '#94a3b8' }}>
                          {your.label} {your.pct > 0 ? `(${your.pct}%)` : ''}
                        </strong>
                      </div>
                      <div className="level-compare-item" style={{ textAlign: 'right' }}>
                        <span>Required Level:</span>
                        <strong style={{ color: '#7e22ce' }}>
                          {req.label} ({req.pct}%)
                        </strong>
                      </div>
                    </div>

                    {item.notes && (
                      <div style={{ fontSize: '11.5px', color: '#64748b', margin: '4px 0 10px 0' }}>
                        {item.notes}
                      </div>
                    )}

                    {isMissing && (
                      <button
                        type="button"
                        className="skillgap-card-action-btn btn-learn-skill"
                        onClick={() => handleResourceClick(item.skillName)}
                      >
                        → Find Learning Resources
                      </button>
                    )}

                    {isImprove && (
                      <button
                        type="button"
                        className="skillgap-card-action-btn btn-improve-skill"
                        onClick={() => handleResourceClick(item.skillName)}
                      >
                        → Upgrade this skill
                      </button>
                    )}

                    {isStrong && (
                      <button
                        type="button"
                        className="skillgap-card-action-btn btn-mastered-skill"
                        onClick={() => handleResourceClick(item.skillName)}
                      >
                        ✓ Strong · Explore Advanced Topics
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. Footer Navigation Bar */}
          <div
            style={{
              marginTop: '32px',
              padding: '20px 24px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', color: '#0f172a' }}>
                Next Steps for {gapData.careerTitle}
              </h4>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                Close your skill gaps step-by-step using curated learning paths and structured milestones.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {onCompleteProfile && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={onCompleteProfile}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  📝 Update Profile Skills
                </button>
              )}
              {onViewRoadmap && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onViewRoadmap(activeCareerId)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  🗺️ View Career Roadmap
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
