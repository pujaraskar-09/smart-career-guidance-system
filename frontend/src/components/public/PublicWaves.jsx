export default function PublicWaves() {
  return (
    <div className="public-waves-container" aria-hidden="true">
      <svg
        className="public-waves-svg"
        viewBox="0 0 1440 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <path
          d="M0,40 C320,100 480,0 720,50 C960,100 1120,20 1440,60 L1440,120 L0,120 Z"
          fill="url(#waveGrad1)"
          opacity="0.35"
        />
        <path
          d="M0,70 C360,20 600,100 900,40 C1140,0 1320,80 1440,50 L1440,120 L0,120 Z"
          fill="url(#waveGrad2)"
          opacity="0.5"
        />
        <path
          d="M0,85 C240,60 480,110 720,80 C960,50 1200,95 1440,75 L1440,120 L0,120 Z"
          fill="url(#waveGrad3)"
          opacity="0.75"
        />
        <defs>
          <linearGradient id="waveGrad1" x1="0" y1="0" x2="1440" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f472b6" />
            <stop offset="0.5" stopColor="#c084fc" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="waveGrad2" x1="0" y1="0" x2="1440" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fbcfe8" />
            <stop offset="0.5" stopColor="#e9d5ff" />
            <stop offset="1" stopColor="#f472b6" />
          </linearGradient>
          <linearGradient id="waveGrad3" x1="0" y1="0" x2="1440" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fdf2f8" />
            <stop offset="0.5" stopColor="#f5f3ff" />
            <stop offset="1" stopColor="#fdf4f8" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
