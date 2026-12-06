import { useState, useEffect } from "react";
import "./auth-theme.css";
import WelcomeScreen from "./WelcomeScreen";
import AccountSelectionScreen from "./AccountSelectionScreen";
import CreateAccountScreen from "./CreateAccountScreen";
import LoginScreen from "./LoginScreen";
import ForgotPasswordModal from "./ForgotPasswordModal";
import AuthWaves from "./AuthWaves";
import authLeftImg from "../../assets/auth_left_artwork_hd.png";

export default function AuthFlowContainer({
  onLoginSuccess,
  initialScreen = "welcome",
  onBackToHome,
  onSelectAdmin,
}) {
  // Stage 1: 'welcome' | Stage 2: 'auth'
  const [stage, setStage] = useState(() => (initialScreen === "welcome" ? "welcome" : "auth"));

  // Sub-screens inside Stage 2: 'account-selection' | 'create-account' | 'login'
  const [subScreen, setSubScreen] = useState(() => {
    if (initialScreen === "create-account") return "create-account";
    if (initialScreen === "login") return "login";
    return "account-selection";
  });

  // Sync state if initialScreen prop changes
  useEffect(() => {
    if (initialScreen === "welcome") {
      setStage("welcome");
    } else {
      setStage("auth");
      if (initialScreen === "create-account") setSubScreen("create-account");
      else if (initialScreen === "login") setSubScreen("login");
      else setSubScreen("account-selection");
    }
  }, [initialScreen]);

  // Pre-filled identifier when transitioning from registration to login
  const [prefilledIdentifier, setPrefilledIdentifier] = useState("");

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState("");

  // Handler: Get Started clicked -> Horizontal Slide to Stage 2
  const handleGetStarted = () => {
    setSubScreen("account-selection");
    setStage("auth");
  };

  // Handler: Back from Account Selection -> Horizontal Slide back to Welcome Screen / Home
  const handleBackToWelcome = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      setStage("welcome");
    }
  };

  const handleRegisterSuccess = (data) => {
    if (data?.email || data?.username) {
      setPrefilledIdentifier(data.email || data.username);
    }
    setSubScreen("login");
  };

  const handleOpenForgotPassword = (id) => {
    setForgotIdentifier(id || "");
    setShowForgotModal(true);
  };

  return (
    <div className="auth-viewport-root">
      {/* =========================================================================
          STAGE 1: SCREEN 1 — FULL-SCREEN WELCOME PAGE
          ========================================================================= */}
      <div className={`stage-panel stage-welcome-screen ${stage === "welcome" ? "stage-active" : "stage-left-exit"}`}>
        <WelcomeScreen onGetStarted={handleGetStarted} />
      </div>

      {/* =========================================================================
          STAGE 2: SCREEN 2, 3A, 3B — DESKTOP 50/50 SPLIT-SCREEN AUTHENTICATION
          ========================================================================= */}
      <div className={`stage-panel stage-auth-screen auth-shell ${stage === "auth" ? "stage-active" : "stage-right-waiting"}`}>
        {/* LEFT 50%: Persistent Career Illustration & Background Artwork */}
        <aside className="auth-image-panel auth-desktop-hero-pane">
          <img
            src={authLeftImg}
            alt="Career Guidance Illustration with student, books, and direction signs"
            className="auth-hero-img desktop-hero-img-fill"
          />
        </aside>

        {/* RIGHT 50%: Authentication Forms Track (Horizontal Slide between cards) */}
        <main className="auth-content-panel auth-desktop-form-pane">
          <AuthWaves />
          <div className="auth-subscreen-track">
            {/* Screen 2: Account Selection */}
            <div
              className={`auth-screen-card auth-content-inner ${
                subScreen === "account-selection"
                  ? "card-active"
                  : "card-exit-left"
              }`}
            >
              <AccountSelectionScreen
                onSelectCreate={() => setSubScreen("create-account")}
                onSelectLogin={() => setSubScreen("login")}
                onBack={handleBackToWelcome}
                onSelectAdmin={onSelectAdmin}
              />
            </div>

            {/* Screen 3A: Create Account */}
            <div
              className={`auth-screen-card auth-content-inner ${
                subScreen === "create-account"
                  ? "card-active"
                  : "card-waiting-right"
              }`}
            >
              <CreateAccountScreen
                onRegisterSuccess={handleRegisterSuccess}
                onGoToLogin={(id) => {
                  if (id) setPrefilledIdentifier(id);
                  setSubScreen("login");
                }}
                onBack={() => setSubScreen("account-selection")}
              />
            </div>

            {/* Screen 3B: Login */}
            <div
              className={`auth-screen-card auth-content-inner ${
                subScreen === "login"
                  ? "card-active"
                  : "card-waiting-right"
              }`}
            >
              <LoginScreen
                onLoginSuccess={onLoginSuccess}
                onGoToRegister={() => setSubScreen("create-account")}
                onForgotPassword={handleOpenForgotPassword}
                onBack={() => setSubScreen("account-selection")}
                initialIdentifier={prefilledIdentifier}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Forgot Password OTP Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        initialIdentifier={forgotIdentifier}
      />
    </div>
  );
}
