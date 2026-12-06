import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '../config';

export default function CareersExplorer({
  studentId,
  token,
  selectedCareerId,
  onSelectCareer,
  onViewSkillGap,
  onViewRoadmap,
  onViewRecommendations,
  onViewResources
}) {
  const [careers, setCareers] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailModalCareer, setDetailModalCareer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [actionErrorMsg, setActionErrorMsg] = useState('');

  const SECTORS_LIST = [
    'ALL',
    'Software Engineering & Development',
    'Cloud Computing & DevOps',
    'Data Science & Artificial Intelligence',
    'Cybersecurity & Information Assurance',
    'IT Infrastructure & Systems Administration',
    'Quality Assurance & Testing',
    'UI/UX & Product Design',
    'Emerging Tech & Management'
  ];

  const SECTOR_ICONS = {
    'ALL': '🌐',
    'Software Engineering & Development': '💻',
    'Cloud Computing & DevOps': '☁️',
    'Data Science & Artificial Intelligence': '🧠',
    'Cybersecurity & Information Assurance': '🛡️',
    'IT Infrastructure & Systems Administration': '🖥️',
    'Quality Assurance & Testing': '🧪',
    'UI/UX & Product Design': '🎨',
    'Emerging Tech & Management': '🚀'
  };

  useEffect(() => {
    fetchCareers();
  }, [selectedSector, searchQuery]);

  const fetchCareers = async () => {
    setLoading(true);
    setFetchError('');
    try {
      let url = `${getApiBaseUrl()}/api/careers`;
      const params = new URLSearchParams();
      if (selectedSector && selectedSector !== 'ALL') {
        params.append('sector', selectedSector);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }
      if (params.toString()) {
        url += '?' + params.toString();
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setCareers(Array.isArray(data) ? data : []);
      } else {
        const errData = await res.json().catch(() => ({}));
        setFetchError(errData.message || 'Unable to load careers catalog at this time.');
      }
    } catch (err) {
      console.error('Error fetching careers:', err);
      setFetchError('Network error: Unable to connect to career services.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (careerId) => {
    setDetailLoading(careerId);
    setActionErrorMsg('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/careers/${careerId}`);
      if (res.ok) {
        const data = await res.json();
        setDetailModalCareer(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        setActionErrorMsg(errData.message || 'Unable to load details for this career.');
        setTimeout(() => setActionErrorMsg(''), 4000);
      }
    } catch (err) {
      console.error('Error loading career details:', err);
      setActionErrorMsg('Network error: Unable to load career details.');
      setTimeout(() => setActionErrorMsg(''), 4000);
    } finally {
      setDetailLoading(null);
    }
  };

  const handleSetTarget = async (careerId, careerTitle) => {
    setActionErrorMsg('');
    setActionSuccessMsg('');
    try {
      if (onSelectCareer) {
        await onSelectCareer(careerId);
        setActionSuccessMsg(`🎯 "${careerTitle}" is now your active target career!`);
        setTimeout(() => setActionSuccessMsg(''), 4000);
      }
    } catch (err) {
      setActionErrorMsg(err.message || 'Failed to update target career on server. Please try again.');
      setTimeout(() => setActionErrorMsg(''), 5000);
    }
  };

  return (
    <div className="module-container">
      {/* Header Banner */}
      <div className="module-header-banner">
        <div>
          <h2 className="module-title">💼 Explore IT Careers & Specializations</h2>
          <p className="module-subtitle">
            Browse structured IT careers across 8 major industry sectors with comprehensive skill requirements, technology stacks, salary trends, and learning paths.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {onViewRecommendations && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={onViewRecommendations}
            >
              🎯 AI Recommendations
            </button>
          )}
          {onViewResources && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={onViewResources}
            >
              📚 Learning Resources
            </button>
          )}
        </div>
      </div>

      {actionSuccessMsg && (
        <div className="banner-alert banner-success" role="alert">
          <span>✅</span>
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {actionErrorMsg && (
        <div className="banner-alert banner-danger" role="alert">
          <span>❌</span>
          <span>{actionErrorMsg}</span>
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
            onClick={fetchCareers}
          >
            🔄 Retry
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="filter-card">
        <div className="filter-search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="filter-search-input"
            placeholder="Search careers, technologies, domains, or skills (e.g. React, DevOps, Cloud)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="filter-clear-btn"
              onClick={() => setSearchQuery('')}
            >
              ✕
            </button>
          )}
        </div>

        {/* Sector Pills */}
        <div className="sector-pills-container">
          {SECTORS_LIST.map((sec) => (
            <button
              key={sec}
              type="button"
              className={`sector-pill ${selectedSector === sec ? 'active' : ''}`}
              onClick={() => setSelectedSector(sec)}
            >
              <span className="sector-icon">{SECTOR_ICONS[sec] || '💼'}</span>
              <span className="sector-label">{sec === 'ALL' ? 'All Sectors' : sec}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Careers Grid */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading IT careers catalog...</p>
        </div>
      ) : fetchError ? null : careers.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon">🔍</div>
          <h3>No careers matched your search</h3>
          <p>Try clearing your search query or selecting a different IT sector.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => { setSelectedSector('ALL'); setSearchQuery(''); }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="careers-grid">
          {careers.map((c) => {
            const isTarget = selectedCareerId && Number(selectedCareerId) === Number(c.id);
            return (
              <div key={c.id} className={`career-card ${isTarget ? 'is-target-card' : ''}`}>
                {isTarget && (
                  <div className="target-career-ribbon">
                    <span>⭐ TARGET CAREER</span>
                  </div>
                )}

                <div className="career-card-header">
                  <div className="domain-badge-wrapper">
                    <span className="domain-pill">{c.domain || 'Software Engineering'}</span>
                    <span className="sector-sub">{c.sector || 'General IT'}</span>
                  </div>
                  <h3 className="career-card-title">{c.title}</h3>
                </div>

                <p className="career-card-desc">{c.description}</p>

                <div className="career-card-meta">
                  <div className="meta-item">
                    <span className="meta-icon">⏳</span>
                    <span className="meta-text">{c.experienceLevel || '0 - 3 Years'}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-icon">💰</span>
                    <span className="meta-text">{c.salaryRange || '₹6,00,000+ / yr'}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-icon">⚡</span>
                    <span className="meta-text">{c.skillCount || 8} Key Skills</span>
                  </div>
                </div>

                <div className="career-card-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={detailLoading === c.id}
                    onClick={() => handleOpenDetail(c.id)}
                  >
                    {detailLoading === c.id ? 'Loading...' : 'View Details'}
                  </button>

                  {isTarget ? (
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      disabled
                    >
                      ✓ Selected Target
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSetTarget(c.id, c.title)}
                    >
                      Set as Target
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      if (onSelectCareer) onSelectCareer(c.id);
                      if (onViewSkillGap) onViewSkillGap(c.id);
                    }}
                    title="Analyze your skill gap for this career"
                  >
                    Skill Gap
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CAREER DETAILS MODAL */}
      {detailModalCareer && (
        <div className="modal-backdrop" onClick={() => setDetailModalCareer(null)}>
          <div className="modal-box modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="badge badge-primary">{detailModalCareer.sector}</span>
                <span className="badge badge-neutral" style={{ marginLeft: '8px' }}>{detailModalCareer.domain}</span>
                <h2 className="modal-title" style={{ marginTop: '8px' }}>{detailModalCareer.title}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDetailModalCareer(null)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {/* Quick Summary Strip */}
              <div className="modal-quick-stats">
                <div className="quick-stat-box">
                  <small>Experience Level</small>
                  <strong>{detailModalCareer.experienceLevel || '0 - 3 Years'}</strong>
                </div>
                <div className="quick-stat-box">
                  <small>Salary Spectrum</small>
                  <strong className="text-success">{detailModalCareer.salaryRange || '₹6,00,000 - ₹18,00,000 / yr'}</strong>
                </div>
                <div className="quick-stat-box">
                  <small>Common Job Titles</small>
                  <span>{detailModalCareer.commonJobTitles || detailModalCareer.title}</span>
                </div>
              </div>

              {/* What They Do */}
              <div className="detail-section">
                <h4 className="detail-section-title">📌 What They Do</h4>
                <p className="detail-section-text">{detailModalCareer.whatTheyDo || detailModalCareer.description}</p>
              </div>

              {/* Categorized Skills Grid */}
              <div className="detail-section">
                <h4 className="detail-section-title">🛠️ Technology & Skill Stack</h4>
                
                {/* Languages */}
                {detailModalCareer.languages?.length > 0 && (
                  <div className="skill-category-group">
                    <div className="category-group-header">
                      <span className="group-icon">🔤</span>
                      <strong>Languages & Syntax</strong>
                    </div>
                    <div className="tags-flex">
                      {detailModalCareer.languages.map((s) => (
                        <span key={s.skillId} className="skill-tag tag-language">
                          {s.name} <small>({s.requiredLevel})</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Frameworks */}
                {detailModalCareer.frameworks?.length > 0 && (
                  <div className="skill-category-group">
                    <div className="category-group-header">
                      <span className="group-icon">🧩</span>
                      <strong>Frameworks & Libraries</strong>
                    </div>
                    <div className="tags-flex">
                      {detailModalCareer.frameworks.map((s) => (
                        <span key={s.skillId} className="skill-tag tag-framework">
                          {s.name} <small>({s.requiredLevel})</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Databases */}
                {detailModalCareer.databases?.length > 0 && (
                  <div className="skill-category-group">
                    <div className="category-group-header">
                      <span className="group-icon">🗄️</span>
                      <strong>Databases & Storage</strong>
                    </div>
                    <div className="tags-flex">
                      {detailModalCareer.databases.map((s) => (
                        <span key={s.skillId} className="skill-tag tag-database">
                          {s.name} <small>({s.requiredLevel})</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tools, Cloud & DevOps */}
                {(detailModalCareer.tools?.length > 0 || detailModalCareer.deployment?.length > 0 || detailModalCareer.cloudAndPlatforms?.length > 0) && (
                  <div className="skill-category-group">
                    <div className="category-group-header">
                      <span className="group-icon">⚙️</span>
                      <strong>Tools, Cloud & Deployment</strong>
                    </div>
                    <div className="tags-flex">
                      {[...(detailModalCareer.tools || []), ...(detailModalCareer.deployment || []), ...(detailModalCareer.cloudAndPlatforms || [])].map((s) => (
                        <span key={s.skillId || s.name} className="skill-tag tag-tool">
                          {s.name} <small>({s.requiredLevel})</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Core Skills fallback */}
                {detailModalCareer.coreSkills?.length > 0 && (
                  <div className="skill-category-group">
                    <div className="category-group-header">
                      <span className="group-icon">⭐</span>
                      <strong>High-Importance Core Prerequisites</strong>
                    </div>
                    <div className="tags-flex">
                      {detailModalCareer.coreSkills.map((s) => (
                        <span key={s.skillId || s.name} className="skill-tag tag-core">
                          {s.name} <small>({s.requiredLevel})</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Uncategorized Skills fallback */}
                {(!detailModalCareer.languages?.length && !detailModalCareer.frameworks?.length && !detailModalCareer.databases?.length && !detailModalCareer.tools?.length && !detailModalCareer.deployment?.length && !detailModalCareer.cloudAndPlatforms?.length && !detailModalCareer.coreSkills?.length && detailModalCareer.allSkills?.length > 0) && (
                  <div className="skill-category-group">
                    <div className="category-group-header">
                      <span className="group-icon">⚡</span>
                      <strong>Key Required Skills</strong>
                    </div>
                    <div className="tags-flex">
                      {detailModalCareer.allSkills.map((s) => (
                        <span key={s.skillId || s.name} className="skill-tag tag-core">
                          {s.name} <small>({s.requiredLevel})</small>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Graceful empty notice if no skills mapped */}
                {(!detailModalCareer.allSkills || detailModalCareer.allSkills.length === 0) && (
                  <p style={{ color: '#64748b', fontStyle: 'italic', margin: '8px 0' }}>
                    Skill mapping for this specialization is currently being curated. Check back soon!
                  </p>
                )}
              </div>

              {/* Certifications */}
              {detailModalCareer.certifications && (
                <div className="detail-section">
                  <h4 className="detail-section-title">📜 Recommended Industry Certifications</h4>
                  <div className="cert-badges-flex">
                    {detailModalCareer.certifications.split(',').filter(cert => cert && cert.trim()).map((cert, idx) => (
                      <span key={idx} className="cert-pill">
                        🎓 {cert.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Learning Path */}
              {detailModalCareer.learningPathSummary && (
                <div className="detail-section">
                  <h4 className="detail-section-title">🛤️ High-Level Learning Flow</h4>
                  <div className="flow-steps-card">
                    {detailModalCareer.learningPathSummary.split('->').filter(step => step && step.trim()).map((step, idx, arr) => (
                      <React.Fragment key={idx}>
                        <span className="flow-step-item">{step.trim()}</span>
                        {idx < arr.length - 1 && (
                          <span className="flow-arrow">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDetailModalCareer(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  const cId = detailModalCareer.id;
                  setDetailModalCareer(null);
                  if (onSelectCareer) onSelectCareer(cId);
                  if (onViewSkillGap) onViewSkillGap(cId);
                }}
              >
                📊 Analyze Skill Gap
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  const cId = detailModalCareer.id;
                  setDetailModalCareer(null);
                  if (onSelectCareer) onSelectCareer(cId);
                  if (onViewRoadmap) onViewRoadmap(cId);
                }}
              >
                🗺️ View 7-Phase Roadmap
              </button>

              {onViewResources && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const cId = detailModalCareer.id;
                    setDetailModalCareer(null);
                    if (onSelectCareer) onSelectCareer(cId);
                    if (onViewResources) onViewResources();
                  }}
                >
                  📚 Learning Resources
                </button>
              )}

              {selectedCareerId && Number(selectedCareerId) === Number(detailModalCareer.id) ? (
                <button
                  type="button"
                  className="btn btn-success"
                  disabled
                >
                  ✓ Current Target Career
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    handleSetTarget(detailModalCareer.id, detailModalCareer.title);
                    setDetailModalCareer(null);
                  }}
                >
                  ⭐ Select as Target Career
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
