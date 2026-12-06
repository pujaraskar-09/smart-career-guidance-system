import PublicNavbar from "./PublicNavbar";
import PublicWaves from "./PublicWaves";
import aboutStudentsImg from "../../assets/about_students_illustration.png";
import "./public-theme.css";

export default function AboutPage({ onNavigate }) {
  return (
    <div className="public-page-shell">
      <PublicNavbar currentPage="about" onNavigate={onNavigate} />

      <main className="public-main-content">
        {/* Top 2-Column Content: Narrative + Illustration */}
        <div className="about-top-grid">
          <div className="about-narrative">
            <h1 className="about-section-title">About Us</h1>
            <div className="public-title-accent-bar left-aligned" aria-hidden="true" />
            <h2 className="about-headline">
              Empowering Students for a Brighter Tomorrow
            </h2>
            <p className="about-description">
              Smart Career Guidance System is an innovative AI-driven platform designed
              to help students discover their true potential and make informed career choices.
            </p>
            <p className="about-description">
              Our system provides personalized career recommendations, skill gap analysis,
              interactive learning roadmaps, and curated educational resources to bridge
              the gap between education and industry requirements.
            </p>
            <p className="about-description">
              Whether you are exploring career options or preparing for your dream job,
              we are here to support you at every stage of your journey.
            </p>
          </div>

          <div className="about-illustration-wrap">
            <img
              src={aboutStudentsImg}
              alt="Students collaborating and discovering new career paths"
              className="about-illustration"
            />
          </div>
        </div>

        {/* 3 Bottom Rounded Cards */}
        <div className="about-cards-row">
          {/* Card 1: Our Mission */}
          <div className="about-card">
            <div className="about-card-badge pink" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <h3 className="about-card-title">Our Mission</h3>
            <p className="about-card-text">
              To guide every student towards a fulfilling career by providing
              personalized, data-driven recommendations and actionable roadmaps.
            </p>
          </div>

          {/* Card 2: Our Vision */}
          <div className="about-card">
            <div className="about-card-badge purple" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <h3 className="about-card-title">Our Vision</h3>
            <p className="about-card-text">
              A world where every student finds their true potential and pursues a
              career aligned with their passion, skills, and ambitions.
            </p>
          </div>

          {/* Card 3: Our Values */}
          <div className="about-card">
            <div className="about-card-badge pink" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h3 className="about-card-title">Our Values</h3>
            <p className="about-card-text">
              Guidance &bull; Growth<br />
              Inclusivity &bull; Innovation<br />
              Empowerment for all students
            </p>
          </div>
        </div>
      </main>

      <PublicWaves />
    </div>
  );
}
