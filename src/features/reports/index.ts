import { ChartColumn } from 'lucide-react'
import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { ReportsHubPage } from './pages/ReportsHubPage'
import {
  AttendanceReportPage,
  LeaveReportPage,
  PayrollReportPage,
  PerformanceReportPage,
  RecruitmentReportPage,
  TasksReportPage,
} from './pages/ReportPages'

const hr = ['hr_admin'] as const
const reviewers = ['hr_admin', 'manager'] as const

export default defineFeature({
  id: 'reports',
  routes: [
    { path: '/reports', Component: ReportsHubPage },
    { path: '/reports/attendance', Component: AttendanceReportPage },
    { path: '/reports/leave', Component: LeaveReportPage },
    { path: '/reports/payroll', Component: PayrollReportPage },
    { path: '/reports/performance', Component: PerformanceReportPage },
    { path: '/reports/tasks', Component: TasksReportPage },
    { path: '/reports/recruitment', Component: RecruitmentReportPage },
  ],
  access: [
    ['/reports', reviewers],
    ['/reports/attendance', reviewers],
    ['/reports/leave', reviewers],
    ['/reports/payroll', hr],
    ['/reports/performance', reviewers],
    ['/reports/tasks', reviewers],
    ['/reports/recruitment', hr],
  ],
  nav: [
    {
      id: 'reports',
      label: 'nav.reports',
      to: '/reports',
      icon: ChartColumn,
      group: 'insights',
      paths: ['/reports'],
      roles: reviewers,
      tabs: [
        { label: 'tab.overview', to: '/reports' },
        { label: 'tab.reportAttendance', to: '/reports/attendance' },
        { label: 'tab.reportLeave', to: '/reports/leave' },
        { label: 'tab.reportPayroll', to: '/reports/payroll', roles: hr },
        { label: 'tab.reportPerformance', to: '/reports/performance' },
      ],
    },
  ],
  dictionary,
})
