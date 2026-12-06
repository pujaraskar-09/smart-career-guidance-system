import React, { useState, useRef } from "react";
import { getApiBaseUrl } from "../config";

export default function ResumeAnalyzer({
  profile,
  selectedCareerId,
  onNavigateSection,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const validateAndSetFile = (file) => {
    setErrorMsg("");
    if (!file) return;

    // Check extension and mime type
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setSelectedFile(null);
      setErrorMsg("Please upload a PDF resume.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Check file size (10 MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      setErrorMsg("File size exceeds 10MB limit. Please upload a smaller PDF.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setErrorMsg("Please upload your resume first.");
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch(`${getApiBaseUrl()}/api/resume/analyze`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message =
          data?.error ||
          data?.message ||
          (res.status === 503
            ? "Gemini AI API key is not configured. Please configure GEMINI_API_KEY in backend/src/main/resources/application-local.properties or as an environment variable."
            : `Resume analysis failed (HTTP ${res.status}): ${res.statusText || "Unable to complete analysis"}`);
        setErrorMsg(message);
        setIsLoading(false);
        return;
      }

      setAnalysisResult(data);
    } catch (err) {
      setErrorMsg(`Resume analysis request failed: ${err.message || "Network connection error"}.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setAnalysisResult(null);
    setErrorMsg("");
    setIsLoading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="resume-analyzer-container module-container">
      {/* HEADER BANNER */}
      <div className="module-header-banner">
        <div>
          <div className="progress-header-badge">AI RESUME INTELLIGENCE</div>
          <h2 className="module-title">📄 Resume Analyzer</h2>
          <p className="module-subtitle">
            Upload your resume and get an AI-powered analysis.
          </p>
        </div>
      </div>

      {!analysisResult ? (
        /* INITIAL UPLOAD CARD */
        <div className="card resume-upload-card">
          {!isLoading ? (
            <div>
              {/* PDF DROPZONE */}
              <div
                className={`resume-dropzone ${isDragOver ? "drag-over" : ""} ${
                  selectedFile ? "has-file" : ""
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload your resume in PDF format"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    fileInputRef.current?.click();
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />

                <div className="resume-dropzone-icon" aria-hidden="true">
                  📄
                </div>
                <h3 className="resume-dropzone-title">Upload Resume</h3>
                <p className="resume-dropzone-desc">
                  Upload your resume in PDF format
                </p>

                <button
                  type="button"
                  className="btn btn-primary btn-sm resume-browse-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  Choose PDF File
                </button>

                <span className="resume-dropzone-hint">
                  PDF files only (Max 10MB)
                </span>
              </div>

              {/* ERROR MESSAGE BANNER */}
              {errorMsg && (
                <div className="resume-error-banner" role="alert">
                  <span className="error-icon" aria-hidden="true">
                    ⚠️
                  </span>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* SELECTED FILE BOX & ACTION BUTTONS */}
              {selectedFile && (
                <div className="resume-selected-box">
                  <div className="resume-selected-info">
                    <span className="selected-icon" aria-hidden="true">
                      📎
                    </span>
                    <div>
                      <div className="selected-label">Selected File:</div>
                      <div className="selected-name">
                        {selectedFile.name}{" "}
                        <small>({formatFileSize(selectedFile.size)})</small>
                      </div>
                    </div>
                  </div>

                  <div className="resume-selected-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={handleReset}
                    >
                      Change File
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleAnalyze}
                    >
                      Analyze Resume 🚀
                    </button>
                  </div>
                </div>
              )}

              {/* UNSELECTED CTA TRIGGER (allows clicking to trigger validation error) */}
              {!selectedFile && (
                <div style={{ textAlign: "center", marginTop: "18px" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleAnalyze}
                  >
                    Analyze Resume
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* ANALYSIS LOADING STATE */
            <div className="resume-loading-state" role="status" aria-live="polite">
              <div className="resume-loading-spinner" aria-hidden="true" />
              <h3 className="resume-loading-title">Analyzing your resume...</h3>
              <p className="resume-loading-subtext">
                AI is reviewing your resume content and preparing your results.
              </p>
              <div className="resume-loading-pills">
                <span>Extracting Text</span>
                <span>•</span>
                <span>Evaluating ATS Formatting</span>
                <span>•</span>
                <span>Generating Interview Questions</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ANALYSIS RESULTS VIEW */
        <div className="resume-results-container">
          {/* RESULTS TOP BAR */}
          <div className="resume-results-topbar card">
            <div>
              <span
                className="badge badge-platform"
                style={{ marginBottom: "6px" }}
              >
                AI Analysis Complete
              </span>
              <h3 className="resume-results-heading">
                Resume Analysis
              </h3>
              <p className="resume-results-subheading">
                Analyzed file:{" "}
                <strong>{selectedFile?.name || "resume.pdf"}</strong>
                {analysisResult.modelUsed
                  ? ` via ${analysisResult.modelUsed}`
                  : ""}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline"
              onClick={handleReset}
            >
              🔄 Analyze Another Resume
            </button>
          </div>

          {/* SCORES ROW */}
          <div className="resume-scores-row">
            {/* ATS SCORE CARD */}
            <div className="card resume-score-card">
              <div className="score-card-badge">ATS COMPATIBILITY</div>
              <div className="score-main-number text-primary">
                <strong>{analysisResult.atsScore}</strong>
                <span className="score-total"> / 100</span>
              </div>
              <h4 className="score-title">Estimated ATS Score</h4>
              <p className="score-desc">
                Estimated based on resume structure, keywords, readability and ATS-friendly content.
              </p>
            </div>

            {/* OVERALL RESUME SCORE CARD */}
            <div className="card resume-score-card">
              <div className="score-card-badge">OVERALL QUALITY</div>
              <div className="score-main-number text-success">
                <strong>{analysisResult.resumeScore}</strong>
                <span className="score-total"> / 100</span>
              </div>
              <h4 className="score-title">Overall Resume Score</h4>
              <p className="score-desc">
                Evaluated based on completeness, clarity, relevance, professional writing, project/experience quality, education, achievements, and overall job-readiness.
              </p>
            </div>
          </div>

          {/* DETECTED SKILLS CARD */}
          <div className="card resume-skills-card">
            <h4 className="resume-section-title">
              <span>🛠️</span> Skills Detected
            </h4>
            {analysisResult.detectedSkills &&
            analysisResult.detectedSkills.length > 0 ? (
              <div className="resume-skills-grid">
                {analysisResult.detectedSkills.map((skill, idx) => (
                  <span key={idx} className="resume-skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="resume-empty-note">
                No technical skills were clearly detected.
              </p>
            )}
          </div>

          {/* STRENGTHS & IMPROVEMENTS 2-COL ROW */}
          <div className="resume-analysis-2col">
            {/* RESUME STRENGTHS */}
            <div className="card resume-strengths-card">
              <h4 className="resume-section-title text-success">
                <span>✓</span> Resume Strengths
              </h4>
              <ul className="resume-points-list">
                {analysisResult.strengths &&
                analysisResult.strengths.length > 0 ? (
                  analysisResult.strengths.map((str, idx) => (
                    <li key={idx}>
                      <span className="point-icon point-icon-check">✓</span>
                      <span>{str}</span>
                    </li>
                  ))
                ) : (
                  <li>Good foundational presentation.</li>
                )}
              </ul>
            </div>

            {/* WHAT CAN BE IMPROVED */}
            <div className="card resume-improvements-card">
              <h4 className="resume-section-title text-warning">
                <span>⚠</span> What Can Be Improved
              </h4>
              <ul className="resume-points-list">
                {analysisResult.improvements &&
                analysisResult.improvements.length > 0 ? (
                  analysisResult.improvements.map((imp, idx) => (
                    <li key={idx}>
                      <span className="point-icon point-icon-warn">⚠</span>
                      <span>{imp}</span>
                    </li>
                  ))
                ) : (
                  <li>
                    Continue updating your resume with new projects and metrics.
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* RESUME-BASED INTERVIEW QUESTIONS */}
          <div className="card resume-questions-card">
            <div className="resume-questions-header">
              <span
                className="badge badge-primary"
                style={{ marginBottom: "6px" }}
              >
                AI-GENERATED QUESTIONS
              </span>
              <h4 className="resume-section-title">
                <span>🎤</span> Resume-Based Interview Questions
              </h4>
              <p className="resume-section-desc">
                Interview questions derived specifically from the candidate's actual skills, projects, education, and experience found in this resume.
              </p>
            </div>

            <div className="resume-questions-list">
              {analysisResult.interviewQuestions &&
              analysisResult.interviewQuestions.length > 0 ? (
                analysisResult.interviewQuestions.map((q, idx) => (
                  <div key={idx} className="resume-question-item">
                    <span className="question-number">{idx + 1}</span>
                    <p className="question-text">{q}</p>
                  </div>
                ))
              ) : (
                <p className="resume-empty-note">
                  No specific interview questions could be generated.
                </p>
              )}
            </div>
          </div>

          {/* BOTTOM RESET ACTION */}
          <div style={{ textAlign: "center", marginTop: "24px" }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleReset}
            >
              🔄 Analyze Another Resume
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
