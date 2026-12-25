import type { KeyboardEvent } from 'react'

/**
 * Props that make a clickable row (tr, li) reachable with Tab and usable with Enter or Space,
 * like a button. Keys pressed inside a child (for example a text box) are ignored.
 */
export function rowActivation(onActivate: () => void, current = false) {
  return {
    tabIndex: 0,
    'aria-current': current ? ('true' as const) : undefined,
    onClick: onActivate,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.target !== e.currentTarget) return
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onActivate()
      }
    },
  }
}
