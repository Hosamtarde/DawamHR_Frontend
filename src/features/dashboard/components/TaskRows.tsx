import { Link } from 'react-router'
import { Progress } from '@/components/ui'
import type { TaskStatus } from '@/features/tasks/types'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { dictionary } from '../i18n'
import type { TaskGlance } from '../types'

const statusKeys = {
  'to-do': 'dash.ts.to-do',
  in_progress: 'dash.ts.in_progress',
  completed: 'dash.ts.completed',
  cancelled: 'dash.ts.cancelled',
} as const satisfies Record<TaskStatus, string>

interface TaskRowsProps {
  tasks: TaskGlance[]
  showStatus?: boolean
  barClassName?: string
}

export function TaskRows({ tasks, showStatus = false, barClassName = 'w-28' }: TaskRowsProps) {
  const { t } = useI18n(dictionary)
  return (
    <ul className="divide-y divide-ink-100">
      {tasks.map((task) => (
        <li key={task.taskId}>
          <Link
            to={`/tasks/${task.taskId}`}
            className="flex items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-brand-50/50"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-ink-900">{task.title}</span>
              <span className={cn('text-xs', task.overdue ? 'font-medium text-danger' : 'text-ink-500')}>
                {showStatus ? `${formatDate(task.deadline)} · ${t(statusKeys[task.status])}` : formatDate(task.deadline)}
              </span>
            </span>
            <Progress
              value={task.progress}
              tone={task.overdue ? 'danger' : 'brand'}
              showValue
              label={task.title}
              className={barClassName}
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}
