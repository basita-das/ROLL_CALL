import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react'
import type { AppTab } from '../types'
import logoRc from '../assets/logoRc.png'

const NAV: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'records', label: 'Grade Records', icon: ClipboardList },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

type SidebarProps = {
  active: AppTab
  onSelect: (tab: AppTab) => void
  onNavigate?: () => void
  sessionLabel?: string
  onSignOut?: () => void
}

/** Black rail with yellow accent borders + active states. */
export function Sidebar({
  active,
  onSelect,
  onNavigate,
  sessionLabel,
  onSignOut,
}: SidebarProps) {
  return (
    <aside
      className="flex h-full w-64 shrink-0 flex-col border-r-2 border-accent/35 bg-canvas text-fg"
      aria-label="Main navigation"
    >
      <div className="flex items-center gap-3 border-b-2 border-accent/25 px-4 py-5">
        <img
          src={logoRc}
          alt="ROLL CALL"
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-lg border-2 border-accent/60 shadow-md shadow-accent/15"
        />
        <div className="min-w-0">
          <p className="font-header truncate text-sm font-bold tracking-wide text-accent">
            ROLL CALL
          </p>
          <p className="truncate text-xs text-muted">Attendance & progress</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5 p-3">
        {NAV.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id)
                onNavigate?.()
              }}
              className={`flex w-full items-center gap-3 rounded-lg border-2 px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                isActive
                  ? 'border-accent/55 bg-elevated text-fg shadow-[inset_0_0_0_1px_rgba(234,179,8,0.12)]'
                  : 'border-transparent text-muted hover:border-accent/25 hover:bg-elevated/60 hover:text-fg'
              }`}
            >
              <Icon
                className={`size-[18px] shrink-0 ${isActive ? 'text-accent' : 'text-muted'}`}
                aria-hidden
              />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {onSignOut ? (
        <div className="mt-auto border-t-2 border-accent/25 p-3">
          {sessionLabel ? (
            <p className="mb-2 truncate px-1 text-xs text-muted">{sessionLabel}</p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              onSignOut()
              onNavigate?.()
            }}
            className="flex w-full items-center gap-3 rounded-lg border-2 border-transparent px-3 py-2.5 text-left text-sm font-medium text-muted transition-colors hover:border-accent/20 hover:bg-elevated/80 hover:text-fg"
          >
            <LogOut className="size-[18px] shrink-0 text-muted" aria-hidden />
            Sign out
          </button>
        </div>
      ) : null}
    </aside>
  )
}
