import { useState } from "react";
import SmartCareerLogo from "../auth/SmartCareerLogo";

export default function PublicNavbar({ currentPage = "home", onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "features", label: "Features" },
    { id: "careers", label: "Careers" },
    { id: "contact", label: "Contact" },
  ];

  const handleLinkClick = (id) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(id);
    }
  };

  return (
    <header className="public-navbar-wrapper">
      <nav className="public-navbar" aria-label="Public navigation">
        {/* Brand Logo */}
        <button
          type="button"
          className="public-navbar-brand"
          onClick={() => handleLinkClick("home")}
          aria-label="Smart Career Guidance Home"
        >
          <SmartCareerLogo size={36} />
        </button>

        {/* Desktop Navigation Links — NO Get Started button as required */}
        <ul className="public-nav-links-desktop">
          {navItems.map((item) => (
            <li key={item.id} className="public-nav-item">
              <button
                type="button"
                className={`public-nav-link ${currentPage === item.id ? "active" : ""}`}
                onClick={() => handleLinkClick(item.id)}
                aria-current={currentPage === item.id ? "page" : undefined}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Mobile Hamburger Toggle Button */}
        <button
          type="button"
          className="public-nav-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="public-nav-mobile-drawer" role="menu">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`public-nav-link ${currentPage === item.id ? "active" : ""}`}
              onClick={() => handleLinkClick(item.id)}
              role="menuitem"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
