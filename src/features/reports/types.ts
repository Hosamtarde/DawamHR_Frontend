export const reportKinds = ['attendance', 'leave', 'payroll', 'performance', 'tasks', 'recruitment'] as const

export type ReportKind = (typeof reportKinds)[number]

export const hrOnlyKinds: readonly ReportKind[] = ['payroll', 'recruitment']

export const reportFormats = ['excel', 'pdf'] as const

export type ReportFormat = (typeof reportFormats)[number]

export type CellKind = 'text' | 'number' | 'percent' | 'money' | 'badge'

export type RatingKey = 'excellent' | 'veryGood' | 'good' | 'needsImprovement' | 'pending'

export interface ReportFilters {
  from: string
  to: string
  departmentId?: number
}

export interface AttendanceRow {
  employee: string
  department: string
  present: number
  late: number
  absent: number
  onLeave: number
  hours: number
  rate: number
}

export interface LeaveRow {
  employee: string
  department: string
  leaveType: string
  total: number
  used: number
  remaining: number
  usage: number
}

export interface PayrollRow {
  employee: string
  department: string
  month: string
  basic: number
  bonuses: number
  deductions: number
  loan: number
  net: number
}

export interface PerformanceRow {
  employee: string
  department: string
  plan: string
  score: number | null
}

export interface TasksRow {
  employee: string
  department: string
  total: number
  progress: number
  done: number
  overdue: number
  rate: number
}

export interface RecruitmentRow {
  position: string
  total: number
  pending: number
  shortlisted: number
  interview: number
  accepted: number
  rejected: number
}

export interface ReportRowMap {
  attendance: AttendanceRow
  leave: LeaveRow
  payroll: PayrollRow
  performance: PerformanceRow
  tasks: TasksRow
  recruitment: RecruitmentRow
}

export interface AttendanceRecord {
  employee: string
  department: string
  presentDays: number
  lateDays: number
  absentDays: number
  leaveDays: number
  totalHours: number
  attendanceRate: number
}

export interface LeaveRecord {
  employee: string
  department: string
  leaveType: string
  entitled: number
  usedDays: number
  remaining: number
  usageRate: number
}

export interface PayrollRecord {
  employee: string
  department: string
  salaryMonth: string
  basicSalary: number
  bonuses: number
  deductions: number
  loanPortion: number
  netSalary: number
}

export interface PerformanceRecord {
  employee: string
  department: string
  planName: string
  reviewer: string
  reviewStatus: string
  totalScore: number | null
  finalPercentage: number | null
}

export interface TasksRecord {
  employee: string
  department: string
  totalTasks: number
  completed: number
  inProgress: number
  overdue: number
  avgCompletion: number
  completionRate: number
}

export type RecruitmentRecord = RecruitmentRow & { acceptanceRate: number }

export interface ReportRecordMap {
  attendance: AttendanceRecord
  leave: LeaveRecord
  payroll: PayrollRecord
  performance: PerformanceRecord
  tasks: TasksRecord
  recruitment: RecruitmentRecord
}

export interface ReportPeriod {
  from: string
  to: string
}

export interface ReportResult<T> {
  title: string
  period: ReportPeriod
  columns: { key: string; label: string; type: 'text' | 'number' | 'money' | 'percent' | 'date'; width?: number }[]
  summary: { label: string; value: string | number }[]
  rows: T[]
  generatedAt: string
}

export type Keyed<T> = T & { row_id: number }

export type AnyReportRow = Keyed<ReportRowMap[ReportKind]>

export interface ReportColumn {
  key: string
  label: string
  kind: CellKind
}

export interface SummaryItem {
  label: string
  value: number
  kind?: CellKind
}

export interface ChartItem {
  label: string
  value: number
}

export interface ReportView {
  title: string
  columns: ReportColumn[]
  summary: SummaryItem[]
  chartTitle: string
  chart: ChartItem[]
  chartMax?: number
  chartKind: CellKind
}

export interface DepartmentPulse {
  departmentId: number
  department: string
  employees: number
  presentToday: number
  presenceRate: number
  pendingRequests: number
  overdueTasks: number
  pendingReviews: number
}

export interface DashboardTotals {
  employees: number
  presentToday: number
  pendingRequests: number
  overdueTasks: number
  pendingReviews: number
  newApplications: number | null
}

export interface DashboardReport {
  pulse: DepartmentPulse[]
  totals: DashboardTotals
}
