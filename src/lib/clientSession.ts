export const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;
const STORAGE_KEY = "tv-user";

export interface ClientSessionUser {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
  expiresAt?: number;
}

/** Read the stored user from localStorage, returning null and clearing if the 12-hour window expired. */
export function readStoredUser<T extends ClientSessionUser = ClientSessionUser>(): T | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    if (!parsed || !parsed.name) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (typeof parsed.expiresAt === "number" && parsed.expiresAt <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Save user to localStorage with a 12-hour expiry timestamp and notify listeners. */
export function saveStoredUser(user: ClientSessionUser): void {
  try {
    const withExpiry: ClientSessionUser = {
      ...user,
      expiresAt: typeof user.expiresAt === "number" ? user.expiresAt : Date.now() + SESSION_DURATION_MS,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withExpiry));
    window.dispatchEvent(new Event("tv-user-updated"));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/** Clear localStorage session and notify listeners. */
export function clearStoredUser(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("tv-user-updated"));
  } catch {
    // Ignore storage errors
  }
}
