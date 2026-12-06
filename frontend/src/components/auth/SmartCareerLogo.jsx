export default function SmartCareerLogo({ size = 32, className = "" }) {
  return (
    <div className={`auth-brand-logo ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="auth-logo-icon"
      >
        {/* Cap Top Rhombus */}
        <path
          d="M18 5L33 13L18 21L3 13L18 5Z"
          fill="url(#capGrad)"
          stroke="#be185d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Cap Skull Underlayer */}
        <path
          d="M9 16.5V23.5C9 27.5 13 30.5 18 30.5C23 30.5 27 27.5 27 23.5V16.5"
          stroke="#9d174d"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Center Button & Tassel */}
        <circle cx="18" cy="13" r="2" fill="#ffffff" />
        <path
          d="M19.5 13.5L29 18V25"
          stroke="#fbcfe8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="25.5" r="1.5" fill="#f43f5e" />
        <defs>
          <linearGradient id="capGrad" x1="3" y1="5" x2="33" y2="21" gradientUnits="userSpaceOnUse">
            <stop stopColor="#db2777" />
            <stop offset="0.55" stopColor="#be185d" />
            <stop offset="1" stopColor="#9d174d" />
          </linearGradient>
        </defs>
      </svg>
      <div className="auth-brand-text">
        <span className="brand-title">Smart Career</span>
        <span className="brand-subtitle">Guidance</span>
      </div>
    </div>
  );
}
