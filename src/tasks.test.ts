import { describe, expect, it } from 'vitest'
import { tasksReducer, type Task } from './tasks'

const tasks: Task[] = [
  { id: '1', title: 'One', status: 'todo' },
  { id: '2', title: 'Two', status: 'done' },
]

describe('tasksReducer', () => {
  it('adds a trimmed task to To do', () => {
    const next = tasksReducer(tasks, { type: 'add', id: '3', title: '  Three ' })
    expect(next[2]).toEqual({ id: '3', title: 'Three', status: 'todo' })
  })

  it('rejects blank titles on add and rename', () => {
    expect(tasksReducer(tasks, { type: 'add', id: '3', title: '   ' })).toBe(tasks)
    expect(tasksReducer(tasks, { type: 'rename', id: '1', title: ' ' })).toBe(tasks)
  })

  it('renames with a trimmed title', () => {
    const next = tasksReducer(tasks, { type: 'rename', id: '1', title: ' Uno ' })
    expect(next.map((task) => task.title)).toEqual(['Uno', 'Two'])
  })

  it('deletes a task', () => {
    expect(tasksReducer(tasks, { type: 'delete', id: '1' })).toEqual([tasks[1]])
  })

  it('moves a task to the end of another column', () => {
    const next = tasksReducer(tasks, { type: 'move', id: '1', status: 'done' })
    expect(next).toEqual([tasks[1], { id: '1', title: 'One', status: 'done' }])
  })

  it('ignores a move to the same column or of an unknown task', () => {
    expect(tasksReducer(tasks, { type: 'move', id: '1', status: 'todo' })).toBe(tasks)
    expect(tasksReducer(tasks, { type: 'move', id: 'x', status: 'done' })).toBe(tasks)
  })
})
