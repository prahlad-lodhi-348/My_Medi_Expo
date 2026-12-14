
/**
 * Backend base URL for mobile.
 * Prefer setting EXPO_PUBLIC_API_URL to your dev machine LAN IP.
 */
export function getBaseUrl(): string {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.5:8000/api";
  return baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
}


