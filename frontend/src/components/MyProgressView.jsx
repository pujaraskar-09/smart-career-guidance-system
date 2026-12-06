import React, { useState } from "react";

export default function MyProgressView({
  profile,
  assessmentData,
  progressGapData,
  selectedCareerId,
  isProgressLoading,
  progressError,
  onRetry,
  onNavigateSection,
}) {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  // 1. Profile Completion (0 - 100)
  const profileScore = profile?.calculatedScore ?? (profile ? 75 : 0);

  // 2. Real Assessment Data
  const hasAssessment = Boolean(
    assessmentData &&
    assessmentData.overallScore !== undefined &&
    assessmentData.overallScore !== null
  );
  const overallAssessmentScore = hasAssessment ? assessmentData.overallScore : null;
  const techScore = hasAssessment ? (assessmentData.technicalScore ?? 0) : null;
  const psScore = hasAssessment ? (assessmentData.problemSolvingScore ?? 0) : null;
  const commScore = hasAssessment ? (assessmentData.communicationScore ?? 0) : null;
  const intScore = hasAssessment ? (assessmentData.interestScore ?? 0) : null;

  // 3. Real Skills Breakdown
  const skillsList = Array.isArray(profile?.skillsList) ? profile.skillsList : [];
  const hasSkills = skillsList.length > 0;

  const skillsStrong = skillsList.filter((s) =>
    ["ADVANCED", "EXPERT"].includes((s.level || "").toUpperCase())
  );
  const skillsImproving = skillsList.filter((s) =>
    ["BEGINNER", "INTERMEDIATE"].includes((s.level || "").toUpperCase()) || !s.level
  );
  const skillsMissing = Array.isArray(progressGapData?.missingSkills)
    ? progressGapData.missingSkills
    : [];

  const totalSkillMetrics = skillsStrong.length + skillsImproving.length + skillsMissing.length;

  // 4. Real Career Readiness
  const hasReadiness = Boolean(
    progressGapData &&
    progressGapData.readinessPercentage !== undefined &&
    progressGapData.readinessPercentage !== null
  );
  const readinessScore = hasReadiness
    ? progressGapData.readinessPercentage
    : hasAssessment
    ? assessmentData.overallScore
    : null;

  // 5. Overall Career Preparation Progress (Deterministic from real state)
  const hasAnyData = profileScore > 0 || hasAssessment || hasSkills || selectedCareerId;
  const profileWeight = (profileScore / 100) * 25;
  const skillsWeight = hasSkills ? Math.min(25, (skillsList.length / 5) * 25) : 0;
  const assessWeight = hasAssessment ? ((overallAssessmentScore || 0) / 100) * 25 : 0;
  const readinessWeight = readinessScore !== null ? (readinessScore / 100) * 25 : (selectedCareerId ? 10 : 0);

  const overallProgress = hasAnyData
    ? Math.min(100, Math.round(profileWeight + skillsWeight + assessWeight + readinessWeight))
    : 0;

  // Donut chart circle math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * overallProgress) / 100;

  // Assessment Dimensions & Donut Slices Math
  const assessDimensions = [
    {
      id: "tech",
      name: "Technical Aptitude",
      shortLabel: "Technical",
      score: techScore !== null ? techScore : 0,
      color: "#2563eb",
      bgColor: "rgba(37, 99, 235, 0.08)",
      icon: "💻",
      desc: "Core concepts & technical reasoning",
    },
    {
      id: "ps",
      name: "Problem Solving",
      shortLabel: "Problem Solving",
      score: psScore !== null ? psScore : 0,
      color: "#8b5cf6",
      bgColor: "rgba(139, 92, 246, 0.08)",
      icon: "🧩",
      desc: "Logic, algorithms & analytical thinking",
    },
    {
      id: "comm",
      name: "Communication",
      shortLabel: "Communication",
      score: commScore !== null ? commScore : 0,
      color: "#ec4899",
      bgColor: "rgba(236, 72, 153, 0.08)",
      icon: "🗣️",
      desc: "Team collaboration & stakeholder fit",
    },
    {
      id: "int",
      name: "Interest & Motivation",
      shortLabel: "Interest & Motivation",
      score: intScore !== null ? intScore : 0,
      color: "#10b981",
      bgColor: "rgba(16, 185, 129, 0.08)",
      icon: "🎯",
      desc: "Career alignment & drive to excel",
    },
  ];

  const assessSegments = hasAssessment
    ? assessDimensions.map((d) => ({
        label: d.name,
        shortLabel: d.shortLabel,
        val: d.score > 0 ? d.score : 25,
        color: d.color,
        pct: d.score,
        icon: d.icon,
      }))
    : [];
  const assessTotalVal = assessSegments.reduce((acc, s) => acc + s.val, 0) || 1;

  // Skills Distribution Math
  const strongPct = totalSkillMetrics > 0 ? Math.round((skillsStrong.length / totalSkillMetrics) * 100) : 0;
  const improvingPct = totalSkillMetrics > 0 ? Math.round((skillsImproving.length / totalSkillMetrics) * 100) : 0;
  const missingPct = totalSkillMetrics > 0 ? Math.round((skillsMissing.length / totalSkillMetrics) * 100) : 0;

  // Readiness Pillars (Real values)
  const readinessPillars = [
    {
      title: "Technical Skills",
      desc: "Core programming languages & system competencies",
      score: techScore !== null ? techScore : (skillsStrong.length > 0 ? 70 : skillsList.length > 0 ? 45 : null),
      color: "#3b82f6",
      icon: "💻",
    },
    {
      title: "Problem Solving & Logic",
      desc: "Algorithmic thinking & assessment performance",
      score: psScore !== null ? psScore : (hasAssessment ? overallAssessmentScore : null),
      color: "#8b5cf6",
      icon: "🧩",
    },
    {
      title: "Communication & Soft Skills",
      desc: "Behavioral readiness & professional presentation",
      score: commScore !== null ? commScore : (profile?.interests ? 75 : null),
      color: "#10b981",
      icon: "🗣️",
    },
    {
      title: "Role Alignment & Readiness",
      desc: "Target career benchmark comparison & profile completeness",
      score: readinessScore !== null ? readinessScore : (profileScore >= 70 ? profileScore : null),
      color: "#f59e0b",
      icon: "🎯",
    },
  ];

  return (
    <div className="progress-dashboard-container">
      {/* HEADER BANNER */}
      <div className="progress-page-header">
        <div className="progress-page-title-wrap">
          <div className="progress-header-badge">REAL-TIME VISUAL ANALYTICS</div>
          <h2 className="progress-page-title">📊 My Progress</h2>
          <p className="progress-page-subtitle">
            Detailed visual progress of your career preparation, assessments, skills development, and placement readiness.
          </p>
        </div>

        {hasAnyData && (
          <div className="progress-header-stats-pill">
            <div className="stat-pill-item">
              <span className="stat-pill-num">{overallProgress}%</span>
              <span className="stat-pill-label">Overall Progress</span>
            </div>
            <div className="stat-pill-divider" />
            <div className="stat-pill-item">
              <span className="stat-pill-num">{skillsList.length}</span>
              <span className="stat-pill-label">Skills Tracked</span>
            </div>
          </div>
        )}
      </div>

      {/* LOADING & ERROR STATES */}
      {isProgressLoading && (
        <div className="progress-loading-banner">
          <span className="progress-spinner" aria-hidden="true"></span>
          <span>Refreshing your latest career progress records...</span>
        </div>
      )}

      {progressError && (
        <div className="progress-error-card">
          <span>⚠️ {progressError}</span>
          {onRetry && (
            <button type="button" className="progress-retry-btn" onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      )}

      {/* SECTION 1: OVERALL CAREER PROGRESS */}
      <div className="progress-grid-2col" style={{ marginBottom: "24px" }}>
        {/* DONUT CARD */}
        <section className="card progress-card progress-donut-card">
          <div className="progress-card-header">
            <div>
              <h3 className="progress-card-title">🎯 Overall Career Preparation</h3>
              <p className="progress-card-subtitle">Aggregated milestone completion</p>
            </div>
            {hasAnyData && (
              <span className="progress-status-pill active">
                {overallProgress >= 75 ? "Career Ready" : overallProgress >= 50 ? "In Progress" : "Starting Journey"}
              </span>
            )}
          </div>

          {hasAnyData ? (
            <div className="progress-donut-wrapper">
              <svg
                className="progress-donut-svg"
                viewBox="0 0 140 140"
                aria-label={`Overall progress: ${overallProgress}%`}
                role="img"
              >
                <circle className="progress-donut-bg" cx="70" cy="70" r={radius} />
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
                <span className="progress-donut-sub">Preparation</span>
              </div>
            </div>
          ) : (
            <div className="progress-empty-state-mini">
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>🚀</div>
              <p style={{ margin: 0, fontWeight: "600", color: "var(--text-secondary)" }}>
                No progress data available yet.
              </p>
              <p style={{ margin: "4px 0 12px 0", fontSize: "12px", color: "var(--text-muted)" }}>
                Complete your profile and take your first Career Assessment to visualize preparation metrics.
              </p>
              <button
                type="button"
                className="progress-action-btn"
                onClick={() => onNavigateSection && onNavigateSection("profile")}
              >
                Start Profile Setup →
              </button>
            </div>
          )}

          {hasAnyData && (
            <p className="progress-donut-caption">
              {overallProgress >= 75
                ? "🌟 Excellent work! Your profile, skills, and assessment scores reflect high placement readiness."
                : overallProgress >= 45
                ? "📈 Strong momentum! Continue closing identified skill gaps and practicing assessments."
                : "🚀 Good start! Complete pending profile steps and assessments to accelerate your score."}
            </p>
          )}
        </section>

        {/* MILESTONES SUMMARY LIST */}
        <section className="card progress-card">
          <div className="progress-card-header">
            <div>
              <h3 className="progress-card-title">📈 Preparation Breakdown</h3>
              <p className="progress-card-subtitle">Real metrics driving your progress</p>
            </div>
          </div>

          <div className="progress-summary-list">
            {/* Profile Metric */}
            <div className="progress-summary-item">
              <div className="progress-summary-header">
                <span className="progress-summary-label">👤 Profile Completeness</span>
                <span className="progress-summary-value">{profileScore}%</span>
              </div>
              <div className="progress-summary-bar-bg">
                <div className="progress-summary-bar-fill fill-profile" style={{ width: `${profileScore}%` }} />
              </div>
            </div>

            {/* Assessment Metric */}
            <div className="progress-summary-item">
              <div className="progress-summary-header">
                <span className="progress-summary-label">📝 Career Assessment</span>
                <span className={`progress-summary-value ${!hasAssessment ? "is-pending" : ""}`}>
                  {hasAssessment ? `${overallAssessmentScore}%` : "Pending"}
                </span>
              </div>
              <div className="progress-summary-bar-bg">
                <div
                  className="progress-summary-bar-fill fill-assessment"
                  style={{ width: `${hasAssessment ? overallAssessmentScore : 0}%` }}
                />
              </div>
            </div>

            {/* Skills Tracked */}
            <div className="progress-summary-item">
              <div className="progress-summary-header">
                <span className="progress-summary-label">💡 Skills Tracked</span>
                <span className={`progress-summary-value ${!hasSkills ? "is-pending" : ""}`}>
                  {hasSkills ? `${skillsList.length} Skills Recorded` : "None recorded"}
                </span>
              </div>
              <div className="progress-summary-bar-bg">
                <div
                  className="progress-summary-bar-fill fill-skills"
                  style={{ width: `${Math.min(100, (skillsList.length / 5) * 100)}%` }}
                />
              </div>
            </div>

            {/* Career Readiness */}
            <div className="progress-summary-item">
              <div className="progress-summary-header">
                <span className="progress-summary-label">🏆 Target Career Readiness</span>
                <span className={`progress-summary-value ${readinessScore === null ? "is-pending" : ""}`}>
                  {readinessScore !== null ? `${readinessScore}%` : "Pending Selection"}
                </span>
              </div>
              <div className="progress-summary-bar-bg">
                <div
                  className="progress-summary-bar-fill fill-readiness"
                  style={{ width: `${readinessScore !== null ? readinessScore : 0}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 2: ASSESSMENT PROGRESS */}
      <section className="card progress-card" style={{ marginBottom: "24px" }}>
        <div className="progress-card-header">
          <div>
            <h3 className="progress-card-title">📝 Career Assessment Progress</h3>
            <p className="progress-card-subtitle">
              Evaluation of core technical, problem-solving, and professional traits
            </p>
          </div>
          {hasAssessment ? (
            <span className="progress-badge" style={{ background: "#eff6ff", color: "#2563eb", borderColor: "#bfdbfe" }}>
              1 Assessment Completed
            </span>
          ) : (
            <button
              type="button"
              className="progress-action-btn"
              style={{ padding: "6px 14px", fontSize: "12px" }}
              onClick={() => onNavigateSection && onNavigateSection("assessment")}
            >
              Take Assessment →
            </button>
          )}
        </div>

        {hasAssessment ? (
          <div className="assessment-progress-layout">
            {/* Left section — Overall Progress */}
            <div className="assessment-chart-column">
              <div className="assessment-chart-heading">
                <span className="assessment-chart-title">Overall Score</span>
                <span className="assessment-chart-status-pill">
                  {overallAssessmentScore >= 75 ? "Proficient" : overallAssessmentScore >= 50 ? "Competent" : "Developing"}
                </span>
              </div>

              <div className="assessment-svg-wrap">
                <svg
                  viewBox="0 0 160 160"
                  className="assessment-pie-svg"
                  role="img"
                  aria-label={`Overall Assessment Score: ${overallAssessmentScore}%`}
                >
                  {(() => {
                    let cumulativeAngle = 0;
                    return assessSegments.map((seg, i) => {
                      const sliceAngle = Math.min(359.9, (seg.val / assessTotalVal) * 360);
                      const startAngle = cumulativeAngle;
                      cumulativeAngle += sliceAngle;

                      // Convert polar to cartesian
                      const x1 = 80 + 55 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                      const y1 = 80 + 55 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                      const x2 = 80 + 55 * Math.cos((Math.PI * (startAngle + sliceAngle - 90)) / 180);
                      const y2 = 80 + 55 * Math.sin((Math.PI * (startAngle + sliceAngle - 90)) / 180);
                      const largeArc = sliceAngle > 180 ? 1 : 0;

                      const d = `M 80 80 L ${x1} ${y1} A 55 55 0 ${largeArc} 1 ${x2} ${y2} Z`;

                      return (
                        <path
                          key={seg.label}
                          d={d}
                          fill={seg.color}
                          opacity={hoveredSegment === null || hoveredSegment === i ? 0.95 : 0.35}
                          stroke="#ffffff"
                          strokeWidth="2.5"
                          onMouseEnter={() => setHoveredSegment(i)}
                          onMouseLeave={() => setHoveredSegment(null)}
                          style={{ transition: "opacity 0.2s, transform 0.2s", cursor: "pointer" }}
                        />
                      );
                    });
                  })()}
                  <circle cx="80" cy="80" r="36" className="assessment-donut-center" />
                  <text x="80" y="77" className="assessment-donut-score-text">
                    {overallAssessmentScore}%
                  </text>
                  <text x="80" y="93" className="assessment-donut-sub-text">
                    OVERALL
                  </text>
                </svg>
              </div>

              {/* Chart Legend neatly below chart */}
              <div className="assessment-legend">
                {assessSegments.map((seg, i) => (
                  <div
                    key={seg.label}
                    className={`assessment-legend-item ${hoveredSegment === i ? "is-active" : ""}`}
                    onMouseEnter={() => setHoveredSegment(i)}
                    onMouseLeave={() => setHoveredSegment(null)}
                  >
                    <div className="assessment-legend-left">
                      <span className="legend-color-dot" style={{ backgroundColor: seg.color }} />
                      <span className="legend-label" title={seg.label}>
                        {seg.label}
                      </span>
                    </div>
                    <strong className="legend-val">{seg.pct}%</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Right section — Assessment Dimensions (Consistent 2x2 Grid) */}
            <div className="assessment-metrics-grid">
              {assessDimensions.map((dim, i) => (
                <div
                  key={dim.id}
                  className={`assessment-metric-card ${hoveredSegment === i ? "is-hovered" : ""}`}
                  onMouseEnter={() => setHoveredSegment(i)}
                  onMouseLeave={() => setHoveredSegment(null)}
                >
                  <div className="assess-icon-area" style={{ backgroundColor: dim.bgColor, color: dim.color }}>
                    <span className="assess-icon">{dim.icon}</span>
                  </div>
                  <div className="assess-metric-info">
                    <div className="assess-metric-top-row">
                      <span className="assess-metric-label">{dim.name}</span>
                      <span className="assess-metric-pill" style={{ color: dim.color, backgroundColor: dim.bgColor }}>
                        {dim.score >= 75 ? "Strong" : dim.score >= 50 ? "Proficient" : "Developing"}
                      </span>
                    </div>
                    <div className="assess-metric-value">{dim.score}%</div>
                    <p className="assess-metric-sub">{dim.desc}</p>
                    <div className="assess-metric-progress-track">
                      <div
                        className="assess-metric-progress-fill"
                        style={{ width: `${Math.max(4, dim.score)}%`, backgroundColor: dim.color }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="progress-empty-state-box">
            <div className="empty-icon">📝</div>
            <h4>No assessment progress recorded yet</h4>
            <p>
              Take your comprehensive 15-question career assessment to evaluate your technical competencies, problem-solving abilities, and communication traits.
            </p>
            <button
              type="button"
              className="progress-action-btn"
              onClick={() => onNavigateSection && onNavigateSection("assessment")}
            >
              Start Career Assessment →
            </button>
          </div>
        )}
      </section>

      {/* SECTION 3: SKILLS PROGRESS & DISTRIBUTION */}
      <section className="card progress-card" style={{ marginBottom: "24px" }}>
        <div className="progress-card-header">
          <div>
            <h3 className="progress-card-title">💡 Skills Progress & Distribution</h3>
            <p className="progress-card-subtitle">
              Breakdown of your verified skills, areas for improvement, and target career requirements
            </p>
          </div>
          {hasSkills && (
            <button
              type="button"
              className="progress-link-btn"
              onClick={() => onNavigateSection && onNavigateSection("skills")}
            >
              View Skill Gap Analysis →
            </button>
          )}
        </div>

        {hasSkills ? (
          <div>
            {/* Distribution Summary Bar */}
            <div className="skills-dist-bar-container">
              <div className="skills-dist-header">
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#334155" }}>
                  Skill Competency Profile
                </span>
                <span style={{ fontSize: "12px", color: "#64748b" }}>
                  {skillsList.length} Profile Skills • {skillsMissing.length} Missing for Target Role
                </span>
              </div>

              <div className="skills-segmented-bar">
                {strongPct > 0 && (
                  <div
                    className="skill-seg seg-strong"
                    style={{ width: `${strongPct}%` }}
                    title={`Skills Strong: ${skillsStrong.length} (${strongPct}%)`}
                  >
                    {strongPct >= 15 && `Strong (${skillsStrong.length})`}
                  </div>
                )}
                {improvingPct > 0 && (
                  <div
                    className="skill-seg seg-improving"
                    style={{ width: `${improvingPct}%` }}
                    title={`Skills Improving: ${skillsImproving.length} (${improvingPct}%)`}
                  >
                    {improvingPct >= 15 && `Improving (${skillsImproving.length})`}
                  </div>
                )}
                {missingPct > 0 && (
                  <div
                    className="skill-seg seg-missing"
                    style={{ width: `${missingPct}%` }}
                    title={`Skills Missing: ${skillsMissing.length} (${missingPct}%)`}
                  >
                    {missingPct >= 15 && `Missing (${skillsMissing.length})`}
                  </div>
                )}
              </div>

              {/* Pills Legend */}
              <div className="skills-legend-row">
                <div className="skills-legend-pill">
                  <span className="dot dot-strong" />
                  <strong>Skills Strong ({skillsStrong.length})</strong>
                  <small>Advanced / Expert</small>
                </div>
                <div className="skills-legend-pill">
                  <span className="dot dot-improving" />
                  <strong>Skills Improving ({skillsImproving.length})</strong>
                  <small>Intermediate / Beginner</small>
                </div>
                <div className="skills-legend-pill">
                  <span className="dot dot-missing" />
                  <strong>Skills Missing ({skillsMissing.length})</strong>
                  <small>Recommended for Target Role</small>
                </div>
              </div>
            </div>

            {/* Detailed Skills Lists (3 columns) */}
            <div className="skills-columns-grid">
              {/* Strong Column */}
              <div className="skills-column-card">
                <div className="col-header col-strong">
                  <span>✓</span>
                  <h4>Skills Strong</h4>
                  <span className="col-count">{skillsStrong.length}</span>
                </div>
                <div className="col-body">
                  {skillsStrong.length > 0 ? (
                    skillsStrong.map((s, idx) => (
                      <div key={s.id || idx} className="skill-chip chip-strong">
                        <span className="chip-name">{s.name}</span>
                        <span className="chip-level">{s.level || "ADVANCED"}</span>
                      </div>
                    ))
                  ) : (
                    <p className="col-empty">No skills marked as Advanced or Expert yet.</p>
                  )}
                </div>
              </div>

              {/* Improving Column */}
              <div className="skills-column-card">
                <div className="col-header col-improving">
                  <span>📈</span>
                  <h4>Skills Improving</h4>
                  <span className="col-count">{skillsImproving.length}</span>
                </div>
                <div className="col-body">
                  {skillsImproving.length > 0 ? (
                    skillsImproving.map((s, idx) => (
                      <div key={s.id || idx} className="skill-chip chip-improving">
                        <span className="chip-name">{s.name}</span>
                        <span className="chip-level">{s.level || "INTERMEDIATE"}</span>
                      </div>
                    ))
                  ) : (
                    <p className="col-empty">All tracked skills are at Advanced level.</p>
                  )}
                </div>
              </div>

              {/* Missing Column */}
              <div className="skills-column-card">
                <div className="col-header col-missing">
                  <span>🎯</span>
                  <h4>Skills to Acquire</h4>
                  <span className="col-count">{skillsMissing.length}</span>
                </div>
                <div className="col-body">
                  {skillsMissing.length > 0 ? (
                    skillsMissing.map((s, idx) => (
                      <div key={s.skillId || idx} className="skill-chip chip-missing">
                        <span className="chip-name">{s.skillName || s}</span>
                        <span className="chip-level">Recommended</span>
                      </div>
                    ))
                  ) : (
                    <p className="col-empty">
                      {selectedCareerId
                        ? "🎉 Zero missing skills! Your profile satisfies target role requirements."
                        : "Select a target career to view required skills."}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="progress-empty-state-box">
            <div className="empty-icon">💡</div>
            <h4>No skills added to profile yet</h4>
            <p>
              Add your programming languages, web frameworks, databases, and engineering tools in your Profile to visualize your skill development.
            </p>
            <button
              type="button"
              className="progress-action-btn"
              onClick={() => onNavigateSection && onNavigateSection("profile")}
            >
              + Add Skills to Profile
            </button>
          </div>
        )}
      </section>

      {/* SECTION 4: CAREER READINESS */}
      <section className="card progress-card" style={{ marginBottom: "24px" }}>
        <div className="progress-card-header">
          <div>
            <h3 className="progress-card-title">🏆 Career Readiness Pillars</h3>
            <p className="progress-card-subtitle">
              Holistic assessment of technical, interview, communication, and professional benchmarks
            </p>
          </div>
          {readinessScore !== null && (
            <span className="progress-badge" style={{ background: "#ecfdf5", color: "#059669", borderColor: "#a7f3d0" }}>
              {readinessScore}% Aggregate Readiness
            </span>
          )}
        </div>

        <div className="readiness-pillars-grid">
          {readinessPillars.map((pillar) => {
            const hasScore = pillar.score !== null;
            return (
              <div key={pillar.title} className="readiness-pillar-card">
                <div className="pillar-header">
                  <span className="pillar-icon">{pillar.icon}</span>
                  <div>
                    <h4 className="pillar-title">{pillar.title}</h4>
                    <p className="pillar-desc">{pillar.desc}</p>
                  </div>
                </div>

                <div className="pillar-metric-row">
                  <div className="pillar-bar-bg">
                    <div
                      className="pillar-bar-fill"
                      style={{
                        width: `${hasScore ? pillar.score : 0}%`,
                        backgroundColor: pillar.color,
                      }}
                    />
                  </div>
                  <span className="pillar-score-text" style={{ color: hasScore ? pillar.color : "#94a3b8" }}>
                    {hasScore ? `${pillar.score}%` : "Pending"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: ACTION GUIDANCE */}
      <div className="progress-next-action-card card" style={{ padding: "24px" }}>
        <div className="next-action-content">
          <div className="next-action-badge">RECOMMENDED NEXT STEP</div>
          <h3 className="next-action-title">
            {!hasAssessment
              ? "Take the Career Assessment"
              : skillsList.length < 3
              ? "Record More Technical Skills"
              : !selectedCareerId
              ? "Explore Recommendations & Pick a Target Role"
              : "Review Learning Resources & Practice Questions"}
          </h3>
          <p className="next-action-desc">
            {!hasAssessment
              ? "Complete your standardized assessment to unlock personalized recommendations and match scores."
              : skillsList.length < 3
              ? "Add all your known programming languages, frameworks, and developer tools to evaluate placement eligibility."
              : !selectedCareerId
              ? "Select your desired career milestone to unlock tailored skill gap analysis and step-by-step roadmaps."
              : "Access curated YouTube courses, practice questions on LeetCode & HackerRank, and interactive sandboxes."}
          </p>
          <button
            type="button"
            className="progress-action-btn"
            style={{ marginTop: "12px" }}
            onClick={() => {
              if (!hasAssessment) {
                onNavigateSection && onNavigateSection("assessment");
              } else if (skillsList.length < 3) {
                onNavigateSection && onNavigateSection("profile");
              } else if (!selectedCareerId) {
                onNavigateSection && onNavigateSection("recommendation");
              } else {
                onNavigateSection && onNavigateSection("resources");
              }
            }}
          >
            {!hasAssessment
              ? "Start Assessment →"
              : skillsList.length < 3
              ? "Go to Profile →"
              : !selectedCareerId
              ? "Explore Careers →"
              : "Open Learning Resources →"}
          </button>
        </div>
      </div>
    </div>
  );
}
