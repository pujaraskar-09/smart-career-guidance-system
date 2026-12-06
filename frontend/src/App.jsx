import { useEffect, useState } from "react";
import "./App.css";

import HomePage from "./components/public/HomePage";
import AboutPage from "./components/public/AboutPage";
import FeaturesPage from "./components/public/FeaturesPage";
import CareersPage from "./components/public/CareersPage";
import ContactPage from "./components/public/ContactPage";

import AuthFlowContainer from "./components/auth/AuthFlowContainer";
import EmailVerificationScreen from "./components/auth/EmailVerificationScreen";
import ResetPasswordScreen from "./components/auth/ResetPasswordScreen";
import PasswordChangeVerification from "./PasswordChangeVerification";
import AdminLogin from "./AdminLogin";
import AdminRegistration from "./AdminRegistration";
import Dashboard from "./Dashboard";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [page, setPage] = useState(() => {
    const pathname = window.location.pathname;
    const params = new URLSearchParams(window.location.search);

    if (pathname === "/verify-email" || params.get("page") === "verify-email") {
      return "verify-email";
    }
    if (pathname === "/reset-password" || params.get("page") === "reset-password") {
      return "reset-password";
    }
    if (pathname === "/verify-password-change" || params.get("page") === "verify-password-change") {
      return "verify-password-change";
    }
    if (params.get("token")) {
      if (pathname.includes("verify-password-change") || params.get("action") === "verify-password-change" || pathname.includes("password-change")) {
        return "verify-password-change";
      }
      if (pathname.includes("reset") || params.get("action") === "reset") {
        return "reset-password";
      }
      return "verify-email";
    }

    if (pathname === "/about" || params.get("page") === "about") return "about";
    if (pathname === "/features" || params.get("page") === "features") return "features";
    if (pathname === "/careers" || params.get("page") === "careers") return "careers";
    if (pathname === "/contact" || params.get("page") === "contact") return "contact";
    if (pathname === "/home" || params.get("page") === "home") return "home";

    if (params.get("demo") === "student") {
      localStorage.setItem("token", "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJkZW1vX3N0dWRlbnRfdmVyaWZ5QGV4YW1wbGUuY29tIiwic3R1ZGVudElkIjo1MSwidXNlcklkIjo1MSwicm9sZSI6IlNUVURFTlQiLCJpYXQiOjE3OTUyNzk0ODAsImV4cCI6MTc5NTM2NTg4MH0.0ixE1aVnNASRyTedlBGgt-R2M3GjHwHvOBM1Kv1F3h4m8NsVpKI4lAeBdAGI7Vc0trTQWR7dT9pNPJzxvAIDZw");
      localStorage.setItem("studentId", "51");
      localStorage.setItem("studentName", "Demo Student");
      localStorage.setItem("role", "STUDENT");
      localStorage.setItem("selectedCareerId", "2");
      return "dashboard";
    }

    if (params.get("demo") === "admin") {
      localStorage.setItem("token", "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhZG1pbkBzbWFydGNhcmVlci5jb20iLCJzdHVkZW50SWQiOjEyLCJ1c2VySWQiOjEyLCJyb2xlIjoiQURNSU4iLCJpYXQiOjE3OTUyNzk3NjgsImV4cCI6MTc5NTM2NjE2OH0.Ln9-3gVjogQpiAv0h4-W_Bpru_Jrp3Elz18ODPtwu5uPMJDP1Yw8Py-Yic46u1Kc5k_vZG0Oex0nARst4--65Q");
      localStorage.setItem("userId", "12");
      localStorage.setItem("adminName", "admin");
      localStorage.setItem("role", "ADMIN");
      return "admin-dashboard";
    }

    if (params.get("page")) {
      const p = params.get("page");
      if (p === "dashboard" || p === "admin-dashboard") {
        return p;
      }
      return p;
    }

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token) {
      if (role === "ADMIN") {
        return "admin-dashboard";
      }
      if (role === "STUDENT" || localStorage.getItem("studentId")) {
        return "dashboard";
      }
    }
    return "home";
  });

  const [student, setStudent] = useState(() => {
    const studentId = localStorage.getItem("studentId") || "51";
    const name = localStorage.getItem("studentName") || "Demo Student";
    return { id: studentId, name };
  });

  const [admin, setAdmin] = useState(() => {
    const userId = localStorage.getItem("userId") || "12";
    const name = localStorage.getItem("adminName") || "admin";
    return { id: userId, name };
  });

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ left: 0, top: 0, behavior: "instant" });
    if (document.documentElement) document.documentElement.scrollLeft = 0;
    if (document.body) document.body.scrollLeft = 0;
  }, [page]);

  const handleAuthLoginSuccess = (data) => {
    if (data.role === "ADMIN") {
      setAdmin(data);
      setPage("admin-dashboard");
    } else {
      setStudent(data);
      setPage("dashboard");
    }
  };

  const handleAdminLoginSuccess = (data) => {
    setAdmin(data);
    setPage("admin-dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("studentId");
    localStorage.removeItem("studentName");
    localStorage.removeItem("adminName");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");

    setStudent(null);
    setAdmin(null);
    window.history.pushState({}, "", "/");
    setPage("home");
  };

  const isAuthFlowPage = (p) => {
    return [
      "welcome-auth",
      "welcome",
      "account-type",
      "student-register",
      "register",
      "student-login",
      "login",
    ].includes(p);
  };

  const mapPageToAuthScreen = (p) => {
    if (p === "welcome-auth" || p === "account-type") return "account-selection";
    if (p === "student-register" || p === "register") return "create-account";
    if (p === "student-login" || p === "login") return "login";
    return "welcome";
  };

  return (
    <>
      {page === "home" && (
        <HomePage
          onNavigate={(target) => {
            window.history.pushState({}, "", target === "home" ? "/" : `/?page=${target}`);
            setPage(target);
          }}
          onGetStarted={() => {
            window.history.pushState({}, "", "/?page=account-type");
            setPage("welcome-auth");
          }}
        />
      )}

      {page === "about" && (
        <AboutPage
          onNavigate={(target) => {
            window.history.pushState({}, "", target === "home" ? "/" : `/?page=${target}`);
            setPage(target);
          }}
        />
      )}

      {page === "features" && (
        <FeaturesPage
          onNavigate={(target) => {
            window.history.pushState({}, "", target === "home" ? "/" : `/?page=${target}`);
            setPage(target);
          }}
        />
      )}

      {page === "careers" && (
        <CareersPage
          onNavigate={(target) => {
            window.history.pushState({}, "", target === "home" ? "/" : `/?page=${target}`);
            setPage(target);
          }}
          onSelectCareer={() => {
            window.history.pushState({}, "", "/?page=account-type");
            setPage("welcome-auth");
          }}
        />
      )}

      {page === "contact" && (
        <ContactPage
          onNavigate={(target) => {
            window.history.pushState({}, "", target === "home" ? "/" : `/?page=${target}`);
            setPage(target);
          }}
        />
      )}

      {page === "verify-email" && (
        <EmailVerificationScreen
          onGoToLogin={(id) => {
            window.history.pushState({}, "", "/?page=login" + (id ? "&identifier=" + encodeURIComponent(id) : ""));
            setPage("login");
          }}
        />
      )}

      {page === "reset-password" && (
        <ResetPasswordScreen
          onGoToLogin={() => {
            window.history.pushState({}, "", "/?page=login");
            setPage("login");
          }}
        />
      )}

      {page === "verify-password-change" && (
        <PasswordChangeVerification
          key={window.location.search}
          onGoToLogin={() => {
            window.history.pushState({}, "", "/?page=login");
            setPage("login");
          }}
          onGoToDashboard={() => {
            window.history.pushState({}, "", "/");
            const token = localStorage.getItem("token");
            if (token) {
              setPage("dashboard");
            } else {
              setPage("login");
            }
          }}
          onBackToCareerGuide={() => {
            window.history.pushState({}, "", "/");
            const token = localStorage.getItem("token");
            if (token) {
              setPage("dashboard");
            } else {
              setPage("home");
            }
          }}
          onRequestNewLink={() => {
            const token = localStorage.getItem("token");
            if (token) {
              window.history.pushState({}, "", "/");
              setPage("dashboard");
            } else {
              window.history.pushState({}, "", "/?page=login");
              setPage("login");
            }
          }}
        />
      )}

      {isAuthFlowPage(page) && (
        <AuthFlowContainer
          initialScreen={mapPageToAuthScreen(page)}
          onLoginSuccess={handleAuthLoginSuccess}
          onBackToHome={() => {
            window.history.pushState({}, "", "/");
            setPage("home");
          }}
          onSelectAdmin={() => {
            window.history.pushState({}, "", "/?page=admin-login");
            setPage("admin-login");
          }}
        />
      )}

      {page === "admin-login" && (
        <AdminLogin
          onLogin={handleAdminLoginSuccess}
          onRegister={() => setPage("admin-register")}
          onBackToAccountType={() => {
            window.history.pushState({}, "", "/?page=account-type");
            setPage("welcome-auth");
          }}
        />
      )}

      {page === "admin-register" && (
        <AdminRegistration
          onRegisterSuccess={() => setPage("admin-login")}
          onLogin={() => setPage("admin-login")}
          onBackToAccountType={() => {
            window.history.pushState({}, "", "/?page=account-type");
            setPage("welcome-auth");
          }}
        />
      )}

      {page === "dashboard" && (
        <Dashboard
          student={student}
          onLogout={handleLogout}
        />
      )}

      {page === "admin-dashboard" && (
        <AdminDashboard
          admin={admin}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}

export default App;