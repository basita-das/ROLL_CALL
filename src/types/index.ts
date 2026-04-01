/**
 * Core domain types for the Student Progress Tracker.
 * Single source of truth for entities persisted via localStorage.
 */

/** Supported subjects across grade entries. */
export type Subject = 'Math' | 'Science' | 'English' | 'History' | 'Arts'

/** A learner enrolled in the program. */
export interface Student {
  id: string
  name: string
  email: string
  /** Homeroom or cohort label, e.g. "10-A". */
  classGroup: string
  /** ISO enrollment date (optional display). */
  enrolledAt?: string
  /** Optional profile / roster photo (HTTPS URL). */
  photoUrl?: string
}

/** One graded assignment / assessment row. */
export interface GradeRecord {
  id: string
  studentId: string
  subject: Subject
  /** Clamped 0–100 in the UI; stored as number. */
  score: number
  /** ISO 8601 datetime string. */
  date: string
  notes: string
  /**
   * Optional image for this row’s participant (e.g. snapshot at assessment).
   * If omitted, the student’s roster `photoUrl` is shown.
   */
  participantPhotoUrl?: string
}

/** Aggregates shown on the dashboard (all derived from grades + rosters). */
export interface DashboardStats {
  totalStudents: number
  /** Mean score across all assignments, 0 if none. */
  averageScore: number
  /** Total count of grade records (= "assignments logged"). */
  assignmentCount: number
  /** Students whose personal average is strictly below 65%. */
  atRiskCount: number
}

/** Primary app navigation keys (drives tab content in `App`). */
export type AppTab = 'dashboard' | 'students' | 'records' | 'analytics'

/** Persisted admin session after successful login (see `auth-session` storage key). */
export interface AuthSession {
  username: string
}

