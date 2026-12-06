import { useState, useEffect } from "react";
import { getApiBaseUrl } from "../config";

/**
 * ProjectsView — Student Projects + AI-Suggested Project Ideas
 *
 * Shows:
 *  1. Student's saved projects from DB (GET /api/profile/projects/{studentId})
 *  2. AI-suggested project ideas from career guidance (POST /api/ai/career-guidance)
 *  3. Add/edit/delete project form
 */
export default function ProjectsView({ studentId, token, selectedCareerId, onNavigateSection }) {
  const [projects, setProjects] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiLoaded, setAiLoaded] = useState(false);
  const [errorProjects, setErrorProjects] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState({ projectName: "", description: "", technologies: "", projectLink: "" });
  const [formFile, setFormFile] = useState(null);
  const [formError, setFormError] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    if (studentId) fetchProjects();
  }, [studentId]);

  const authHeaders = () => ({
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const fetchProjects = async () => {
    setLoadingProjects(true);
    setErrorProjects(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/projects/${studentId}`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorProjects("Could not load your projects. Please try again.");
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadAiSuggestions = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/ai/career-guidance`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(selectedCareerId ? { targetCareerId: Number(selectedCareerId) } : {}),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.practicalProjectIdeas) && data.practicalProjectIdeas.length > 0) {
          setAiSuggestions(data.practicalProjectIdeas);
        } else {
          setAiSuggestions([]);
        }
      }
    } catch (err) {
      setAiSuggestions([]);
    } finally {
      setLoadingAi(false);
      setAiLoaded(true);
    }
  };

  const openAddForm = () => {
    setEditingProject(null);
    setForm({ projectName: "", description: "", technologies: "", projectLink: "" });
    setFormFile(null);
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (proj) => {
    setEditingProject(proj);
    setForm({
      projectName: proj.projectName || "",
      description: proj.description || "",
      technologies: proj.technologies || "",
      projectLink: proj.projectLink || "",
    });
    setFormFile(null);
    setFormError(null);
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!form.projectName.trim()) { setFormError("Project name is required."); return; }
    if (!form.description.trim()) { setFormError("Project description is required."); return; }
    if (!form.technologies.trim()) { setFormError("Technologies / skills used are required."); return; }

    setFormLoading(true);
    try {
      const fd = new FormData();
      fd.append("projectName", form.projectName.trim());
      fd.append("description", form.description.trim());
      fd.append("technologies", form.technologies.trim());
      if (form.projectLink.trim()) fd.append("projectLink", form.projectLink.trim());
      if (formFile) fd.append("file", formFile);

      let res;
      if (editingProject) {
        res = await fetch(`${getApiBaseUrl()}/api/profile/projects/${editingProject.id}`, {
          method: "PUT",
          headers: authHeaders(),
          body: fd,
        });
      } else {
        res = await fetch(`${getApiBaseUrl()}/api/profile/projects/${studentId}`, {
          method: "POST",
          headers: authHeaders(),
          body: fd,
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setFormError(errData.message || "Failed to save project. Please try again.");
        return;
      }

      setShowForm(false);
      setEditingProject(null);
      await fetchProjects();
    } catch (err) {
      setFormError("An error occurred. Please try again.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (projectId) => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/profile/projects/${projectId}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== projectId));
      }
    } catch (err) {
      // silent fail
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const techBadges = (techStr) =>
    techStr ? techStr.split(/[,;|]/).map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="module-container" style={{ maxWidth: "900px" }}>

      {/* HEADER */}
      <div className="module-header-banner" style={{ marginBottom: "24px" }}>
        <div>
          <div className="progress-header-badge">MY PROJECTS</div>
          <h2 className="module-title">🏗️ Projects</h2>
          <p className="module-subtitle">
            Track your practical projects and get AI-suggested project ideas based on your selected career path.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={openAddForm}
          style={{ padding: "10px 20px", fontSize: "14px", borderRadius: "8px", flexShrink: 0 }}
        >
          + Add Project
        </button>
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
        📌 Projects you add here are part of your personal profile.
        AI project ideas below are suggestions based on career information in this system — not official requirements.
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="card" style={{ marginBottom: "24px", padding: "24px", borderRadius: "12px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "18px", color: "var(--text-primary, #1e293b)" }}>
            {editingProject ? "✏️ Edit Project" : "➕ Add New Project"}
          </h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gap: "14px" }}>
              <div>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary, #475569)", display: "block", marginBottom: "5px" }}>
                  Project Name *
                </label>
                <input
                  name="projectName"
                  value={form.projectName}
                  onChange={handleFormChange}
                  placeholder="e.g., Student Management REST API"
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "7px", border: "1px solid var(--border-color, #e2e8f0)", fontSize: "14px", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary, #475569)", display: "block", marginBottom: "5px" }}>
                  Description *
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Briefly describe what the project does and what you built..."
                  rows={3}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "7px", border: "1px solid var(--border-color, #e2e8f0)", fontSize: "14px", resize: "vertical", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary, #475569)", display: "block", marginBottom: "5px" }}>
                  Technologies / Skills Used *
                </label>
                <input
                  name="technologies"
                  value={form.technologies}
                  onChange={handleFormChange}
                  placeholder="e.g., Java, Spring Boot, PostgreSQL, React"
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "7px", border: "1px solid var(--border-color, #e2e8f0)", fontSize: "14px", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary, #475569)", display: "block", marginBottom: "5px" }}>
                  Project Link (optional)
                </label>
                <input
                  name="projectLink"
                  value={form.projectLink}
                  onChange={handleFormChange}
                  placeholder="https://github.com/..."
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "7px", border: "1px solid var(--border-color, #e2e8f0)", fontSize: "14px", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary, #475569)", display: "block", marginBottom: "5px" }}>
                  Upload Document (optional — PDF, DOCX, ZIP, up to 10MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.txt,.ppt,.pptx"
                  onChange={(e) => setFormFile(e.target.files[0] || null)}
                  style={{ fontSize: "13px" }}
                />
              </div>
            </div>

            {formError && (
              <div style={{ background: "#fff1f2", border: "1px solid #fca5a5", borderRadius: "7px", padding: "10px 14px", marginTop: "14px", fontSize: "13px", color: "#b91c1c" }}>
                ⚠️ {formError}
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", marginTop: "18px" }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={formLoading}
                style={{ padding: "9px 22px", fontSize: "14px", borderRadius: "7px", fontWeight: "600" }}
              >
                {formLoading ? "Saving..." : editingProject ? "Update Project" : "Save Project"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{ padding: "9px 18px", fontSize: "14px", borderRadius: "7px", border: "1px solid var(--border-color, #e2e8f0)", background: "none", cursor: "pointer", color: "var(--text-secondary, #64748b)", fontWeight: "600" }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MY PROJECTS LIST */}
      <div style={{ marginBottom: "32px" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "700", marginBottom: "14px", color: "var(--text-primary, #1e293b)" }}>
          📁 My Projects
        </h3>

        {loadingProjects && (
          <div style={{ textAlign: "center", padding: "32px", color: "var(--text-secondary, #64748b)", fontSize: "14px" }}>
            Loading your projects...
          </div>
        )}

        {!loadingProjects && errorProjects && (
          <div style={{ background: "#fff1f2", border: "1px solid #fca5a5", borderRadius: "8px", padding: "14px 18px", color: "#b91c1c", fontSize: "14px" }}>
            ⚠️ {errorProjects}
            <button onClick={fetchProjects} style={{ marginLeft: "12px", background: "none", border: "1px solid #b91c1c", borderRadius: "5px", padding: "3px 10px", cursor: "pointer", fontSize: "12px", color: "#b91c1c", fontWeight: "600" }}>
              Retry
            </button>
          </div>
        )}

        {!loadingProjects && !errorProjects && projects.length === 0 && (
          <div className="card" style={{ padding: "28px", textAlign: "center", borderRadius: "12px" }}>
            <div style={{ fontSize: "36px", marginBottom: "10px" }}>📂</div>
            <p style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px", margin: 0 }}>
              No projects added yet. Click <strong>+ Add Project</strong> to get started.
            </p>
          </div>
        )}

        {!loadingProjects && !errorProjects && projects.length > 0 && (
          <div style={{ display: "grid", gap: "14px" }}>
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="card"
                style={{ padding: "18px 20px", borderRadius: "10px" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
                      <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: "var(--text-primary, #1e293b)" }}>
                        🔨 {proj.projectName}
                      </h4>
                      {proj.projectLink && (
                        <a
                          href={proj.projectLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: "12px", color: "var(--primary, #e60068)", fontWeight: "600", textDecoration: "none" }}
                        >
                          🔗 View
                        </a>
                      )}
                    </div>
                    <p style={{ margin: "0 0 10px", fontSize: "13px", color: "var(--text-secondary, #475569)", lineHeight: "1.5" }}>
                      {proj.description}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {techBadges(proj.technologies).map((t) => (
                        <span
                          key={t}
                          style={{
                            background: "var(--bg-secondary, #f1f5f9)",
                            border: "1px solid var(--border-color, #e2e8f0)",
                            borderRadius: "5px",
                            padding: "2px 9px",
                            fontSize: "12px",
                            color: "var(--text-secondary, #475569)",
                            fontWeight: "500",
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    {proj.fileName && (
                      <a
                        href={`${getApiBaseUrl()}/api/profile/projects/${proj.id}/file?token=${encodeURIComponent(token || "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: "inline-block", marginTop: "8px", fontSize: "12px", color: "var(--primary, #e60068)", fontWeight: "600" }}
                      >
                        📎 {proj.fileName}
                      </a>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => openEditForm(proj)}
                      style={{ padding: "5px 12px", fontSize: "12px", borderRadius: "6px", border: "1px solid var(--border-color, #e2e8f0)", background: "none", cursor: "pointer", color: "var(--text-secondary, #475569)", fontWeight: "600" }}
                    >
                      ✏️ Edit
                    </button>
                    {deleteConfirmId === proj.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDelete(proj.id)}
                          style={{ padding: "5px 12px", fontSize: "12px", borderRadius: "6px", border: "1px solid #ef4444", background: "#ef4444", cursor: "pointer", color: "#fff", fontWeight: "600" }}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          style={{ padding: "5px 10px", fontSize: "12px", borderRadius: "6px", border: "1px solid var(--border-color, #e2e8f0)", background: "none", cursor: "pointer", color: "var(--text-secondary, #64748b)", fontWeight: "600" }}
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(proj.id)}
                        style={{ padding: "5px 12px", fontSize: "12px", borderRadius: "6px", border: "1px solid #fca5a5", background: "none", cursor: "pointer", color: "#ef4444", fontWeight: "600" }}
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI PROJECT SUGGESTIONS */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "8px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-primary, #1e293b)", margin: 0 }}>
            ✨ AI-Suggested Project Ideas
          </h3>
          {!aiLoaded && (
            <button
              type="button"
              className="btn-primary"
              onClick={loadAiSuggestions}
              disabled={loadingAi}
              style={{ padding: "7px 18px", fontSize: "13px", borderRadius: "7px", fontWeight: "600" }}
            >
              {loadingAi ? "Generating..." : "Generate AI Ideas"}
            </button>
          )}
          {aiLoaded && (
            <button
              type="button"
              onClick={() => { setAiLoaded(false); setAiSuggestions([]); }}
              style={{ padding: "5px 14px", fontSize: "12px", borderRadius: "6px", border: "1px solid var(--border-color, #e2e8f0)", background: "none", cursor: "pointer", color: "var(--text-secondary, #64748b)", fontWeight: "600" }}
            >
              🔄 Regenerate
            </button>
          )}
        </div>

        {!aiLoaded && !loadingAi && (
          <div className="card" style={{ padding: "24px", textAlign: "center", borderRadius: "12px" }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>🤖</div>
            <p style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px", margin: "0 0 6px" }}>
              Get AI-suggested project ideas based on your selected career path and current skills.
            </p>
            {!selectedCareerId && (
              <p style={{ fontSize: "13px", color: "#92400e", margin: 0 }}>
                💡 Select a target career first for personalized suggestions.{" "}
                <button
                  type="button"
                  onClick={() => onNavigateSection && onNavigateSection("recommendation")}
                  style={{ background: "none", border: "none", color: "var(--primary, #e60068)", fontWeight: "600", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  Choose a career →
                </button>
              </p>
            )}
          </div>
        )}

        {loadingAi && (
          <div className="card" style={{ padding: "24px", textAlign: "center", borderRadius: "12px" }}>
            <div style={{ fontSize: "22px", marginBottom: "8px" }}>🤖</div>
            <p style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px", margin: 0 }}>
              Generating project ideas based on your career profile...
            </p>
          </div>
        )}

        {aiLoaded && aiSuggestions.length === 0 && !loadingAi && (
          <div className="card" style={{ padding: "20px", textAlign: "center", borderRadius: "12px" }}>
            <p style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px", margin: 0 }}>
              No AI suggestions available at the moment. Try selecting a career path first.
            </p>
          </div>
        )}

        {aiLoaded && aiSuggestions.length > 0 && (
          <div style={{ display: "grid", gap: "10px" }}>
            <div style={{ fontSize: "12px", color: "var(--text-secondary, #64748b)", marginBottom: "4px" }}>
              ✨ AI-Generated · These are suggestions, not official requirements.
            </div>
            {aiSuggestions.map((idea, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  padding: "14px 18px",
                  borderRadius: "9px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  borderLeft: "3px solid var(--primary, #e60068)",
                }}
              >
                <span style={{ color: "var(--primary, #e60068)", fontWeight: "700", fontSize: "14px", flexShrink: 0, marginTop: "1px" }}>
                  {idx + 1}.
                </span>
                <p style={{ margin: 0, fontSize: "14px", color: "var(--text-secondary, #475569)", lineHeight: "1.55" }}>
                  {idea}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}