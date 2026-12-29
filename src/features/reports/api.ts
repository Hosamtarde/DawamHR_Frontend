import { http } from '@/lib/http'
import type { DashboardReport, Keyed, ReportFilters, ReportFormat, ReportKind, ReportRowMap } from './types'

const paths: Record<ReportKind, string> = {
  attendance: '/reports/attendance',
  leave: '/reports/leave-balances',
  payroll: '/reports/payroll',
  performance: '/reports/performance',
  tasks: '/reports/tasks',
  recruitment: '/reports/recruitment',
}

const query = (filters: ReportFilters) => ({
  from: filters.from,
  to: filters.to,
  ...(filters.departmentId ? { departmentId: filters.departmentId } : {}),
})

export const reportsApi = {
  dashboard: () => http.get<DashboardReport>('/reports/dashboard'),

  rows: async <K extends ReportKind>(kind: K, filters: ReportFilters): Promise<Keyed<ReportRowMap[K]>[]> => {
    const rows = await http.get<ReportRowMap[K][]>(paths[kind], query(filters))
    return rows.map((row, index) => ({ ...row, row_id: index }))
  },

  file: (kind: ReportKind, filters: ReportFilters, format: ReportFormat) =>
    http.blob(paths[kind], { ...query(filters), format }),
}
