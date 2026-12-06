import PublicNavbar from "./PublicNavbar";
import welcomeHeroImg from "../../assets/welcome_hero_illustration.png";
import "./public-theme.css";

export default function HomePage({ onNavigate, onGetStarted }) {
  return (
    <div className="public-page-shell">
      {/* Top Navbar */}
      <PublicNavbar currentPage="home" onNavigate={onNavigate} />

      {/* Main Content / Hero Section */}
      <main className="public-main-content">
        <div className="home-hero-grid">
          {/* Left Column: Heading, Tagline, and Single Get Started CTA */}
          <div className="home-hero-left">
            <h1 className="home-heading-title">
              Your Career <br />
              Journey <span className="home-heading-pink">Starts Here</span>
            </h1>
            <p className="home-tagline">
              Explore <span className="home-tag-dot">•</span> Learn{" "}
              <span className="home-tag-dot">•</span> Grow
            </p>
            <button
              type="button"
              className="home-get-started-btn"
              onClick={onGetStarted}
              aria-label="Get Started with Smart Career Guidance"
            >
              <span>Get Started</span>
              <span className="home-btn-arrow" aria-hidden="true">&rarr;</span>
            </button>
          </div>

          {/* Right Column: Hero Illustration */}
          <div className="home-hero-right">
            <img
              src={welcomeHeroImg}
              alt="Career Guidance Journey Illustration - Student learning and exploring career paths"
              className="home-hero-illustration"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
