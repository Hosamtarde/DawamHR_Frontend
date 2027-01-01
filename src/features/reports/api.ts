import { http } from '@/lib/http'
import type {
  DashboardReport,
  DepartmentPulse,
  Keyed,
  ReportFilters,
  ReportFormat,
  ReportKind,
  ReportRecordMap,
  ReportResult,
  ReportRowMap,
} from './types'

const paths: Record<ReportKind, string> = {
  attendance: '/reports/attendance',
  leave: '/reports/leave-balances',
  payroll: '/reports/payroll',
  performance: '/reports/performance',
  tasks: '/reports/tasks',
  recruitment: '/reports/recruitment',
}

const toRow: { [K in ReportKind]: (record: ReportRecordMap[K]) => ReportRowMap[K] } = {
  attendance: (record) => ({
    employee: record.employee,
    department: record.department,
    present: record.presentDays,
    late: record.lateDays,
    absent: record.absentDays,
    onLeave: record.leaveDays,
    hours: record.totalHours,
    rate: record.attendanceRate,
  }),
  leave: (record) => ({
    employee: record.employee,
    department: record.department,
    leaveType: record.leaveType,
    total: record.entitled,
    used: record.usedDays,
    remaining: record.remaining,
    usage: record.usageRate,
  }),
  payroll: (record) => ({
    employee: record.employee,
    department: record.department,
    month: record.salaryMonth,
    basic: record.basicSalary,
    bonuses: record.bonuses,
    deductions: record.deductions,
    loan: record.loanPortion,
    net: record.netSalary,
  }),
  performance: (record) => ({
    employee: record.employee,
    department: record.department,
    plan: record.planName,
    score: record.finalPercentage,
  }),
  tasks: (record) => ({
    employee: record.employee,
    department: record.department,
    total: record.totalTasks,
    progress: record.inProgress,
    done: record.completed,
    overdue: record.overdue,
    rate: record.completionRate,
  }),
  recruitment: (record) => ({
    position: record.position,
    total: record.total,
    pending: record.pending,
    shortlisted: record.shortlisted,
    interview: record.interview,
    accepted: record.accepted,
    rejected: record.rejected,
  }),
}

function toDashboard(pulse: DepartmentPulse[]): DashboardReport {
  const total = (key: Exclude<keyof DepartmentPulse, 'department' | 'presenceRate'>) =>
    pulse.reduce((sum, row) => sum + row[key], 0)
  return {
    pulse,
    totals: {
      employees: total('employees'),
      presentToday: total('presentToday'),
      pendingRequests: total('pendingRequests'),
      overdueTasks: total('overdueTasks'),
      pendingReviews: total('pendingReviews'),
    },
  }
}

const query = (filters: ReportFilters) => ({
  from: filters.from,
  to: filters.to,
  ...(filters.departmentId ? { departmentId: filters.departmentId } : {}),
})

export const reportsApi = {
  dashboard: async () => toDashboard((await http.get<ReportResult<DepartmentPulse>>('/reports/dashboard')).rows),

  rows: async <K extends ReportKind>(kind: K, filters: ReportFilters): Promise<Keyed<ReportRowMap[K]>[]> => {
    const report = await http.get<ReportResult<ReportRecordMap[K]>>(paths[kind], query(filters))
    return report.rows.map((record, index) => ({ ...toRow[kind](record), row_id: index }))
  },

  file: (kind: ReportKind, filters: ReportFilters, format: ReportFormat) =>
    http.blob(paths[kind], { ...query(filters), format }),
}
