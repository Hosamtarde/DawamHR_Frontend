import { expect, test } from 'vitest'
import type { TaskStatus, TaskWithAssignees } from '@/features/tasks/types'
import { glance, involves, isOpen, workloadOf } from './tasks'

const task = (id: number, status: TaskStatus, progress: number, people: [userId: number, completion: number][]): TaskWithAssignees => ({
  task_id: id,
  assigned_by: 1,
  task_title: `Task ${id}`,
  description: 'Details',
  deadline: '2027-01-10',
  task_priority: 'high',
  task_status: status,
  created_at: '2026-12-25T16:44:54.364Z',
  assignees: people.map(([userId, completion]) => ({
    user_id: userId,
    first_name: 'Name',
    last_name: String(userId),
    profile_image: null,
    completion_percentage: completion,
    assigned_at: '2026-12-25T16:44:54.398Z',
  })),
  progress,
})

const tasks = [
  task(1, 'to-do', 25, [
    [2, 50],
    [9, 0],
  ]),
  task(2, 'in_progress', 60, [
    [2, 60],
    [3, 60],
  ]),
  task(3, 'completed', 100, [[3, 100]]),
  task(4, 'to-do', 0, []),
]

test('the workload counts the open tasks of each team member', () => {
  const team = [
    { user_id: 2, name: 'Sara' },
    { user_id: 3, name: 'Omar' },
    { user_id: 4, name: 'Lina' },
  ]
  expect(workloadOf(team, tasks.filter(isOpen))).toEqual([
    { userId: 2, name: 'Sara', open: 2 },
    { userId: 3, name: 'Omar', open: 1 },
    { userId: 4, name: 'Lina', open: 0 },
  ])
})

test('a task involves the team only when one of its assignees is in it', () => {
  expect(tasks.filter((item) => involves(item, [2, 4])).map((item) => item.task_id)).toEqual([1, 2])
})

test('a dashboard task shows the progress sent by the backend', () => {
  expect(tasks.map((item) => glance(item, '2027-01-02').progress)).toEqual([25, 60, 100, 0])
})

test('a dashboard task is overdue only after its deadline', () => {
  expect(glance(task(5, 'to-do', 0, []), '2027-01-10').overdue).toBe(false)
  expect(glance(task(5, 'to-do', 0, []), '2027-01-11').overdue).toBe(true)
})
