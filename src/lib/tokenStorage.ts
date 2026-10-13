/**
 * Token Storage — Phase 4.5
 *
 * Persists the Laravel Sanctum admin API token in localStorage so the
 * admin session survives page reloads and new tabs.
 *
 * NOTE: The token is only a bearer credential. All authorization rules
 * are enforced by the Laravel backend.
 */

const TOKEN_KEY = 'nyh_admin_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (e) {
    console.warn('Unable to persist auth token:', e);
  }
}

export function clearAuthToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}
