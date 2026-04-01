import type { GradeRecord, Student } from '../types'

/**
 * Avatar URL for a student: saved `photoUrl`, else deterministic DiceBear fallback
 * (MIT-licensed API — suitable when no custom image is set).
 */
export function getStudentAvatarUrl(student: Student): string {
  const url = student.photoUrl?.trim()
  if (url) return url
  return `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(student.id)}`
}

/**
 * Image shown for a grade row’s participant: optional per-record override,
 * otherwise the roster student photo.
 */
export function getParticipantAvatarUrl(
  record: GradeRecord,
  student: Student | undefined
): string {
  const custom = record.participantPhotoUrl?.trim()
  if (custom) return custom
  if (student) return getStudentAvatarUrl(student)
  return `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(record.studentId)}`
}
