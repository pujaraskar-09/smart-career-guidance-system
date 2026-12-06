import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '../config';

export default function RoadmapView({
  studentId,
  token,
  selectedCareerId,
  onSelectCareer,
  onExploreCareers,
  onImproveSkill
}) {
  const [careers, setCareers] = useState([]);
  const [activeCareerId, setActiveCareerId] = useState(selectedCareerId || '');
  const [roadmapSteps, setRoadmapSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completedPhases, setCompletedPhases] = useState({});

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
      fetchRoadmap(activeCareerId);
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
      }
    } catch (err) {
      console.error('Error loading careers for roadmap:', err);
    }
  };

  const fetchRoadmap = async (careerId) => {
    setLoading(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/roadmap/${studentId}/${careerId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const steps = await res.json();
        setRoadmapSteps(steps);

        // Populate initial completed state from backend
        const initialMap = {};
        steps.forEach((s) => {
          if (s.isCompleted || s.status === 'COMPLETED') {
            initialMap[s.phaseNumber] = true;
          }
        });
        setCompletedPhases(initialMap);
      }
    } catch (err) {
      console.error('Error fetching roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCareerChange = (e) => {
    const newId = Number(e.target.value);
    setActiveCareerId(newId);
    if (onSelectCareer) onSelectCareer(newId);
  };

  const togglePhaseCompletion = (phaseNumber) => {
    setCompletedPhases((prev) => ({
      ...prev,
      [phaseNumber]: !prev[phaseNumber]
    }));
  };

  const activeCareerObj = careers.find((c) => Number(c.id) === Number(activeCareerId));
  const totalPhases = roadmapSteps.length || 7;
  const completedCount = Object.values(completedPhases).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / totalPhases) * 100);

  return (
    <div className="module-container">
      {/* Header Banner */}
      <div className="module-header-banner">
        <div>
          <h2 className="module-title">🗺️ Structured 7-Phase Career Roadmap</h2>
          <p className="module-subtitle">
            Progressive curriculum engineered from fundamentals through architecture, cloud deployment, and capstone delivery.
          </p>
        </div>

        {/* Dropdown Selector */}
        <div className="target-selector-wrapper">
          <label htmlFor="roadmap-career-select" className="selector-label">Target Career:</label>
          <select
            id="roadmap-career-select"
            className="career-select-dropdown"
            value={activeCareerId || ''}
            onChange={handleCareerChange}
          >
            {careers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} {selectedCareerId && Number(selectedCareerId) === Number(c.id) ? '(Target)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Progress Metric Banner */}
      <div className="roadmap-summary-card">
        <div className="roadmap-summary-left">
          <h3>Target Role: <span className="text-primary">{activeCareerObj?.title || 'Selected Career'}</span></h3>
          <p className="roadmap-meta-info">
            7 Sequential Phases • {completedCount} of {totalPhases} Phases Completed ({progressPercent}%)
          </p>
          <div className="progress-bar-container" style={{ marginTop: '10px' }}>
            <div
              className="progress-bar-fill fill-green"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        <div className="roadmap-summary-right">
          <div className="badge badge-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
            {progressPercent === 100 ? '🎉 Career Ready!' : progressPercent > 50 ? '⚡ Advanced Phase' : '🌱 Building Foundations'}
          </div>
        </div>
      </div>

      {/* Timeline Steps */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Generating personalized 7-phase curriculum roadmap...</p>
        </div>
      ) : roadmapSteps.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon">🗺️</div>
          <h3>Roadmap unavailable</h3>
          <p>Please select a valid target career to generate the curriculum.</p>
        </div>
      ) : (
        <div className="roadmap-timeline">
          {roadmapSteps.map((step) => {
            const isDone = Boolean(completedPhases[step.phaseNumber]);
            const isCurrent = !isDone && step.status === 'IN_PROGRESS';

            return (
              <div
                key={step.phaseNumber}
                className={`roadmap-step-card ${isDone ? 'step-completed' : ''} ${isCurrent ? 'step-current' : ''}`}
              >
                {/* Step Marker */}
                <div className="step-marker-column">
                  <div
                    className={`step-circle ${isDone ? 'circle-done' : isCurrent ? 'circle-current' : 'circle-upcoming'}`}
                    onClick={() => togglePhaseCompletion(step.phaseNumber)}
                    title="Click to toggle phase completion"
                  >
                    {isDone ? '✓' : step.phaseNumber}
                  </div>
                  <div className="step-connector-line"></div>
                </div>

                {/* Step Body */}
                <div className="step-card-content">
                  <div className="step-card-header">
                    <div>
                      <div className="step-phase-badge">
                        <span>{step.phaseName}</span>
                        <span className="step-duration">⏱️ {step.duration}</span>
                      </div>
                      <h3 className="step-title">{step.title}</h3>
                    </div>

                    <div className="step-status-control">
                      <label className="checkbox-label" title="Mark this phase complete">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => togglePhaseCompletion(step.phaseNumber)}
                        />
                        <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                      </label>
                    </div>
                  </div>

                  <p className="step-description">{step.description}</p>

                  {/* Skills Covered in this Phase */}
                  {step.skillsCovered?.length > 0 && (
                    <div className="step-skills-group">
                      <span className="skills-group-title">Key Competencies:</span>
                      <div className="tags-flex">
                        {step.skillsCovered.map((s, idx) => (
                          <span key={idx} className="skill-tag tag-phase">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Milestone Project */}
                  {step.milestoneProject && (
                    <div className="step-project-box">
                      <span className="project-badge">🎯 Milestone Project</span>
                      <p>{step.milestoneProject}</p>
                    </div>
                  )}

                  {/* Recommended Resources */}
                  {step.recommendedResources?.length > 0 && (
                    <div className="step-resources-accordion">
                      <span className="resources-group-title">Curated Learning Links:</span>
                      <div className="step-resources-list">
                        {step.recommendedResources.map((res) => (
                          <a
                            key={res.id}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="step-resource-link"
                          >
                            <span className="link-icon">🔗</span>
                            <span className="link-title">{res.title}</span>
                            <span className="badge badge-provider-sm">{res.provider}</span>
                            <span className="link-arrow">↗</span>
                          </a>
                        ))}
                      </div>
                    </div>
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
