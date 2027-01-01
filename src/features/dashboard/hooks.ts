import { useAuth } from '@/app/auth/context'
import { useAttendanceList, useTodayRecord } from '@/features/attendance/hooks'
import { todayIso } from '@/features/attendance/utils'
import { useMyBalances } from '@/features/leave/hooks'
import { useOrgCircle } from '@/features/org-chart/hooks'
import { useMyPayslips } from '@/features/payroll/hooks'
import { useMyReviews } from '@/features/performance/hooks'
import { useApplications } from '@/features/recruitment/hooks'
import { useDashboardReport } from '@/features/reports/hooks'
import { useRequests } from '@/features/requests/hooks'
import type { HrRequest } from '@/features/requests/types'
import { useTasks } from '@/features/tasks/hooks'
import type { TaskWithAssignees } from '@/features/tasks/types'
import {
  listLimit,
  lowBalanceDays,
  openTaskStatuses,
  teamLimit,
  upcomingDays,
  type DayPart,
  type ScheduleEvent,
  type TaskGlance,
  type TeamMemberToday,
  type WorkloadItem,
} from './types'

interface QueryState {
  isPending: boolean
  isError: boolean
  refetch: () => unknown
}

function settle(queries: readonly QueryState[]) {
  return {
    isPending: queries.some((query) => query.isPending),
    isError: queries.some((query) => query.isError),
    refetch: () => {
      queries.forEach((query) => void query.refetch())
    },
  }
}

const pad = (value: number) => String(value).padStart(2, '0')

