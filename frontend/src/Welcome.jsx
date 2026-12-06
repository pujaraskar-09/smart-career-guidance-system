function Welcome({ onRegister, onLogin }) {
  return (
    <div className="welcome-page">

      <div className="welcome-card">

        <div className="welcome-logo">
          🎯
        </div>

        <h1>CareerGuide</h1>

        <h2>
          Smart Career Guidance System
        </h2>

        <p>
          Discover the right career path,
          identify your skill gaps, build your
          skills, and become career-ready.
        </p>

        <div className="welcome-buttons">
          <button
            type="button"
            className="primary-button"
            onClick={onRegister}
          >
            Create Account
          </button>

          <button
            type="button"
            className="outline-button"
            onClick={onLogin}
          >
            Login
          </button>
        </div>

      </div>

    </div>
  );
}

export default Welcome;