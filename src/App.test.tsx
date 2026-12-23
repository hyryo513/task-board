import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './storage'

function setup() {
  const user = userEvent.setup()
  const view = render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return { user, ...view }
}

const column = (name: string) => screen.getByRole('region', { name: new RegExp(`^${name}`) })
const button = (name: string) => screen.getByRole('button', { name })
const card = (name: string) => screen.getByRole('listitem', { name })

async function add(user: ReturnType<typeof userEvent.setup>, title: string) {
  await user.type(screen.getByLabelText('New task'), `${title}{Enter}`)
}

describe('App', () => {
  it('shows three empty columns with counts', () => {
    setup()
    for (const name of ['To do', 'In progress', 'Done']) {
      expect(within(column(name)).getByRole('heading')).toHaveTextContent(`${name} 0 tasks`)
    }
  })

  it('adds a trimmed task to To do and rejects a blank one', async () => {
    const { user } = setup()
    await add(user, '   ')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a title.')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()

    await user.clear(screen.getByLabelText('New task'))
    await add(user, '  Write docs  ')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(within(column('To do')).getByRole('listitem')).toHaveAccessibleName('Write docs')
    expect(within(column('To do')).getByRole('heading')).toHaveTextContent('1 task')
  })

  it('moves a task between columns by keyboard and focuses it', async () => {
    const { user } = setup()
    await add(user, 'Ship')
    button('Move to Done: Ship').focus()
    await user.keyboard('{Enter}')
    expect(within(column('Done')).getByRole('listitem')).toBe(card('Ship'))
    expect(card('Ship')).toHaveFocus()

    button('Move to In progress: Ship').focus()
    await user.keyboard(' ')
    expect(within(column('In progress')).getByRole('listitem')).toBe(card('Ship'))
    expect(card('Ship')).toHaveFocus()
  })

  it('renames a task and returns focus to its Rename button', async () => {
    const { user } = setup()
    await add(user, 'Old')
    await user.click(button('Rename: Old'))
    const input = screen.getByRole('textbox', { name: 'New title for Old' })
    expect(input).toHaveFocus()
    await user.clear(input)
    await user.keyboard('{Enter}')
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(input, '  New {Enter}')
    expect(card('New')).toBeInTheDocument()
    expect(button('Rename: New')).toHaveFocus()
  })

  it.each(['Escape', 'Cancel'])('cancels a rename with %s', async (how) => {
    const { user } = setup()
    await add(user, 'Keep')
    await user.click(button('Rename: Keep'))
    await user.type(screen.getByRole('textbox', { name: 'New title for Keep' }), ' changed')
    if (how === 'Escape') await user.keyboard('{Escape}')
    else await user.click(button('Cancel'))
    expect(card('Keep')).toBeInTheDocument()
    expect(button('Rename: Keep')).toHaveFocus()
  })

  it('deletes tasks and keeps focus on a neighbor, then the column heading', async () => {
    const { user } = setup()
    for (const title of ['A', 'B', 'C']) await add(user, title)

    await user.click(button('Delete: B'))
    expect(card('C')).toHaveFocus()
    await user.click(button('Delete: C'))
    expect(card('A')).toHaveFocus()
    await user.click(button('Delete: A'))
    expect(within(column('To do')).getByRole('heading')).toHaveFocus()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('keeps tasks across a reload', async () => {
    const first = setup()
    await add(first.user, 'Persist')
    await first.user.click(button('Move to Done: Persist'))
    first.unmount()

    setup()
    expect(within(column('Done')).getByRole('listitem')).toHaveAccessibleName('Persist')
  })

  it('leaves unreadable stored data alone until a change is made', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{not json')
    const { user } = setup()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('{not json')

    await add(user, 'Fresh')
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain('Fresh')
  })

  it('works when localStorage throws', async () => {
    for (const method of ['getItem', 'setItem'] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new Error('blocked')
      })
    }
    const { user } = setup()
    await add(user, 'Still here')
    expect(card('Still here')).toBeInTheDocument()
  })
})
