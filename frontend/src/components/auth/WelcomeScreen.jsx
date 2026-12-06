import SmartCareerLogo from "./SmartCareerLogo";
import welcomeHeroImg from "../../assets/welcome_hero_illustration.png";

export default function WelcomeScreen({ onGetStarted }) {
  return (
    <div className="welcome-landing-viewport">
      {/* Top Header / Branding */}
      <header className="welcome-landing-header">
        <SmartCareerLogo size={36} />
      </header>

      {/* Main Hero Section */}
      <main className="welcome-hero-container">
        {/* Left Column: Heading, Tagline, CTA Button */}
        <div className="welcome-hero-left">
          <h1 className="welcome-heading-title">
            Your Career <br className="welcome-title-br" />
            Journey <span className="highlight-pink">Starts Here</span>
          </h1>
          <p className="welcome-tagline">
            Explore <span className="tag-dot">•</span> Learn <span className="tag-dot">•</span> Grow
          </p>
          <button
            type="button"
            className="welcome-interactive-get-started-btn auth-primary-pill-btn"
            onClick={onGetStarted}
            aria-label="Get Started with Smart Career Guidance"
          >
            <span>Get Started</span>
            <span className="btn-arrow-icon" aria-hidden="true">&rarr;</span>
          </button>
        </div>

        {/* Right Column: High-Resolution Hero Illustration */}
        <div className="welcome-hero-right">
          <img
            src={welcomeHeroImg}
            alt="Career Guidance Journey Illustration - Student learning and exploring career paths"
            className="welcome-hero-illustration"
          />
        </div>
      </main>
    </div>
  );
}
