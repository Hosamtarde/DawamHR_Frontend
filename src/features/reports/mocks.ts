import { http, HttpResponse } from 'msw'
import { getLang } from '@/i18n/runtime'
import { findDepartment, mockDepartments, mockPeople, type MockPerson } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok } from '@/mocks/utils'
import type {
  AttendanceRecord,
  DashboardReport,
  LeaveRecord,
  PayrollRecord,
  PerformanceRecord,
  RecruitmentRecord,
  ReportFilters,
  ReportFormat,
  ReportKind,
  ReportPeriod,
  ReportResult,
  TasksRow,
} from './types'

const hr = ['hr_admin'] as const
const reviewers = ['hr_admin', 'manager'] as const

const datePattern = /^\d{4}-\d{2}-\d{2}$/

const pad = (value: number) => String(value).padStart(2, '0')

const round1 = (value: number) => Math.round(value * 10) / 10

const round2 = (value: number) => Math.round(value * 100) / 100

const text = (ar: string, en: string) => (getLang() === 'ar' ? ar : en)

const seeded = (seed: number) => {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

const nameOf = (person: MockPerson) => `${person.first_name} ${person.last_name}`

const departmentOf = (person: MockPerson) => findDepartment(person.department_id)?.department_name ?? '—'

function subtree(userId: number) {
  const ids = new Set([userId])
  let added = true
  while (added) {
    added = false
    for (const person of mockPeople) {
      if (person.reports_to !== null && ids.has(person.reports_to) && !ids.has(person.user_id)) {
        ids.add(person.user_id)
        added = true
      }
    }
  }
  return ids
}

function scoped(role: string, userId: number, departmentId?: number) {
  const allowed = role === 'hr_admin' ? null : subtree(userId)
  return mockPeople.filter(
    (person) =>
      person.status &&
      (!allowed || allowed.has(person.user_id)) &&
      (!departmentId || person.department_id === departmentId),
  )
}

function workdays(from: string, to: string) {
  const end = new Date(`${to}T00:00:00`)
  let count = 0
  const day = new Date(`${from}T00:00:00`)
  for (let step = 0; day <= end && step < 400; step += 1) {
    const weekday = day.getDay()
    if (weekday !== 5 && weekday !== 6) count += 1
    day.setDate(day.getDate() + 1)
  }
  return count
}

function seededMonths() {
  const now = new Date()
  return [-4, -3, -2, -1].map((offset) => {
    const date = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
  })
}

function attendanceRows(people: MockPerson[], filters: ReportFilters): AttendanceRecord[] {
  const days = workdays(filters.from, filters.to)
  return people.map((person) => {
    const random = seeded(person.user_id * 31 + 7)
    const late = Math.floor(random() * 0.12 * days)
    const absent = Math.floor(random() * 0.06 * days)
    const onLeave = Math.floor(random() * 0.1 * days)
    const present = Math.max(0, days - late - absent - onLeave)
    const working = days - onLeave
    return {
      employee: nameOf(person),
      department: departmentOf(person),
      presentDays: present,
      lateDays: late,
      absentDays: absent,
      leaveDays: onLeave,
      totalHours: round1((present + late) * (7 + random())),
      attendanceRate: working > 0 ? round1(((present + late) / working) * 100) : 0,
    }
  })
}

function leaveRows(people: MockPerson[]): LeaveRecord[] {
  const types = [
    { name: text('إجازة سنوية', 'Annual leave'), days: 21 },
    { name: text('إجازة مرضية', 'Sick leave'), days: 14 },
  ]
  return people.flatMap((person) =>
    types.map((type, index) => {
      const random = seeded(person.user_id * 53 + index * 7 + 3)
      const total = type.days + Math.floor(random() * 4)
      const used = Math.min(total, Math.floor(random() * total * 0.7))
      return {
        employee: nameOf(person),
        department: departmentOf(person),
        leaveType: type.name,
        entitled: total,
        usedDays: used,
        remaining: total - used,
        usageRate: round1((used / total) * 100),
      }
    }),
  )
}

function payrollRows(people: MockPerson[], filters: ReportFilters): PayrollRecord[] {
  const months = seededMonths().filter((key) => `${key}-01` >= filters.from && `${key}-01` <= filters.to)
  return months
    .flatMap((key, index) =>
      people.map((person) => {
        const random = seeded(person.user_id * 17 + Number(key.slice(5, 7)) * 389)
        const bonuses = random() > 0.7 ? Math.round(random() * 5 + 1) * 100 : 0
        const loanPortion = person.user_id === 5 && index > 0 ? 400 : 0
        const deductions = loanPortion + (random() > 0.92 ? person.basic_salary / 30 : 0)
        return {
          employee: nameOf(person),
          department: departmentOf(person),
          salaryMonth: key,
          basicSalary: person.basic_salary,
          bonuses,
          deductions: round2(deductions),
          loanPortion,
          netSalary: round2(person.basic_salary + bonuses - deductions),
        }
      }),
    )
    .sort((a, b) => b.salaryMonth.localeCompare(a.salaryMonth))
}

function performanceRows(people: MockPerson[]): PerformanceRecord[] {
  return people.flatMap((person) => {
    const random = seeded(person.user_id * 41 + 5)
    if (random() > 0.75) return []
    const score = person.user_id % 5 === 0 ? null : round1(55 + random() * 42)
    return [
      {
        employee: nameOf(person),
        department: departmentOf(person),
        planName: text('تقييم الربع الثالث', 'Q3 review'),
        reviewer: '—',
        reviewStatus: score === null ? 'Pending review' : 'Submitted',
        totalScore: score === null ? null : round2(score / 20),
        finalPercentage: score,
      },
    ]
  })
}

function tasksRows(people: MockPerson[], filters: ReportFilters): TasksRow[] {
  const days = workdays(filters.from, filters.to)
  return people
    .map((person) => {
      const random = seeded(person.user_id * 23 + 9)
      let total = Math.floor(random() * 7)
      if (days < 14) total = Math.floor(total / 2)
      const done = Math.floor(random() * (total + 1))
      let rest = total - done
      const cancelled = rest > 0 && random() > 0.8 ? 1 : 0
      rest -= cancelled
      const progress = Math.floor(random() * (rest + 1))
      const todo = rest - progress
      const overdue = Math.min(todo + progress, random() > 0.7 ? 1 : 0)
      return {
        employee: nameOf(person),
        department: departmentOf(person),
        total,
        todo,
        progress,
        done,
        cancelled,
        overdue,
        rate: total > 0 ? round1((done / total) * 100) : 0,
      }
    })
    .filter((row) => row.total > 0)
}

function recruitmentRows(filters: ReportFilters): RecruitmentRecord[] {
  const positions = [
    text('مطوّر واجهات', 'Frontend developer'),
    text('مطوّر خلفية', 'Backend developer'),
    text('محاسب', 'Accountant'),
    text('مندوب مبيعات', 'Sales representative'),
    text('موظف خدمة عملاء', 'Customer service agent'),
    text('أخصائي موارد بشرية', 'HR specialist'),
  ]
  const factor = Math.min(1, 0.3 + workdays(filters.from, filters.to) / 60)
  return positions.map((position, index) => {
    const random = seeded(index * 19 + 3)
    const total = Math.max(1, Math.ceil((2 + random() * 10) * factor))
    const accepted = Math.floor(random() * total * 0.3)
    const rejected = Math.floor(random() * (total - accepted) * 0.5)
    const rest = total - accepted - rejected
    const interview = Math.floor(random() * (rest + 1))
    const shortlisted = Math.floor(random() * (rest - interview + 1))
    return {
      position,
      total,
      pending: rest - interview - shortlisted,
      shortlisted,
      interview,
      accepted,
      rejected,
      acceptanceRate: round1((accepted / total) * 100),
    }
  })
}

function buildRows(kind: ReportKind, people: MockPerson[], filters: ReportFilters): object[] {
  switch (kind) {
    case 'attendance':
      return attendanceRows(people, filters)
    case 'leave':
      return leaveRows(people)
    case 'payroll':
      return payrollRows(people, filters)
    case 'performance':
      return performanceRows(people)
    case 'tasks':
      return tasksRows(people, filters)
    case 'recruitment':
      return recruitmentRows(filters)
  }
}

const reportTitles: Record<ReportKind, string> = {
  attendance: 'Attendance Report',
  leave: 'Leave Balances Report',
  payroll: 'Payroll Report',
  performance: 'Performance Review Report',
  tasks: 'Tasks Report',
  recruitment: 'Recruitment Report',
}

const reportOf = <T extends object>(title: string, period: ReportPeriod, rows: T[]): ReportResult<T> => ({
  title,
  period,
  columns: Object.entries(rows[0] ?? {}).map(([key, value]) => ({
    key,
    label: key,
    type: typeof value === 'number' ? 'number' : 'text',
  })),
  summary: [{ label: 'Rows', value: rows.length }],
  rows,
  generatedAt: new Date().toISOString(),
})

function dashboardOf(people: MockPerson[], isHr: boolean): DashboardReport {
  const ids = new Set(people.map((person) => person.department_id))
  const pulse = mockDepartments
    .filter((department) => ids.has(department.department_id))
    .map((department) => {
      const members = people.filter((person) => person.department_id === department.department_id)
      const present = members.filter((person) => person.today === 'present' || person.today === 'late').length
      const random = seeded(department.department_id * 13 + 1)
      return {
        departmentId: department.department_id,
        department: department.department_name,
        employees: members.length,
        presentToday: present,
        presenceRate: round1((present / members.length) * 100),
        pendingRequests: Math.floor(random() * 4),
        overdueTasks: Math.floor(random() * 3),
        pendingReviews: Math.floor(random() * 3),
      }
    })
    .sort((a, b) => b.employees - a.employees)
  const total = (pick: (row: (typeof pulse)[number]) => number) => pulse.reduce((sum, row) => sum + pick(row), 0)
  return {
    pulse,
    totals: {
      employees: total((row) => row.employees),
      presentToday: total((row) => row.presentToday),
      pendingRequests: total((row) => row.pendingRequests),
      overdueTasks: total((row) => row.overdueTasks),
      pendingReviews: total((row) => row.pendingReviews),
      newApplications: isHr ? 4 : null,
    },
  }
}

function csvOf(rows: object[]) {
  const first = rows[0]
  if (!first) return '\uFEFF'
  const keys = Object.keys(first)
  const quote = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const lines = rows.map((row) => keys.map((key) => quote((row as Record<string, unknown>)[key])).join(','))
  return `\uFEFF${[keys.map(quote).join(','), ...lines].join('\n')}`
}

const pdfBody = [
  '%PDF-1.1',
  '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj',
  '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj',
  '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 120]>>endobj',
  'trailer<</Root 1 0 R>>',
  '%%EOF',
].join('\n')

function fileResponse(kind: ReportKind, rows: object[], format: ReportFormat, filters: ReportFilters) {
  const name = `${kind}-report-${filters.from}-${filters.to}`
  if (format === 'pdf') {
    return new HttpResponse(pdfBody, {
      headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${name}.pdf"` },
    })
  }
  return new HttpResponse(csvOf(rows), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}.xlsx"` },
  })
}

