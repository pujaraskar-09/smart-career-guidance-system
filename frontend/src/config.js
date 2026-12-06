// =============================================================================
// CAREERGUIDE - DYNAMIC API & ENVIRONMENT CONFIGURATION
// =============================================================================
// Automatically adapts API base URL between:
// 1. Environment variable: import.meta.env.VITE_API_BASE_URL
// 2. Mobile LAN testing: http://<PC-LAN-IP>:8081 (derived from current hostname)
// 3. Local PC development: http://localhost:8081
// =============================================================================

export const getApiBaseUrl = () => {
  // 1. Explicitly configured via .env / Vite environment variable
  if (import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '');
  }

  // 2. Dynamic browser location detection
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    const hostname = window.location.hostname;

    // Localhost or 127.0.0.1 on the PC
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:8081';
    }

    // Mobile device / other PC on the same Wi-Fi / LAN network
    // The mobile device accesses frontend via http://<PC-LAN-IP>:5174,
    // so API requests must target http://<PC-LAN-IP>:8081
    return `${protocol}//${hostname}:8081`;
  }

  // Fallback for SSR / Node environment
  return 'http://localhost:8081';
};

export const API_BASE_URL = getApiBaseUrl();

export default API_BASE_URL;
