import { getBaseUrl as getConfiguredBaseUrl } from "../api/baseUrl";

/**
 * Returns the configured backend base URL.
 */
export function getBaseUrl(): string {
  return getConfiguredBaseUrl();
}

export const API_URL = getBaseUrl();
