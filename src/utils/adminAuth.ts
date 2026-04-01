import type { AuthSession } from '../types'

/**
 * Demo-only hardcoded admins (not suitable for production).
 * Accounts: admin / admin123 · coordinator / progress2026
 * Replace with a real backend or env-based secrets before shipping.
 */
const HARDCODED_ADMINS: ReadonlyArray<{
  username: string
  password: string
}> = [
  { username: 'admin', password: 'admin123' },
  { username: 'coordinator', password: 'progress2026' },
]

/**
 * Returns a session if credentials match a known admin; otherwise `null`.
 */
export function authenticate(
  username: string,
  password: string
): AuthSession | null {
  const u = username.trim()
  const entry = HARDCODED_ADMINS.find(
    (a) => a.username.toLowerCase() === u.toLowerCase() && a.password === password
  )
  return entry ? { username: entry.username } : null
}
