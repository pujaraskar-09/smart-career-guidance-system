import PublicNavbar from "./PublicNavbar";
import PublicWaves from "./PublicWaves";
import "./public-theme.css";

export default function FeaturesPage({ onNavigate }) {
  const featuresList = [
    {
      id: "assessment",
      badgeColor: "purple",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="2" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      ),
      title: "Career Assessment",
      description:
        "Comprehensive evaluation of your skills, interests, and academic background to identify optimal career paths.",
    },
    {
      id: "recommendations",
      badgeColor: "pink",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
      title: "Personalized Recommendations",
      description:
        "AI-powered recommendations tailored to your unique profile, strengths, and professional aspirations.",
    },
    {
      id: "skill-gap",
      badgeColor: "blue",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
      title: "Skill Gap Analysis",
      description:
        "Compare your current skills with industry standards and get a clear picture of what you need to learn.",
    },
    {
      id: "resources",
      badgeColor: "cyan",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
      title: "Learning Resources",
      description:
        "Curated collection of courses, tutorials, articles, and certifications to help you bridge your skill gaps.",
    },
    {
      id: "roadmaps",
      badgeColor: "green",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="6" y1="3" x2="6" y2="15" />
          <circle cx="18" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="M18 9a9 9 0 0 1-9 9" />
        </svg>
      ),
      title: "Interactive Roadmaps",
      description:
        "Step-by-step visual learning paths guiding you from beginner to job-ready professional in your chosen field.",
    },
    {
      id: "readiness",
      badgeColor: "pink",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
      title: "Career Readiness Score",
      description:
        "Track your progress with a dynamic readiness score that updates as you acquire new skills and complete milestones.",
    },
  ];

  return (
    <div className="public-page-shell">
      <PublicNavbar currentPage="features" onNavigate={onNavigate} />

      <main className="public-main-content">
        <div className="public-section-header">
          <h1 className="public-section-title">Features</h1>
          <div className="public-title-accent-bar" aria-hidden="true" />
          <p className="public-section-subtitle">
            Everything you need for a successful career journey
          </p>
        </div>

        <div className="features-grid">
          {featuresList.map((feature) => (
            <div key={feature.id} className="feature-card">
              <div
                className={`feature-icon-badge ${feature.badgeColor}`}
                aria-hidden="true"
              >
                {feature.icon}
              </div>
              <h3 className="feature-card-title">{feature.title}</h3>
              <p className="feature-card-desc">{feature.description}</p>
            </div>
          ))}
        </div>
      </main>

      <PublicWaves />
    </div>
  );
}
