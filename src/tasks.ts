export const STATUSES = ['todo', 'in-progress', 'done'] as const

export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  done: 'Done',
}

export interface Task {
  id: string
  title: string
  status: Status
}

export type TaskAction =
  | { type: 'add'; id: string; title: string }
  | { type: 'rename'; id: string; title: string }
  | { type: 'delete'; id: string }
  | { type: 'move'; id: string; status: Status }

export function tasksReducer(tasks: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'add': {
      const title = action.title.trim()
      if (!title) return tasks
      return [...tasks, { id: action.id, title, status: 'todo' }]
    }
    case 'rename': {
      const title = action.title.trim()
      if (!title) return tasks
      return tasks.map((task) => (task.id === action.id ? { ...task, title } : task))
    }
    case 'delete':
      return tasks.filter((task) => task.id !== action.id)
    case 'move': {
      const moved = tasks.find((task) => task.id === action.id)
      if (!moved || moved.status === action.status) return tasks
      // A moved task goes to the end of its new column.
      return [...tasks.filter((task) => task !== moved), { ...moved, status: action.status }]
    }
  }
}
