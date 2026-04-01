import { Mail, School, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { GradeRecord, Student } from '../types'
import { compareIsoDate, studentAverage } from '../utils/analytics'
import { getStudentAvatarUrl } from '../utils/avatars'
import { Avatar } from './Avatar'

type StudentProfileModalProps = {
  student: Student | null
  records: GradeRecord[]
  onClose: () => void
  onSave: (student: Student) => void
}

type ContentProps = {
  student: Student
  records: GradeRecord[]
  onClose: () => void
  onSave: (student: Student) => void
}

/** `key={student.id}` remounts so photo draft resets per student. */
function StudentProfileModalContent({
  student,
  records,
  onClose,
  onSave,
}: ContentProps) {
  const [photoUrl, setPhotoUrl] = useState(student.photoUrl ?? '')

  const rows = useMemo(
    () =>
      [...records]
        .filter((r) => r.studentId === student.id)
        .sort((a, b) => compareIsoDate(b.date, a.date)),
    [records, student.id]
  )

  const avg = studentAverage(records, student.id)

  const previewStudent: Student = {
    ...student,
    photoUrl: photoUrl.trim() || undefined,
  }

  const handleSavePhoto = () => {
    onSave({
      ...student,
      photoUrl: photoUrl.trim() || undefined,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-title"
      className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-t-2xl border-2 border-accent/50 bg-elevated shadow-[0_12px_48px_-12px_rgba(0,0,0,0.95)] sm:rounded-2xl"
    >
      <div className="flex flex-col gap-4 border-b-2 border-accent/25 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <Avatar
            src={getStudentAvatarUrl(previewStudent)}
            alt={student.name}
            size="lg"
          />
          <div>
            <h2 id="profile-title" className="text-lg font-semibold text-fg">
              {student.name}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Average:{' '}
              <span className="font-medium text-accent">
                {rows.length ? `${avg.toFixed(1)}%` : '—'}
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 self-start rounded-lg border border-accent/25 p-2 text-muted hover:bg-canvas hover:text-fg"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto px-5 py-4">
        <div className="rounded-lg border-2 border-accent/25 bg-canvas/40 p-3">
          <label className="block text-xs font-medium text-muted">
            Student photo (image URL)
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://…"
              className="mt-1 w-full rounded-lg border-2 border-border bg-canvas px-3 py-2 text-sm text-fg placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </label>
          <button
            type="button"
            onClick={handleSavePhoto}
            className="mt-2 rounded-lg border-2 border-accent/60 bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground hover:brightness-110"
          >
            Save photo
          </button>
        </div>

        <ul className="space-y-2 text-sm text-muted">
          <li className="flex items-center gap-2">
            <Mail className="size-4 shrink-0 text-muted" aria-hidden />
            <a
              href={`mailto:${student.email}`}
              className="text-accent hover:underline"
            >
              {student.email}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <School className="size-4 shrink-0 text-muted" aria-hidden />
            <span className="text-fg">Class {student.classGroup}</span>
          </li>
          {student.enrolledAt ? (
            <li className="text-xs text-muted">Enrolled {student.enrolledAt}</li>
          ) : null}
        </ul>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
            Recent grades
          </h3>
          {rows.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No records yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-border rounded-lg border-2 border-accent/20 bg-canvas/50">
              {rows.slice(0, 12).map((r) => {
                const pSrc = r.participantPhotoUrl?.trim()
                  ? r.participantPhotoUrl
                  : getStudentAvatarUrl(student)
                return (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar
                        src={pSrc}
                        alt={`${student.name} — ${r.subject}`}
                        size="sm"
                      />
                      <span className="min-w-0 truncate text-fg">
                        {r.subject}
                        <span className="text-muted">
                          {' '}
                          · {new Date(r.date).toLocaleDateString()}
                        </span>
                      </span>
                    </div>
                    <span className="shrink-0 font-medium tabular-nums text-fg">
                      {r.score}%
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

/** Profile: avatar, editable photo URL, recent grades (participant images per row when set). */
export function StudentProfileModal({
  student,
  records,
  onClose,
  onSave,
}: StudentProfileModalProps) {
  if (!student) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
        aria-label="Close profile"
        onClick={onClose}
      />
      <StudentProfileModalContent
        key={student.id}
        student={student}
        records={records}
        onClose={onClose}
        onSave={onSave}
      />
    </div>
  )
}
