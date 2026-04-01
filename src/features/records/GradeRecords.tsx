import { Plus } from 'lucide-react'
import type { FormEvent } from 'react'
import { useMemo, useState } from 'react'
import { Avatar } from '../../components/Avatar'
import type { GradeRecord, Student, Subject } from '../../types'
import { studentById } from '../../utils/analytics'
import { getParticipantAvatarUrl } from '../../utils/avatars'

const SUBJECTS: Subject[] = [
  'Math',
  'Science',
  'English',
  'History',
  'Arts',
]

type GradeRecordsProps = {
  students: Student[]
  gradeRecords: GradeRecord[]
  onAdd: (record: Omit<GradeRecord, 'id'>) => void
}

/** Central grade log + add form; optional participant image per row. */
export function GradeRecords({
  students,
  gradeRecords,
  onAdd,
}: GradeRecordsProps) {
  const lookup = useMemo(() => studentById(students), [students])

  const sorted = useMemo(
    () =>
      [...gradeRecords].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [gradeRecords]
  )

  const [studentId, setStudentId] = useState(students[0]?.id ?? '')
  const [subject, setSubject] = useState<Subject>('Math')
  const [score, setScore] = useState('85')
  const [date, setDate] = useState(() =>
    new Date().toISOString().slice(0, 16)
  )
  const [notes, setNotes] = useState('')
  const [participantPhotoUrl, setParticipantPhotoUrl] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const sid = studentId || students[0]?.id
    if (!sid) {
      setFormError('Add at least one student first.')
      return
    }
    const n = Number(score)
    if (Number.isNaN(n) || n < 0 || n > 100) {
      setFormError('Score must be between 0 and 100.')
      return
    }
    const iso = new Date(date).toISOString()
    const p = participantPhotoUrl.trim()
    onAdd({
      studentId: sid,
      subject,
      score: n,
      date: iso,
      notes: notes.trim() || '—',
      ...(p ? { participantPhotoUrl: p } : {}),
    })
    setNotes('')
    setParticipantPhotoUrl('')
  }

  const inputClass =
    'mt-1 w-full rounded-lg border-2 border-border bg-canvas px-3 py-2 text-sm text-fg shadow-inner focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30'

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-fg">Grade records</h1>
        <p className="mt-1 text-sm text-muted">
          Full assignment log and quick entry for new scores.
        </p>
      </header>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold text-fg">Add record</h2>
        <form
          onSubmit={handleSubmit}
          className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <label className="block text-xs font-medium text-muted">
            Student
            <select
              value={studentId || students[0]?.id}
              onChange={(e) => setStudentId(e.target.value)}
              className={inputClass}
              required
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-muted">
            Subject
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className={inputClass}
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-muted">
            Score (0–100)
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className={inputClass}
              required
            />
          </label>
          <label className="block text-xs font-medium text-muted sm:col-span-2 lg:col-span-1">
            Date
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
              required
            />
          </label>
          <label className="block text-xs font-medium text-muted sm:col-span-2 lg:col-span-3">
            Participant photo (optional image URL)
            <input
              type="url"
              value={participantPhotoUrl}
              onChange={(e) => setParticipantPhotoUrl(e.target.value)}
              placeholder="Override roster photo for this entry"
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-medium text-muted sm:col-span-2 lg:col-span-3">
            Notes
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context for this entry"
              className={inputClass}
            />
          </label>
          <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg border-2 border-accent/80 bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-md transition-[filter] hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              <Plus className="size-4" aria-hidden />
              Add record
            </button>
            {formError ? (
              <p className="text-sm text-alert" role="alert">
                {formError}
              </p>
            ) : null}
          </div>
        </form>
      </section>

      <div className="panel overflow-hidden p-0">
        <div className="border-b-2 border-accent/25 px-4 py-3">
          <h2 className="text-sm font-semibold text-fg">All entries</h2>
          <p className="text-xs text-muted">
            {sorted.length} record{sorted.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b-2 border-accent/20 bg-canvas text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Photo</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((r) => {
                const s = lookup.get(r.studentId)
                const src = getParticipantAvatarUrl(r, s)
                return (
                  <tr key={r.id} className="hover:bg-canvas/80">
                    <td className="px-4 py-2">
                      <Avatar
                        src={src}
                        alt={s?.name ?? 'Participant'}
                        size="sm"
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">
                      {new Date(r.date).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-fg">{s?.name ?? r.studentId}</td>
                    <td className="px-4 py-3 text-fg">{r.subject}</td>
                    <td className="px-4 py-3 tabular-nums font-medium text-fg">
                      {r.score}%
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-muted">
                      {r.notes}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {sorted.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted">
            No grade records yet.
          </p>
        ) : null}
      </div>
    </div>
  )
}
