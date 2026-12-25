import { describe, expect, it, vi } from 'vitest'
import type { KeyboardEvent } from 'react'
import { rowActivation } from '../apps/a11y'

const key = (k: string, onRow = true) => {
  const row = {}
  return { key: k, target: row, currentTarget: onRow ? row : {}, preventDefault: vi.fn() } as unknown as KeyboardEvent
}

describe('rowActivation (keyboard access to clickable rows)', () => {
  it('is focusable and marks the current row', () => {
    expect(rowActivation(() => {}).tabIndex).toBe(0)
    expect(rowActivation(() => {}, true)['aria-current']).toBe('true')
    expect(rowActivation(() => {}, false)['aria-current']).toBeUndefined()
  })

  it('activates on Enter and Space only', () => {
    const fn = vi.fn()
    const { onKeyDown } = rowActivation(fn)
    onKeyDown(key('Enter'))
    onKeyDown(key(' '))
    onKeyDown(key('a'))
    onKeyDown(key('Tab'))
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('ignores keys typed inside a child element', () => {
    const fn = vi.fn()
    rowActivation(fn).onKeyDown(key('Enter', false))
    expect(fn).not.toHaveBeenCalled()
  })
})
