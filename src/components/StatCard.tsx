import type { LucideIcon } from 'lucide-react'

type IconTone = 'accent' | 'success' | 'warning' | 'danger'

const toneClass: Record<IconTone, string> = {
  accent: 'bg-accent/15 text-accent',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-alert/15 text-alert',
}

type StatCardProps = {
  title: string
  value: string | number
  hint?: string
  icon: LucideIcon
  iconTone?: IconTone
}

/** Dashboard metric tile — yellow-bordered panel on black. */
export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  iconTone = 'accent',
}: StatCardProps) {
  return (
    <article className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {title}
          </p>
          <p className="mt-2 font-body text-2xl font-semibold tabular-nums tracking-tight text-fg">
            {value}
          </p>
          {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
        </div>
        <div className={`rounded-lg p-2.5 ${toneClass[iconTone]}`}>
          <Icon className="size-5" aria-hidden />
        </div>
      </div>
    </article>
  )
}
