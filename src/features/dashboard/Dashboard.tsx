import { AlertTriangle, BarChart2, BookOpen, Users } from 'lucide-react'
import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StatCard } from '../../components/StatCard'
import type { DashboardStats, GradeRecord, Student } from '../../types'
import { average, studentAverage } from '../../utils/analytics'

const ACCENT = '#eab308'
const CHART_GRID = '#27272a'
const CHART_TICK = '#a1a1aa'

type DashboardProps = {
  students: Student[]
  gradeRecords: GradeRecord[]
}

/** Summary metrics + performance trend (weekly mean score). */
export function Dashboard({ students, gradeRecords }: DashboardProps) {
  const stats: DashboardStats = useMemo(() => {
    const scores = gradeRecords.map((r) => r.score)
    const assignmentCount = gradeRecords.length
    const averageScore = average(scores)
    const atRiskCount = students.filter((s) => {
      const avg = studentAverage(gradeRecords, s.id)
      const hasData = gradeRecords.some((r) => r.studentId === s.id)
      return hasData && avg < 65
    }).length

    return {
      totalStudents: students.length,
      averageScore,
      assignmentCount,
      atRiskCount,
    }
  }, [students, gradeRecords])

  const trendData = useMemo(() => {
    const byWeek = new Map<number, { label: string; scores: number[] }>()
    for (const r of gradeRecords) {
      const d = new Date(r.date)
      if (Number.isNaN(d.getTime())) continue
      const day = d.getUTCDay()
      const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1)
      const monday = new Date(d)
      monday.setUTCDate(diff)
      monday.setUTCHours(0, 0, 0, 0)
      const key = monday.getTime()
      const label = monday.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      })
      const entry = byWeek.get(key) ?? { label, scores: [] as number[] }
      entry.scores.push(r.score)
      byWeek.set(key, entry)
    }
    return [...byWeek.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, { label, scores }]) => ({
        week: label,
        avg: average(scores),
      }))
  }, [gradeRecords])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-fg">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Snapshot of enrollment, performance, and workload.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total students"
          value={stats.totalStudents}
          icon={Users}
          hint="Active roster"
          iconTone="success"
        />
        <StatCard
          title="Avg score"
          value={
            gradeRecords.length
              ? `${stats.averageScore.toFixed(1)}%`
              : '—'
          }
          icon={BarChart2}
          hint="Across all assignments"
          iconTone="accent"
        />
        <StatCard
          title="Assignments"
          value={stats.assignmentCount}
          icon={BookOpen}
          hint="Grade entries logged"
          iconTone="accent"
        />
        <StatCard
          title="At-risk students"
          value={stats.atRiskCount}
          icon={AlertTriangle}
          hint="Average below 65%"
          iconTone="danger"
        />
      </section>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold text-fg">Performance trend</h2>
        <p className="mt-0.5 text-xs text-muted">
          Weekly average score across all subjects (derived from grade log).
        </p>
        <div className="mt-4 h-72 w-full">
          {trendData.length === 0 ? (
            <p className="flex h-full items-center justify-center text-sm text-muted">
              Add grade records to see trends.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                <XAxis
                  dataKey="week"
                  tick={{ fontSize: 11, fill: CHART_TICK }}
                  axisLine={{ stroke: CHART_GRID }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: CHART_TICK }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: `2px solid ${ACCENT}`,
                    backgroundColor: '#0c0c0c',
                    color: '#fafafa',
                    fontSize: 12,
                  }}
                  formatter={(v) => [
                    typeof v === 'number' ? `${v.toFixed(1)}%` : '—',
                    'Avg',
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="avg"
                  stroke={ACCENT}
                  strokeWidth={2}
                  dot={{ r: 3, fill: ACCENT }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </div>
  )
}
