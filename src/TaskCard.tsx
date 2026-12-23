import { useState, type SubmitEvent } from 'react'
import { STATUSES, STATUS_LABELS, type Status, type Task } from './tasks'

interface TaskCardProps {
  task: Task
  editing: boolean
  onEdit: () => void
  onCancel: () => void
  onRename: (title: string) => void
  onMove: (status: Status) => void
  onDelete: () => void
}

export function TaskCard({ task, editing, onEdit, onCancel, onRename, onMove, onDelete }: TaskCardProps) {
  return (
    <li id={`task-${task.id}`} className="card" tabIndex={-1} aria-labelledby={`title-${task.id}`}>
      {editing ? (
        <RenameForm task={task} onRename={onRename} onCancel={onCancel} />
      ) : (
        <>
          <p id={`title-${task.id}`} className="title">
            {task.title}
          </p>
          <div className="actions">
            <button id={`rename-${task.id}`} type="button" aria-label={`Rename: ${task.title}`} onClick={onEdit}>
              Rename
            </button>
            {STATUSES.filter((status) => status !== task.status).map((status) => (
              <button
                key={status}
                type="button"
                aria-label={`Move to ${STATUS_LABELS[status]}: ${task.title}`}
                onClick={() => onMove(status)}
              >
                Move to {STATUS_LABELS[status]}
              </button>
            ))}
            <button type="button" aria-label={`Delete: ${task.title}`} onClick={onDelete}>
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  )
}

function RenameForm({ task, onRename, onCancel }: Pick<TaskCardProps, 'task' | 'onRename' | 'onCancel'>) {
  const [title, setTitle] = useState(task.title)
  const [error, setError] = useState(false)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (title.trim()) onRename(title)
    else setError(true)
  }

  return (
    <form onSubmit={submit} onKeyDown={(event) => event.key === 'Escape' && onCancel()}>
      {/* Keeps the card named while its title is being edited. */}
      <label id={`title-${task.id}`} htmlFor={`input-${task.id}`}>
        New title for {task.title}
      </label>
      <input
        id={`input-${task.id}`}
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        aria-invalid={error}
        aria-describedby={error ? `error-${task.id}` : undefined}
      />
      {error && (
        <p id={`error-${task.id}`} className="error" role="alert">
          Enter a title.
        </p>
      )}
      <div className="actions">
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
