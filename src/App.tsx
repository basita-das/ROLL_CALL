import { Menu } from 'lucide-react'
import { useCallback, useState } from 'react'
import { LoginPage } from './components/LoginPage'
import { Sidebar } from './components/Sidebar'
import { StudentProfileModal } from './components/StudentProfileModal'
import { Analytics } from './features/analytics/Analytics'
import { Dashboard } from './features/dashboard/Dashboard'
import { GradeRecords } from './features/records/GradeRecords'
import { Students } from './features/students/Students'
import { useLocalStorage } from './hooks/useLocalStorage'
import type { AppTab, AuthSession, GradeRecord, Student } from './types'
import { clearStored, readStored, writeStored } from './utils/storage'
import { MOCK_GRADE_RECORDS, MOCK_STUDENTS } from './utils/mockData'

const STORAGE_STUDENTS = 'students'
const STORAGE_GRADES = 'grade-records'
const STORAGE_AUTH = 'auth-session'

type AuthedAppProps = {
  session: AuthSession
  onSignOut: () => void
}

/** Main tracker UI — shown only after a valid admin login. */
function AuthenticatedApp({ session, onSignOut }: AuthedAppProps) {
  const [students, setStudents] = useLocalStorage<Student[]>(
    STORAGE_STUDENTS,
    MOCK_STUDENTS
  )
  const [gradeRecords, setGradeRecords] = useLocalStorage<GradeRecord[]>(
    STORAGE_GRADES,
    MOCK_GRADE_RECORDS
  )

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [profileStudent, setProfileStudent] = useState<Student | null>(null)

  const addGradeRecord = useCallback(
    (row: Omit<GradeRecord, 'id'>) => {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `gr-${Date.now()}-${Math.random().toString(16).slice(2)}`
      setGradeRecords((prev) => [...prev, { ...row, id }])
    },
    [setGradeRecords]
  )

  const updateStudent = useCallback(
    (updated: Student) => {
      setStudents((prev) =>
        prev.map((s) => (s.id === updated.id ? updated : s))
      )
      setProfileStudent((p) => (p?.id === updated.id ? updated : p))
    },
    [setStudents]
  )

  const mainContent = (() => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard students={students} gradeRecords={gradeRecords} />
      case 'students':
        return (
          <Students
            students={students}
            gradeRecords={gradeRecords}
            onViewProfile={(s) => setProfileStudent(s)}
          />
        )
      case 'records':
        return (
          <GradeRecords
            students={students}
            gradeRecords={gradeRecords}
            onAdd={addGradeRecord}
          />
        )
      case 'analytics':
        return <Analytics students={students} gradeRecords={gradeRecords} />
      default:
        return null
    }
  })()

  const sessionLabel = `Signed in as ${session.username}`

  return (
    <div className="flex min-h-screen bg-canvas text-fg">
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Sidebar
          active={activeTab}
          onSelect={setActiveTab}
          sessionLabel={sessionLabel}
          onSignOut={onSignOut}
        />
      </div>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden" id="mobile-nav">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full shadow-2xl">
            <Sidebar
              active={activeTab}
              onSelect={setActiveTab}
              onNavigate={() => setMobileNavOpen(false)}
              sessionLabel={sessionLabel}
              onSignOut={onSignOut}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-accent/30 bg-elevated/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="rounded-lg border-2 border-accent/30 bg-canvas p-2 text-fg shadow-sm hover:border-accent/50 hover:bg-elevated"
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-nav"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <span className="flex max-w-[11rem] items-center gap-2 truncate">
            <img
              src="/rollcall-logo.svg"
              alt=""
              width={28}
              height={28}
              className="size-7 shrink-0 rounded-md border border-accent/40"
            />
            <span className="font-header truncate text-xs font-bold tracking-wide text-accent">
              ROLL CALL
            </span>
          </span>
          <div className="w-9 shrink-0" aria-hidden />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {mainContent}
        </main>
      </div>

      <StudentProfileModal
        student={profileStudent}
        records={gradeRecords}
        onClose={() => setProfileStudent(null)}
        onSave={updateStudent}
      />
    </div>
  )
}

function parseStoredSession(raw: unknown): AuthSession | null {
  if (
    raw != null &&
    typeof raw === 'object' &&
    'username' in raw &&
    typeof (raw as AuthSession).username === 'string' &&
    (raw as AuthSession).username.length > 0
  ) {
    return { username: (raw as AuthSession).username }
  }
  return null
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() =>
    parseStoredSession(readStored<unknown>(STORAGE_AUTH, null))
  )

  const handleLogin = useCallback((next: AuthSession) => {
    writeStored(STORAGE_AUTH, next)
    setSession(next)
  }, [])

  const handleSignOut = useCallback(() => {
    clearStored(STORAGE_AUTH)
    setSession(null)
  }, [])

  if (!session) {
    return <LoginPage onSuccess={handleLogin} />
  }

  return <AuthenticatedApp session={session} onSignOut={handleSignOut} />
}
