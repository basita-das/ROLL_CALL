import { Eye, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Avatar } from '../../components/Avatar'
import type { GradeRecord, Student } from '../../types'
import { studentAverage } from '../../utils/analytics'
import { getStudentAvatarUrl } from '../../utils/avatars'

type StudentsProps = {
  students: Student[]
  gradeRecords: GradeRecord[]
  onViewProfile: (student: Student) => void
}

/** Searchable roster with cohort filter and profile drill-in. */
export function Students({
  students,
  gradeRecords,
  onViewProfile,
}: StudentsProps) {
  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState<string>('all')

  const classGroups = useMemo(() => {
    const set = new Set(students.map((s) => s.classGroup))
    return [...set].sort()
  }, [students])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students.filter((s) => {
      const matchClass = classFilter === 'all' || s.classGroup === classFilter
      const hay = `${s.name} ${s.email} ${s.classGroup}`.toLowerCase()
      const matchQ = q === '' || hay.includes(q)
      return matchClass && matchQ
    })
  }, [students, query, classFilter])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-fg">Students</h1>
        <p className="mt-1 text-sm text-muted">
          Search and filter the roster; open a profile for detail.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            placeholder="Search name, email, or class…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border-2 border-border bg-canvas py-2.5 pl-10 pr-3 text-sm text-fg placeholder:text-muted shadow-inner focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            aria-label="Search students"
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <label htmlFor="class-filter" className="text-xs text-muted">
            Class
          </label>
          <select
            id="class-filter"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border-2 border-border bg-canvas px-3 py-2 text-sm text-fg shadow-inner focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          >
            <option value="all">All groups</option>
            {classGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="panel overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b-2 border-accent/30 bg-canvas text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Photo</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Avg</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((s) => {
                const hasGrades = gradeRecords.some((r) => r.studentId === s.id)
                const avg = studentAverage(gradeRecords, s.id)
                return (
                  <tr key={s.id} className="hover:bg-canvas/80">
                    <td className="px-4 py-2">
                      <Avatar
                        src={getStudentAvatarUrl(s)}
                        alt={s.name}
                        size="sm"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-fg">{s.name}</p>
                      <p className="text-xs text-muted">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 text-fg">{s.classGroup}</td>
                    <td className="px-4 py-3 tabular-nums text-fg">
                      {hasGrades ? `${avg.toFixed(1)}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onViewProfile(s)}
                        className="inline-flex items-center gap-1.5 rounded-lg border-2 border-accent/35 bg-canvas px-3 py-1.5 text-xs font-medium text-fg shadow-sm transition-colors hover:border-accent hover:bg-accent/10 hover:text-accent"
                      >
                        <Eye className="size-3.5" aria-hidden />
                        View profile
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted">
            No students match your filters.
          </p>
        ) : null}
      </div>
    </div>
  )
}
