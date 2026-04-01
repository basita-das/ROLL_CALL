import { Lock } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import type { AuthSession } from '../types'
import { authenticate } from '../utils/adminAuth'

type LoginPageProps = {
  onSuccess: (session: AuthSession) => void
}

/**
 * Full-screen gate — hardcoded admins via `utils/adminAuth`.
 */
export function LoginPage({ onSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const session = authenticate(username, password)
    if (session) {
      onSuccess(session)
      return
    }
    setError('Invalid username or password.')
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center">
            <img
              src="/rollcall-logo.svg"
              alt="ROLL CALL"
              width={64}
              height={64}
              className="size-16 rounded-2xl border-2 border-accent/50 shadow-lg shadow-accent/20"
            />
          </div>
          <h1 className="font-header text-3xl font-bold tracking-tight text-accent">
            ROLL CALL
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with an administrator account.
          </p>
        </div>

        <div className="panel p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block font-body text-sm font-medium text-fg">
              Username
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1.5 w-full rounded-lg border-2 border-border bg-canvas px-3 py-2.5 font-body text-fg shadow-inner placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                placeholder="admin"
                required
              />
            </label>
            <label className="block font-body text-sm font-medium text-fg">
              Password
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border-2 border-border bg-canvas px-3 py-2.5 font-body text-fg shadow-inner placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                placeholder="••••••••"
                required
              />
            </label>

            {error ? (
              <p
                className="rounded-lg border-2 border-alert/40 bg-alert/10 px-3 py-2 text-sm text-alert"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-accent/80 bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground shadow-md transition-[filter] hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              <Lock className="size-4" aria-hidden />
              Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
