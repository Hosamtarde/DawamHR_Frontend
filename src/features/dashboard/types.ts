import type { AttendanceStatus } from '@/components/shared'
import type { TaskStatus } from '@/features/tasks/types'

export type DayPart = 'morning' | 'afternoon' | 'evening'

export type ScheduleKind = 'interview' | 'deadline'

export interface ScheduleEvent {
  id: string
  at: string
  kind: ScheduleKind
  subject: string
  extra: string | null
  to: string
}

export interface TaskGlance {
  taskId: number
  title: string
  deadline: string
  status: TaskStatus
  progress: number
  overdue: boolean
}

export interface TeamMemberToday {
  userId: number
  name: string
  attendance: AttendanceStatus | null
}

export interface WorkloadItem {
  userId: number
  name: string
  open: number
}

export const openTaskStatuses = ['to-do', 'in_progress'] as const satisfies readonly TaskStatus[]

export const upcomingDays = 6

export const lowBalanceDays = 3

export const listLimit = 4

export const teamLimit = 6
