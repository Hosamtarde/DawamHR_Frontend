import { expect, test } from 'vitest'
import type { TaskAssignee } from './types'
import { assigneeRef, canManageTask, isAssignedTo, progressOf } from './utils'

const assignee = (userId: number, completion = 0): TaskAssignee => ({
  user_id: userId,
  first_name: 'Sara',
  last_name: 'Ahmad',
  profile_image: null,
  completion_percentage: completion,
  assigned_at: '2026-12-25T16:44:54.398Z',
})

test('an assignee is shown with the name and image sent by the backend', () => {
  expect(assigneeRef({ ...assignee(7), profile_image: '/uploads/sara.png' })).toEqual({
    userId: 7,
    name: 'Sara Ahmad',
    src: '/uploads/sara.png',
  })
  expect(assigneeRef(assignee(7)).src).toBeNull()
})

test.each([
  [0, 0],
  [62.5, 63],
  [33.3, 33],
  [100, 100],
])('the backend progress %d is shown as the whole percent %d', (progress, shown) => {
  expect(progressOf({ progress })).toBe(shown)
})

test('a task is mine only when I am one of its assignees', () => {
  const task = { assignees: [assignee(2), assignee(3)] }
  expect(isAssignedTo(task, 3)).toBe(true)
  expect(isAssignedTo(task, 4)).toBe(false)
  expect(isAssignedTo({ assignees: [] }, 3)).toBe(false)
})

test('a manager manages the tasks they created or that involve their team', () => {
  const manager = { role: 'manager', userId: 14 } as const
  const team = new Set([14, 2])
  expect(canManageTask({ assigned_by: 1, assignees: [assignee(2)] }, manager, team)).toBe(true)
  expect(canManageTask({ assigned_by: 1, assignees: [assignee(9)] }, manager, team)).toBe(false)
  expect(canManageTask({ assigned_by: 1, assignees: [] }, manager, team)).toBe(false)
  expect(canManageTask({ assigned_by: 14, assignees: [] }, manager, team)).toBe(true)
})
