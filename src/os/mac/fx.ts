import type { AppId } from '../../core/types'

// macOS-style window animations, done with the Web Animations API so each one can run
// before the store changes (the window must still be on screen while it animates).

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function dockIcon(app: AppId): DOMRect | null {
  const el = document.querySelector(`[data-dock-app="${app}"]`)
  return el ? el.getBoundingClientRect() : null
}

/** Transform (origin top-left) that shrinks the window onto its dock icon. */
function toIcon(r: DOMRect, i: DOMRect) {
  const s = Math.max(0.04, i.width / r.width)
  const dx = i.left + i.width / 2 - r.left - (s * r.width) / 2
  const dy = i.top + i.height / 2 - r.top - (s * r.height) / 2
  return { s, dx, dy }
}

/** Window grows out of its dock icon. */
export function launchFx(el: HTMLElement, app: AppId) {
  if (reducedMotion()) return null
  const i = dockIcon(app)
  const r = el.getBoundingClientRect()
  if (!i || !r.width) return null
  const { s, dx, dy } = toIcon(r, i)
  return el.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 },
      { opacity: 1, offset: 0.35 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 380, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' },
  )
}

/** The "genie" effect: the bottom of the window pinches towards the icon, then it is sucked in. */
export function genieFx(el: HTMLElement, app: AppId, dir: 'out' | 'in') {
  if (reducedMotion()) return null
  const i = dockIcon(app)
  const r = el.getBoundingClientRect()
  if (!i || !r.width) return null
  const { s, dx, dy } = toIcon(r, i)
  const ix = Math.min(96, Math.max(4, ((i.left + i.width / 2 - r.left) / r.width) * 100))
  const frames: Keyframe[] = [
    { transform: 'none', clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', opacity: 1 },
    {
      offset: 0.42,
      transform: `translate(${dx * 0.12}px, ${dy * 0.3}px) scale(${1 - (1 - s) * 0.08}, ${1 - (1 - s) * 0.25})`,
      clipPath: `polygon(0% 0%, 100% 0%, ${ix + 9}% 100%, ${ix - 9}% 100%)`,
      opacity: 1,
    },
    { transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: 'polygon(30% 0%, 70% 0%, 56% 100%, 44% 100%)', opacity: 0.25 },
  ]
  return el.animate(dir === 'out' ? frames : [...frames].reverse(), {
    duration: dir === 'out' ? 520 : 460,
    easing: dir === 'out' ? 'cubic-bezier(0.55, 0, 0.75, 0.6)' : 'cubic-bezier(0.25, 0.6, 0.35, 1)',
    fill: dir === 'out' ? 'forwards' : 'none',
  })
}

export function closeFx(el: HTMLElement) {
  if (reducedMotion()) return null
  return el.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.94)' }],
    { duration: 170, easing: 'ease-in', fill: 'forwards' },
  )
}

/** FLIP from the previous box to the current one (zoom button). */
export function zoomFx(el: HTMLElement, from: DOMRect) {
  if (reducedMotion()) return null
  const to = el.getBoundingClientRect()
  if (!to.width || !to.height) return null
  return el.animate(
    [
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
      { transform: 'none' },
    ],
    { duration: 320, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' },
  )
}

// The menu bar asks the focused window to minimize / close / zoom through this bus, so the
// window can play its own animation first.
export type WindowAction = 'minimize' | 'close' | 'zoom'
const bus = new EventTarget()
export function requestWindow(app: AppId, action: WindowAction) {
  bus.dispatchEvent(new CustomEvent('req', { detail: { app, action } }))
}
export function onWindowRequest(fn: (app: AppId, action: WindowAction) => void) {
  const h = (e: Event) => {
    const d = (e as CustomEvent<{ app: AppId; action: WindowAction }>).detail
    fn(d.app, d.action)
  }
  bus.addEventListener('req', h)
  return () => bus.removeEventListener('req', h)
}

/** Hyprland-style: the window shrinks and fades out (used for minimize on Linux). */
export function popoutFx(el: HTMLElement) {
  if (reducedMotion()) return null
  return el.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px) scale(0.86)' }],
    { duration: 220, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' },
  )
}
