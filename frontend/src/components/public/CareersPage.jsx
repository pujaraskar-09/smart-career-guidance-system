import { useState } from "react";
import PublicNavbar from "./PublicNavbar";
import PublicWaves from "./PublicWaves";
import "./public-theme.css";

const DEFAULT_CAREERS = [
  {
    id: "software-developer",
    title: "Software Developer",
    category: "Technology",
    badgeColor: "blue",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    description:
      "Design, develop, and maintain high-performance software applications and scalable distributed systems.",
    skills: ["React", "Java", "Python", "SQL", "Git"],
    demand: "High Demand",
    match: "95% Match",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    category: "Data",
    badgeColor: "green",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
    description:
      "Inspect, cleanse, transform, and model data to discover actionable insights and empower business decision-making.",
    skills: ["SQL", "Python", "Excel", "Tableau", "Statistics"],
    demand: "Very High Demand",
    match: "90% Match",
  },
  {
    id: "ai-ml-engineer",
    title: "AI / ML Engineer",
    category: "Data",
    badgeColor: "purple",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />
        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />
        <line x1="20" y1="9" x2="23" y2="9" />
        <line x1="20" y1="14" x2="23" y2="14" />
        <line x1="1" y1="9" x2="4" y2="9" />
        <line x1="1" y1="14" x2="4" y2="14" />
      </svg>
    ),
    description:
      "Build and train neural networks, machine learning algorithms, and intelligent systems to automate complex workflows.",
    skills: ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "Math"],
    demand: "Trending",
    match: "88% Match",
  },
  {
    id: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    category: "Technology",
    badgeColor: "amber",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    description:
      "Protect critical networks, cloud infrastructure, and confidential data from emerging cyber attacks and vulnerabilities.",
    skills: ["Network Security", "Linux", "Cryptography", "SIEM", "Firewalls"],
    demand: "High Demand",
    match: "85% Match",
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    category: "Technology",
    badgeColor: "cyan",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    description:
      "Architect, deploy, and manage scalable cloud computing infrastructure and microservices on platforms like AWS and GCP.",
    skills: ["AWS", "Docker", "Kubernetes", "Terraform", "Linux"],
    demand: "Very High Demand",
    match: "92% Match",
  },
  {
    id: "ui-ux-designer",
    title: "UI/UX Designer",
    category: "Design",
    badgeColor: "pink",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="13.5" cy="6.5" r=".5" />
        <circle cx="17.5" cy="10.5" r=".5" />
        <circle cx="8.5" cy="7.5" r=".5" />
        <circle cx="6.5" cy="12.5" r=".5" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2z" />
      </svg>
    ),
    description:
      "Craft intuitive, accessible, and aesthetically pleasing user journeys, design systems, and wireframe prototypes.",
    skills: ["Figma", "User Research", "Wireframing", "Prototyping", "CSS"],
    demand: "High Demand",
    match: "87% Match",
  },
  {
    id: "product-manager",
    title: "Product Manager",
    category: "Business",
    badgeColor: "purple",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="8.5" cy="7" r="4" />
        <polyline points="17 11 19 13 23 9" />
      </svg>
    ),
    description:
      "Bridge technology, business strategy, and user experience to guide product lifecycle from vision to market launch.",
    skills: ["Product Strategy", "Agile", "Roadmapping", "Metrics", "UX Research"],
    demand: "Growing Demand",
    match: "82% Match",
  },
  {
    id: "health-informatician",
    title: "Healthcare Data Specialist",
    category: "Healthcare",
    badgeColor: "green",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
    description:
      "Analyze medical records, patient data, and clinical systems to improve patient outcomes and healthcare delivery.",
    skills: ["Health Analytics", "EHR Systems", "Python", "SQL", "Compliance"],
    demand: "High Demand",
    match: "80% Match",
  },
];

const CATEGORIES = ["All", "Technology", "Data", "Design", "Business", "Healthcare"];

export default function CareersPage({ onNavigate, onSelectCareer }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredCareers = DEFAULT_CAREERS.filter((career) => {
    const matchesCat =
      selectedCategory === "All" || career.category.toLowerCase() === selectedCategory.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      career.title.toLowerCase().includes(q) ||
      career.description.toLowerCase().includes(q) ||
      career.skills.some((s) => s.toLowerCase().includes(q));

    return matchesCat && matchesSearch;
  });

  return (
    <div className="public-page-shell">
      <PublicNavbar currentPage="careers" onNavigate={onNavigate} />

      <main className="public-main-content">
        {/* Section Header */}
        <div className="public-section-header">
          <h1 className="public-section-title">Explore Career Paths</h1>
          <div className="public-title-accent-bar" aria-hidden="true" />
          <p className="public-section-subtitle">
            Discover the right career for your future
          </p>
        </div>

        {/* Search Bar */}
        <div className="careers-search-section">
          <div className="careers-search-bar">
            <span className="careers-search-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              className="careers-search-input"
              placeholder="Search careers (e.g. Software Developer, Data Analyst...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search career paths"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: "16px" }}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="careers-categories-row" role="tablist" aria-label="Career Categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`careers-category-pill ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Careers Cards Grid */}
        <div className="careers-grid">
          {filteredCareers.map((career) => (
            <div key={career.id} className="career-card">
              <div className="career-card-top">
                <div
                  className={`career-card-badge-icon feature-icon-badge ${career.badgeColor}`}
                  aria-hidden="true"
                >
                  {career.icon}
                </div>
                <span className="career-card-tag">{career.category}</span>
              </div>

              <h3 className="career-card-title">{career.title}</h3>
              <p className="career-card-desc">{career.description}</p>

              <div className="career-skills-section">
                <div className="career-skills-label">Required Skills</div>
                <div className="career-skills-tags">
                  {career.skills.map((skill) => (
                    <span key={skill} className="career-skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="career-card-footer">
                <span className="career-demand-badge">
                  <span style={{ color: "#16a34a", fontSize: "1.2em" }}>●</span> {career.demand}
                </span>
                <button
                  type="button"
                  className="career-view-btn"
                  onClick={() => {
                    if (onSelectCareer) {
                      onSelectCareer(career);
                    } else if (onNavigate) {
                      onNavigate("welcome-auth");
                    }
                  }}
                >
                  Explore Path &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredCareers.length === 0 && (
          <div style={{ textAlign: "center", padding: "48px 16px", color: "#6b7280" }}>
            <p style={{ fontSize: "16px", margin: 0 }}>No careers found matching "{searchQuery}".</p>
            <button
              type="button"
              className="careers-category-pill"
              style={{ marginTop: "16px" }}
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>

      <PublicWaves />
    </div>
  );
}
