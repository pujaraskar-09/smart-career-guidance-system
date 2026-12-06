export default function AuthWaves() {
  return (
    <div className="auth-waves-container" aria-hidden="true">
      <svg
        viewBox="0 0 400 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="auth-waves-svg"
        preserveAspectRatio="none"
      >
        {/* Layer 1: Soft Lavender underwave */}
        <path
          d="M0 80C60 50 140 120 220 75C290 35 340 90 400 65V180H0V80Z"
          fill="url(#waveGradLavender)"
          opacity="0.85"
        />
        {/* Layer 2: Soft Rose/Pink upper wave */}
        <path
          d="M0 115C80 85 160 145 240 105C310 70 360 125 400 100V180H0V115Z"
          fill="url(#waveGradPink)"
          opacity="0.92"
        />
        <defs>
          <linearGradient id="waveGradLavender" x1="0" y1="50" x2="400" y2="180" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f5f3ff" />
            <stop offset="0.6" stopColor="#ede9fe" />
            <stop offset="1" stopColor="#fae8ff" />
          </linearGradient>
          <linearGradient id="waveGradPink" x1="0" y1="80" x2="400" y2="180" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fdf2f8" />
            <stop offset="0.5" stopColor="#fce7f3" />
            <stop offset="1" stopColor="#fbcfe8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