type QueryCheck =
  | { ok: false; errors: string[] }
  | { ok: true; filters: ReportFilters; format: 'json' | ReportFormat }

function parseQuery(url: URL): QueryCheck {
  const from = url.searchParams.get('from') ?? ''
  const to = url.searchParams.get('to') ?? ''
  const department = url.searchParams.get('departmentId')
  const format = url.searchParams.get('format') ?? 'json'
  const errors: string[] = []
  const validDate = (value: string) => datePattern.test(value) && !Number.isNaN(new Date(`${value}T00:00:00`).getTime())
  if (!validDate(from)) errors.push('from must be a valid ISO 8601 date string')
  if (!validDate(to)) errors.push('to must be a valid ISO 8601 date string')
  if (department !== null && !/^\d+$/.test(department)) errors.push('departmentId must be an integer number')
  if (!['json', 'excel', 'pdf'].includes(format)) errors.push('format must be one of the following values: json, excel, pdf')
  if (errors.length === 0 && from > to) errors.push('from must not be after to')
  if (errors.length > 0) return { ok: false, errors }
  const filters: ReportFilters = { from, to, ...(department ? { departmentId: Number(department) } : {}) }
  return { ok: true, filters, format: format as 'json' | ReportFormat }
}

function reportHandler(path: string, kind: ReportKind, roles: Parameters<typeof authenticate>[1]) {
  return http.get(api(path), async ({ request }) => {
    await latency()
    const session = authenticate(request, roles)
    if (session instanceof Response) return session
    const url = new URL(request.url)
    const check = parseQuery(url)
    if (!check.ok) return fail(400, check.errors, url.pathname)
    const people = scoped(session.role, session.user_id, check.filters.departmentId)
    const rows = buildRows(kind, people, check.filters)
    if (check.format !== 'json') return fileResponse(kind, rows, check.format, check.filters)
    return ok(reportOf(reportTitles[kind], { from: check.filters.from, to: check.filters.to }, rows))
  })
}

export const handlers = [
  http.get(api('/reports/dashboard'), async ({ request }) => {
    await latency()
    const session = authenticate(request, reviewers)
    if (session instanceof Response) return session
    const people = scoped(session.role, session.user_id)
    return ok(dashboardOf(people, session.role === 'hr_admin'))
  }),
  reportHandler('/reports/attendance', 'attendance', reviewers),
  reportHandler('/reports/leave-balances', 'leave', reviewers),
  reportHandler('/reports/performance', 'performance', reviewers),
  reportHandler('/reports/tasks', 'tasks', reviewers),
  reportHandler('/reports/payroll', 'payroll', hr),
  reportHandler('/reports/recruitment', 'recruitment', hr),
]
