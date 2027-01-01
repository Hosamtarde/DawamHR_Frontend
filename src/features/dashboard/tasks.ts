import type { TaskWithAssignees } from '@/features/tasks/types'
import { isAssignedTo, progressOf } from '@/features/tasks/utils'
import { openTaskStatuses, type TaskGlance, type WorkloadItem } from './types'

export const isOpen = (task: TaskWithAssignees) => openTaskStatuses.some((status) => status === task.task_status)

export const involves = (task: TaskWithAssignees, ids: readonly number[]) => ids.some((id) => isAssignedTo(task, id))

export const glance = (task: TaskWithAssignees, today: string): TaskGlance => ({
  taskId: task.task_id,
  title: task.task_title,
  deadline: task.deadline,
  status: task.task_status,
  progress: progressOf(task),
  overdue: task.deadline.slice(0, 10) < today,
})

export const workloadOf = (
  team: readonly { user_id: number; name: string }[],
  openTasks: readonly TaskWithAssignees[],
): WorkloadItem[] =>
  team.map((person) => ({
    userId: person.user_id,
    name: person.name,
    open: openTasks.filter((task) => isAssignedTo(task, person.user_id)).length,
  }))
