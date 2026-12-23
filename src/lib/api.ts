/**
 * Base URL of the optional Yalla 30 Python AI backend (FastAPI + SmolLM2).
 *
 * The mobile app is fully functional offline thanks to its built-in Smart
 * Guide and local proximity engine. If you run the Python backend, set
 * EXPO_PUBLIC_API_BASE_URL at build time:
 *   EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000        (Android emulator)
 *   EXPO_PUBLIC_API_BASE_URL=http://localhost:8000       (iOS simulator)
 *   EXPO_PUBLIC_API_BASE_URL=http://192.168.1.50:8000    (physical device on LAN)
 *   EXPO_PUBLIC_API_BASE_URL=https://api.example.com     (production HTTPS)
 */
export function getApiBaseUrl(): string {
  const configured = String(process.env.EXPO_PUBLIC_API_BASE_URL ?? '')
    .trim()
    .replace(/\/+$/, '');
  return configured;
}
