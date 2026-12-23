import { describe, expect, it, vi } from 'vitest'
import { loadTasks, saveTasks, STORAGE_KEY } from './storage'
import type { Task } from './tasks'

const task: Task = { id: '1', title: 'One', status: 'in-progress' }

describe('storage', () => {
  it('round-trips tasks under the versioned key', () => {
    saveTasks([task])
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify([task]))
    expect(loadTasks()).toEqual([task])
  })

  it('returns an empty list when nothing is stored', () => {
    expect(loadTasks()).toEqual([])
  })

  it.each([
    ['corrupt JSON', '{not json'],
    ['null', 'null'],
    ['not a list', '{"tasks":[]}'],
    ['non-object entry', '[1]'],
    ['null entry', '[null]'],
    ['missing id', '[{"title":"a","status":"todo"}]'],
    ['non-string title', '[{"id":"1","title":2,"status":"todo"}]'],
    ['blank title', '[{"id":"1","title":" ","status":"todo"}]'],
    ['unknown status', '[{"id":"1","title":"a","status":"later"}]'],
    ['duplicate ids', JSON.stringify([task, task])],
  ])('returns an empty list for %s', (_, raw) => {
    window.localStorage.setItem(STORAGE_KEY, raw)
    expect(loadTasks()).toEqual([])
  })

  it('survives reads and writes that throw', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    expect(loadTasks()).toEqual([])
    expect(() => saveTasks([task])).not.toThrow()
    expect(setItem).toHaveBeenCalled()
  })

  it('survives localStorage itself throwing on access', () => {
    const get = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    expect(loadTasks()).toEqual([])
    expect(() => saveTasks([task])).not.toThrow()
    expect(get).toHaveBeenCalledTimes(2)
  })
})
