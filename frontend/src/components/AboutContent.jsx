import { useLanguage } from "../i18n";

export default function AboutContent() {
  const { t } = useLanguage();

  return (
    <div className="settings-tab-inner">
      <div className="about-hero-card">
        <div className="about-hero-logo">🎯</div>
        <div className="about-hero-text">
          <h2>{t("brandName")}</h2>
          <p className="about-tagline">{t("aboutTagline")}</p>
          <span className="about-version-badge">{t("aboutVersion")}</span>
        </div>
      </div>

      <div className="settings-group" style={{ marginTop: "24px" }}>
        <h4 className="settings-group-title">{t("coreCapabilities")}</h4>
        <div className="about-capabilities-grid">
          <div className="about-cap-card">
            <div className="about-cap-icon">🎯</div>
            <strong>{t("cap1Title")}</strong>
            <p>{t("cap1Desc")}</p>
          </div>
          <div className="about-cap-card">
            <div className="about-cap-icon">🗺️</div>
            <strong>{t("cap2Title")}</strong>
            <p>{t("cap2Desc")}</p>
          </div>
          <div className="about-cap-card">
            <div className="about-cap-icon">📊</div>
            <strong>{t("cap3Title")}</strong>
            <p>{t("cap3Desc")}</p>
          </div>
          <div className="about-cap-card">
            <div className="about-cap-icon">🏆</div>
            <strong>{t("cap4Title")}</strong>
            <p>{t("cap4Desc")}</p>
          </div>
        </div>
      </div>

      <div className="settings-group">
        <h4 className="settings-group-title">{t("privacyTrust")}</h4>
        <p style={{ margin: "0", fontSize: "13.5px", color: "#64748b", lineHeight: "1.6" }}>
          {t("privacyTrustDesc")}
        </p>
      </div>

      <div className="settings-group">
        <h4 className="settings-group-title">{t("helpSupport")}</h4>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Support Helpdesk</span>
            <span className="settings-row-sub">Contact our technical and academic counseling team</span>
          </div>
          <span className="about-link">{t("supportEmail")}</span>
        </div>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Platform Guides & FAQs</span>
            <span className="settings-row-sub">Learn how to maximize career recommendations</span>
          </div>
          <span className="about-link">{t("docsUrl")}</span>
        </div>
      </div>

      <div className="about-footer">
        <p>{t("allRightsReserved")}</p>
      </div>
    </div>
  );
}
