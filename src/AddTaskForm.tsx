import { useState, type SubmitEvent } from 'react'

export function AddTaskForm({ onAdd }: { onAdd: (title: string) => void }) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState(false)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!title.trim()) {
      setError(true)
      return
    }
    onAdd(title)
    setTitle('')
    setError(false)
  }

  return (
    <form className="add-task" onSubmit={submit}>
      <label htmlFor="new-task">New task</label>
      <div className="row">
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={error}
          aria-describedby={error ? 'new-task-error' : undefined}
        />
        <button type="submit">Add task</button>
      </div>
      {error && (
        <p id="new-task-error" className="error" role="alert">
          Enter a title.
        </p>
      )}
    </form>
  )
}
