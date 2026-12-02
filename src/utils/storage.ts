import { STORAGE_PREFIX } from '../config';

// localStorage can throw (private mode, blocked storage), so every access is guarded.
// A failed read returns the fallback; a failed write is ignored and the app keeps working in memory.

const fullKey = (key: string) => `${STORAGE_PREFIX}:${key}`;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(fullKey(key));
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(fullKey(key), JSON.stringify(value));
  } catch {
    // Storage unavailable: the value still lives in React state for this page view.
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(fullKey(key));
  } catch {
    // Ignored, see writeStorage.
  }
}
