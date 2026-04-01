import { AlertCircle, Medal } from 'lucide-react'
import { useMemo } from 'react'
import { Avatar } from '../../components/Avatar'
import type { GradeRecord, Student } from '../../types'
import { studentAverage } from '../../utils/analytics'
import { getStudentAvatarUrl } from '../../utils/avatars'

type AnalyticsProps = {
  students: Student[]
  gradeRecords: GradeRecord[]
}

type RankRow = { student: Student; average: number; assignments: number }

/** Leaderboard + at-risk list derived from grade averages (no duplicate state). */
export function Analytics({ students, gradeRecords }: AnalyticsProps) {
  const ranked: RankRow[] = useMemo(() => {
    return students
      .map((student) => {
        const mine = gradeRecords.filter((r) => r.studentId === student.id)
        return {
          student,
          average: studentAverage(gradeRecords, student.id),
          assignments: mine.length,
        }
      })
      .filter((r) => r.assignments > 0)
      .sort((a, b) => b.average - a.average)
  }, [students, gradeRecords])

  const needsAttention = useMemo(() => {
    return ranked
      .filter((r) => r.average < 65)
      .sort((a, b) => a.average - b.average)
  }, [ranked])

  const top = ranked.slice(0, 5)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-fg">Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Highlights from derived performance metrics.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-5">
          <div className="flex items-center gap-2">
            <Medal className="size-5 text-success" aria-hidden />
            <h2 className="text-sm font-semibold text-fg">Top performers</h2>
          </div>
          <p className="mt-1 text-xs text-muted">
            Students with at least one graded assignment, by average score.
          </p>
          <ol className="mt-4 space-y-3">
            {top.length === 0 ? (
              <li className="text-sm text-muted">No data yet.</li>
            ) : null}
            {top.map((row, i) => (
              <li
                key={row.student.id}
                className="flex items-center justify-between gap-3 rounded-lg border-2 border-accent/20 bg-canvas/80 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar
                    src={getStudentAvatarUrl(row.student)}
                    alt={row.student.name}
                    size="sm"
                  />
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-success/30 bg-success/15 text-xs font-bold text-success">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-fg">
                      {row.student.name}
                    </p>
                    <p className="text-xs text-muted">
                      {row.assignments} assignment
                      {row.assignments === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-success">
                  {row.average.toFixed(1)}%
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border-2 border-alert/40 bg-elevated p-5 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.95)]">
          <div className="flex items-center gap-2 text-warning">
            <AlertCircle className="size-5 shrink-0" aria-hidden />
            <h2 className="text-sm font-semibold text-fg">Needs attention</h2>
          </div>
          <p className="mt-1 text-xs text-muted">
            Average below 65% with at least one graded assignment.
          </p>
          <ul className="mt-4 space-y-2">
            {needsAttention.length === 0 ? (
              <li className="text-sm text-muted">No students flagged — great job.</li>
            ) : null}
            {needsAttention.map((row) => (
              <li
                key={row.student.id}
                className="flex items-center justify-between gap-2 rounded-lg border-2 border-alert/35 bg-alert/10 px-3 py-2 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Avatar
                    src={getStudentAvatarUrl(row.student)}
                    alt={row.student.name}
                    size="sm"
                  />
                  <span className="min-w-0 truncate font-medium text-fg">
                    {row.student.name}
                    <span className="font-normal text-muted">
                      {' '}
                      · {row.student.classGroup}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-alert">
                  {row.average.toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
