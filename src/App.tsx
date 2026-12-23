import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { AddTaskForm } from './AddTaskForm'
import { loadTasks, saveTasks } from './storage'
import { TaskCard } from './TaskCard'
import { STATUSES, STATUS_LABELS, tasksReducer, type Status, type Task } from './tasks'

function createId() {
  // crypto.randomUUID is missing on plain-HTTP origins other than localhost.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export default function App() {
  const [initialTasks] = useState(loadTasks)
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks)
  const [editingId, setEditingId] = useState<string | null>(null)
  // Element to focus after the next render, when the focused one goes away.
  const focusId = useRef<string | null>(null)

  useLayoutEffect(() => {
    if (focusId.current === null) return
    document.getElementById(focusId.current)?.focus()
    focusId.current = null
  })

  useEffect(() => {
    // Don't overwrite unreadable stored data until the user changes something.
    if (tasks !== initialTasks) saveTasks(tasks)
  }, [tasks, initialTasks])

  function stopEditing(id: string) {
    setEditingId(null)
    focusId.current = `rename-${id}`
  }

  function rename(id: string, title: string) {
    dispatch({ type: 'rename', id, title })
    stopEditing(id)
  }

  function move(id: string, status: Status) {
    dispatch({ type: 'move', id, status })
    focusId.current = `task-${id}`
  }

  function remove(task: Task) {
    const column = tasks.filter((other) => other.status === task.status)
    const index = column.indexOf(task)
    const neighbor = column[index + 1] ?? column[index - 1]
    dispatch({ type: 'delete', id: task.id })
    focusId.current = neighbor ? `task-${neighbor.id}` : `column-${task.status}`
  }

  return (
    <main>
      <h1>Task board</h1>
      <AddTaskForm onAdd={(title) => dispatch({ type: 'add', id: createId(), title })} />
      <div className="board">
        {STATUSES.map((status) => {
          const column = tasks.filter((task) => task.status === status)
          return (
            <section key={status} className="column" aria-labelledby={`column-${status}`}>
              <h2 id={`column-${status}`} tabIndex={-1}>
                {STATUS_LABELS[status]}{' '}
                <span className="count">
                  {column.length} {column.length === 1 ? 'task' : 'tasks'}
                </span>
              </h2>
              <ul>
                {column.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    editing={task.id === editingId}
                    onEdit={() => setEditingId(task.id)}
                    onCancel={() => stopEditing(task.id)}
                    onRename={(title) => rename(task.id, title)}
                    onMove={(to) => move(task.id, to)}
                    onDelete={() => remove(task)}
                  />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </main>
  )
}
