import type { GradeRecord, Student } from '../types'

/** Arithmetic mean; returns 0 for empty arrays (safe for UI). */
export function average(scores: number[]): number {
  if (scores.length === 0) return 0
  return scores.reduce((a, b) => a + b, 0) / scores.length
}

/** All scores for one student. */
export function scoresForStudent(
  records: GradeRecord[],
  studentId: string
): number[] {
  return records.filter((r) => r.studentId === studentId).map((r) => r.score)
}

/** Personal average for a student from grade rows. */
export function studentAverage(records: GradeRecord[], studentId: string): number {
  return average(scoresForStudent(records, studentId))
}

/** Map student id → display record for joins in tables. */
export function studentById(
  students: Student[]
): ReadonlyMap<string, Student> {
  return new Map(students.map((s) => [s.id, s]))
}

/** Sort ISO date strings ascending. */
export function compareIsoDate(a: string, b: string): number {
  return new Date(a).getTime() - new Date(b).getTime()
}
