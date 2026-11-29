import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame, type WindowState } from '../core/store'
import { AppIcon } from './AppIcon'
import { closeFx, genieFx, launchFx, onWindowRequest, popoutFx, zoomFx } from './mac/fx'

type Edge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
const EDGES: Edge[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
const MIN_W = 380
const MIN_H = 260

export function Window({ win, children }: { win: WindowState; children: ReactNode }) {
  const { t } = useTranslation()
  const os = useGame((s) => s.os)
  const isTop = useGame((s) => s.zTop === win.z)
  const { focusApp, closeApp, toggleMin, toggleMax, moveApp, resizeApp } = useGame.getState()
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const ref = useRef<HTMLElement>(null)
  const anim = useRef<Animation | null>(null)
  const zoomFrom = useRef<DOMRect | null>(null)
  const wasMin = useRef(win.minimized)
  const small = typeof window !== 'undefined' && window.innerWidth < 760
  const maximized = win.maximized || small
  const mac = os === 'macos'
  const linux = os === 'linux'

  // ---- macOS animations ----
  useLayoutEffect(() => {
    if (mac && ref.current && !win.minimized) launchFx(ref.current, win.app)
    // only when the window first appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (win.minimized) {
      // the genie-out animation holds its last frame until the window is hidden; drop it now
      anim.current?.cancel()
      anim.current = null
    } else if (wasMin.current && mac && el) {
      genieFx(el, win.app, 'in')
    }
    wasMin.current = win.minimized
  }, [win.minimized, win.app, mac])

  useLayoutEffect(() => {
    if (zoomFrom.current && ref.current) zoomFx(ref.current, zoomFrom.current)
    zoomFrom.current = null
  }, [maximized])

  const minimize = () => {
    const el = ref.current
    const a = el ? (mac ? genieFx(el, win.app, 'out') : linux ? popoutFx(el) : null) : null
    if (!a) return toggleMin(win.app)
    anim.current = a
    a.onfinish = () => toggleMin(win.app)
  }
  const close = () => {
    const el = ref.current
    const a = (mac || linux) && el ? closeFx(el) : null
    if (!a) return closeApp(win.app)
    a.onfinish = () => closeApp(win.app)
  }
  const zoom = () => {
    if ((mac || linux) && ref.current) zoomFrom.current = ref.current.getBoundingClientRect()
    toggleMax(win.app)
  }

  // the macOS menu bar (Window > Minimize, File > Close Window...) goes through here
  const actions = useRef({ minimize, close, zoom })
  useLayoutEffect(() => { actions.current = { minimize, close, zoom } })
  useEffect(() => onWindowRequest((app, action) => { if (app === win.app) actions.current[action]() }), [win.app])

  const onPointerDown = (e: React.PointerEvent) => {
    if (maximized || (e.target as HTMLElement).closest('button')) return
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const x = Math.max(-win.w + 120, Math.min(window.innerWidth - 120, e.clientX - drag.current.dx))
    const y = Math.max(mac ? 25 : 0, Math.min(window.innerHeight - 80, e.clientY - drag.current.dy))
    moveApp(win.app, x, y)
  }
  const onPointerUp = () => { drag.current = null }

  // ---- resizing from any edge or corner ----
  const resize = useRef<{ edge: Edge; px: number; py: number; box: { x: number; y: number; w: number; h: number } } | null>(null)
  const topLimit = mac ? 25 : linux ? 46 : 0
  const onResizeDown = (edge: Edge) => (e: React.PointerEvent) => {
    e.stopPropagation()
    focusApp(win.app)
    resize.current = { edge, px: e.clientX, py: e.clientY, box: { x: win.x, y: win.y, w: win.w, h: win.h } }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onResizeMove = (e: React.PointerEvent) => {
    const r = resize.current
    if (!r) return
    const dx = e.clientX - r.px
    const dy = e.clientY - r.py
    let { x, y, w, h } = r.box
    if (r.edge.includes('e')) w = Math.max(MIN_W, Math.min(window.innerWidth - x, w + dx))
    if (r.edge.includes('s')) h = Math.max(MIN_H, Math.min(window.innerHeight - y, h + dy))
    if (r.edge.includes('w')) {
      const nx = Math.max(0, Math.min(x + w - MIN_W, x + dx))
      w += x - nx
      x = nx
    }
    if (r.edge.includes('n')) {
      const ny = Math.max(topLimit, Math.min(y + h - MIN_H, y + dy))
      h += y - ny
      y = ny
    }
    resizeApp(win.app, { x, y, w, h })
  }
  const onResizeUp = () => { resize.current = null }

  const controls = (
    <div className="win-controls">
      <button className="wc wc-min" aria-label={t('window.minimize')} title={t('window.minimize')} onClick={minimize} />
      <button className="wc wc-max" aria-label={t('window.maximize')} title={t('window.maximize')} onClick={zoom} />
      <button className="wc wc-close" aria-label={t('window.close')} title={t('window.close')} onClick={close} />
    </div>
  )

  return (
    <section
      ref={ref}
      className={`window ${isTop ? 'focused' : ''} ${maximized ? 'maximized' : ''}`}
      style={{ zIndex: win.z, display: win.minimized ? 'none' : undefined, ...(maximized ? {} : { left: win.x, top: win.y, width: win.w, height: win.h }) }}
      onPointerDown={() => focusApp(win.app)}
      role="dialog"
      aria-label={t(`apps.${win.app}`)}
    >
      <header
        className="win-title"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={zoom}
      >
        {mac && controls}
        <AppIcon app={win.app} size={18} />
        <span className="win-name">{t(`apps.${win.app}`)}</span>
        {!mac && controls}
      </header>
      <div className="win-body">{children}</div>
      {!maximized && EDGES.map((edge) => (
        <div
          key={edge}
          className={`win-rs rs-${edge}`}
          aria-hidden
          onPointerDown={onResizeDown(edge)}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeUp}
          onPointerCancel={onResizeUp}
        />
      ))}
    </section>
  )
}
