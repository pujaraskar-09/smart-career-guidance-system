import { useState } from "react";
import PublicNavbar from "./PublicNavbar";
import PublicWaves from "./PublicWaves";
import "./public-theme.css";

export default function ContactPage({ onNavigate }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const contactCards = [
    {
      id: "email",
      badgeColor: "pink",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      ),
      title: "Email Us",
      text: "support@smartcareer.edu\ninfo@smartcareer.edu",
    },
    {
      id: "phone",
      badgeColor: "purple",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      ),
      title: "Call Us",
      text: "+91 98765 43210\nMon-Fri: 9:00 AM - 6:00 PM",
    },
    {
      id: "location",
      badgeColor: "blue",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
      title: "Visit Us",
      text: "Department of Computer Engineering,\nCampus Tech Park, Pune",
    },
    {
      id: "hours",
      badgeColor: "green",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
      title: "Working Hours",
      text: "Monday - Friday: 9 AM - 6 PM\nSaturday: 10 AM - 2 PM",
    },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 600);
  };

  return (
    <div className="public-page-shell">
      <PublicNavbar currentPage="contact" onNavigate={onNavigate} />

      <main className="public-main-content">
        <div className="public-section-header">
          <h1 className="public-section-title">Get in Touch</h1>
          <div className="public-title-accent-bar" aria-hidden="true" />
          <p className="public-section-subtitle">
            We'd love to hear from you. Reach out to our career counselors and academic advisors.
          </p>
        </div>

        <div className="contact-grid">
          {/* Left Column: 4 Contact Info Cards */}
          <div className="contact-info-list">
            {contactCards.map((card) => (
              <div key={card.id} className="contact-info-card">
                <div
                  className={`contact-info-badge ${card.badgeColor}`}
                  aria-hidden="true"
                >
                  {card.icon}
                </div>
                <div>
                  <h3 className="contact-info-title">{card.title}</h3>
                  <p className="contact-info-text">{card.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Send a Message Form Card */}
          <div className="contact-form-card">
            <h2 className="contact-form-title">Send a Message</h2>
            <p className="contact-form-sub">
              Fill out the form below and we'll get back to you shortly.
            </p>

            {submitted ? (
              <div className="contact-alert-success" role="alert">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>Thank you! Your message has been sent successfully. We will contact you soon.</span>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field-group">
                  <label htmlFor="contact-name" className="contact-field-label">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    className="contact-field-input"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contact-email" className="contact-field-label">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    className="contact-field-input"
                    placeholder="student@example.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contact-subject" className="contact-field-label">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    className="contact-field-input"
                    placeholder="e.g. Career Counseling Query"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contact-message" className="contact-field-label">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    className="contact-field-textarea"
                    placeholder="How can we assist your career exploration?"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="contact-submit-btn"
                >
                  <span>{submitting ? "Sending..." : "Send Message"}</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <PublicWaves />
    </div>
  );
}
