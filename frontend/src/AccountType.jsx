function AccountType({ onSelectStudent, onSelectAdmin, onBack }) {
  return (
    <div className="welcome-page">
      <div className="welcome-card">
        <div className="welcome-logo">🎯</div>

        <h1>Smart Career Guidance</h1>

        <h2>Choose your account type</h2>

        <p>
          Select your role to access your personalized portal and resources.
        </p>

        <div
          className="welcome-buttons"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            marginTop: "24px",
          }}
        >
          <button
            type="button"
            className="primary-button"
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 700,
            }}
            onClick={onSelectStudent}
          >
            🎓 Student
          </button>

          <button
            type="button"
            className="outline-button"
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 700,
            }}
            onClick={onSelectAdmin}
          >
            🛡️ Admin
          </button>
        </div>

        {onBack && (
          <p className="auth-footer" style={{ marginTop: "25px" }}>
            <button
              type="button"
              className="link-button"
              onClick={onBack}
            >
              ← Back to Home
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

export default AccountType;