function shiftDays(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const ageInDays = (iso: string, today: string) =>
  Math.max(0, Math.round((Date.parse(today) - Date.parse(iso.slice(0, 10))) / 86_400_000))

const inRange = (value: string, from: string, to: string) => {
  const day = value.slice(0, 10)
  return day >= from && day <= to
}

export function dayPartOf(hour = new Date().getHours()): DayPart {
  return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
}

const isOpen = (task: TaskWithAssignees) => openTaskStatuses.some((status) => status === task.task_status)

const involves = (task: TaskWithAssignees, ids: readonly number[]) =>
  task.assignees.some((item) => ids.includes(item.user_id))

function glance(task: TaskWithAssignees, ids: readonly number[], today: string): TaskGlance {
  const rows = task.assignees.filter((item) => ids.includes(item.user_id))
  const progress = rows.length
    ? Math.round(rows.reduce((sum, item) => sum + Number(item.completion_percentage), 0) / rows.length)
    : 0
  return {
    taskId: task.task_id,
    title: task.task_title,
    deadline: task.deadline,
    status: task.task_status,
    progress,
    overdue: task.deadline.slice(0, 10) < today,
  }
}

const byDeadline = (a: TaskGlance, b: TaskGlance) => a.deadline.localeCompare(b.deadline)

const pendingFor = (rows: readonly HrRequest[], userId: number | null) =>
  rows.filter((row) => row.request_status === 'pending' && row.user_id !== userId)

export function useHrDashboard() {
  const { user } = useAuth()
  const userId = user?.user_id ?? null
  const today = todayIso()
  const end = shiftDays(today, upcomingDays)
  const report = useDashboardReport()
  const requests = useRequests()
  const tasks = useTasks()
  const applications = useApplications()

  const pending = pendingFor(requests.data ?? [], userId).sort((a, b) => a.created_at.localeCompare(b.created_at))
  const oldestDays = pending[0] ? ageInDays(pending[0].created_at, today) : 0

  const interviews = (applications.data?.data ?? []).filter(
    (item) => item.interview_at !== null && inRange(item.interview_at, today, end),
  )
  const interviewEvents = interviews.map(
    (item): ScheduleEvent => ({
      id: `interview-${item.application_id}`,
      at: item.interview_at ?? '',
      kind: 'interview',
      subject: item.applicant_name,
      extra: item.applied_position,
      to: `/recruitment/${item.application_id}`,
    }),
  )
  const deadlineEvents = (tasks.data ?? [])
    .filter((task) => isOpen(task) && inRange(task.deadline, today, end))
    .map(
      (task): ScheduleEvent => ({
        id: `deadline-${task.task_id}`,
        at: task.deadline,
        kind: 'deadline',
        subject: task.task_title,
        extra: null,
        to: `/tasks/${task.task_id}`,
      }),
    )
  const schedule = [...interviewEvents, ...deadlineEvents].sort((a, b) => a.at.localeCompare(b.at))

  return {
    ...settle([report, requests, tasks, applications]),
    totals: report.data?.totals ?? null,
    pulse: report.data?.pulse ?? [],
    pending,
    oldestDays,
    schedule,
    interviewsWeek: interviews.length,
    interviewsToday: interviewEvents.filter((event) => event.at.startsWith(today)).length,
  }
}

export function useManagerDashboard() {
  const { user } = useAuth()
  const userId = user?.user_id ?? null
  const today = todayIso()
  const circle = useOrgCircle()
  const requests = useRequests()
  const tasks = useTasks()
  const attendance = useAttendanceList()

  const team = circle.data?.directReports ?? []
  const teamIds = team.map((person) => person.user_id)
  const todayRows = (attendance.data?.data ?? []).filter((row) => row.attendance_date === today)
  const members = team.map(
    (person): TeamMemberToday => ({
      userId: person.user_id,
      name: person.name,
      attendance: todayRows.find((row) => row.user_id === person.user_id)?.attendance_status ?? null,
    }),
  )
  const present = members.filter((member) => member.attendance === 'present' || member.attendance === 'late').length

  const open = (tasks.data ?? []).filter((task) => isOpen(task) && involves(task, teamIds))
  const glances = open.map((task) => glance(task, teamIds, today)).sort(byDeadline)
  const workload = team.map(
    (person): WorkloadItem => ({
      userId: person.user_id,
      name: person.name,
      open: open.filter((task) => task.assignees.some((item) => item.user_id === person.user_id)).length,
    }),
  )

  return {
    ...settle([circle, requests, tasks, attendance]),
    pending: pendingFor(requests.data ?? [], userId).sort((a, b) => a.created_at.localeCompare(b.created_at)),
    members,
    shownMembers: members.slice(0, teamLimit),
    present,
    openCount: open.length,
    overdueCount: glances.filter((item) => item.overdue).length,
    attention: glances.slice(0, listLimit),
    workload,
  }
}

export function useEmployeeDashboard() {
  const { user } = useAuth()
  const userId = user?.user_id ?? null
  const today = todayIso()
  const tasks = useTasks()
  const requests = useRequests()
  const balances = useMyBalances()
  const payslips = useMyPayslips()
  const reviews = useMyReviews()
  const todayRecord = useTodayRecord(userId)

  const mine = (tasks.data ?? [])
    .filter(isOpen)
    .map((task) => glance(task, userId === null ? [] : [userId], today))
    .sort(byDeadline)
  const balance = balances.data?.[0] ?? null
  const payslip = [...(payslips.data?.data ?? [])].sort((a, b) => b.salary_month.localeCompare(a.salary_month))[0] ?? null
  const review =
    (reviews.data ?? [])
      .filter((item) => item.review_status === 'submitted')
      .sort((a, b) => (b.submitted_at ?? '').localeCompare(a.submitted_at ?? ''))[0] ?? null
  const myRequests = (requests.data ?? [])
    .filter((row) => row.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, listLimit)

  return {
    ...settle([
      tasks,
      requests,
      balances,
      payslips,
      reviews,
      { isPending: todayRecord.isPending, isError: false, refetch: () => undefined },
    ]),
    record: todayRecord.record,
    tasks: mine,
    overdueCount: mine.filter((item) => item.overdue).length,
    balance,
    lowBalance: balance !== null && balance.available_days <= lowBalanceDays,
    payslip,
    review,
    requests: myRequests,
  }
}
