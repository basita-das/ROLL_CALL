/**
 * Small, typed helpers around `localStorage` for predictable persistence.
 * Keeps JSON parse/stringify and error handling in one place.
 */

const KEY_PREFIX = 'spt:'

/** Build the persisted key name (namespaced to this app). */
export function storageKey(key: string): string {
  return `${KEY_PREFIX}${key}`
}

/**
 * Read and parse JSON from storage. On missing key, invalid JSON, or
 * runtime errors, returns `fallback` unchanged.
 */
export function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(storageKey(key))
    if (raw == null || raw === '') return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/** Serialize `value` to JSON under the namespaced key (best-effort). */
export function writeStored<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(value))
  } catch {
    /* Private mode / quota: ignore — app still works in-memory for the session */
  }
}

/** Remove a namespaced key (e.g. sign out clears session). */
export function clearStored(key: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(storageKey(key))
  } catch {
    /* ignore */
  }
}
