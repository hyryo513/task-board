import { STATUSES, type Task } from './tasks'

// Bump the version when the stored shape changes.
export const STORAGE_KEY = 'task-board:v1'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  const { id, title, status } = value as Record<string, unknown>
  return (
    typeof id === 'string' &&
    typeof title === 'string' &&
    title.trim() !== '' &&
    STATUSES.some((known) => known === status)
  )
}

/** Returns the stored tasks, or an empty list if they are missing or unusable. */
export function loadTasks(): Task[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(data) || !data.every(isTask)) return []
    if (new Set(data.map((task) => task.id)).size !== data.length) return []
    return data
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Storage is full or blocked. The board keeps working for this visit.
  }
}
