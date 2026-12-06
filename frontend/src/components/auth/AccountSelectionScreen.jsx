export default function AccountSelectionScreen({ onSelectCreate, onSelectLogin, onBack, onSelectAdmin }) {
  return (
    <div className="account-sel-content">
      {onBack && (
        <div className="account-sel-top-bar">
          <button
            type="button"
            className="auth-back-icon-btn"
            onClick={onBack}
            aria-label="Back to welcome page"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
        </div>
      )}

      {/* Screen Header */}
      <div className="account-sel-header">
        <h2 className="account-sel-title">Welcome!</h2>
        <div className="account-sel-dash" />
        <p className="account-sel-subtitle">Take the next step towards a brighter future.</p>
      </div>

      {/* Action Cards */}
      <div className="account-cards-wrap">
        {/* Create Account Card */}
        <button
          type="button"
          className="account-action-card card-pink-variant"
          onClick={onSelectCreate}
        >
          <div className="card-left-group">
            <div className="card-icon-badge pink">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                <path d="M19 8v3h3v2h-3v3h-2v-3h-3v-2h3V8h2z" />
              </svg>
            </div>
            <div className="card-text-group">
              <span className="card-title-text">Create Account</span>
              <span className="card-sub-text">New here? Start your journey</span>
            </div>
          </div>
          <div className="card-arrow-circle pink">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </button>

        {/* Login Card */}
        <button
          type="button"
          className="account-action-card card-purple-variant"
          onClick={onSelectLogin}
        >
          <div className="card-left-group">
            <div className="card-icon-badge purple">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
            </div>
            <div className="card-text-group">
              <span className="card-title-text">Login</span>
              <span className="card-sub-text">Already have an account?</span>
            </div>
          </div>
          <div className="card-arrow-circle purple">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </button>
      </div>

      {/* Subtle Administrator Link */}
      {onSelectAdmin && (
        <div className="account-sel-admin-link-wrap">
          <button
            type="button"
            className="account-sel-admin-link"
            onClick={onSelectAdmin}
          >
            Are you an Administrator? <span>Sign in to Admin Portal →</span>
          </button>
        </div>
      )}
    </div>
  );
}
