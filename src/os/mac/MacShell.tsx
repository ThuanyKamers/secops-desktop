import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../../core/store'
import type { AppId } from '../../core/types'
import { LANGS } from '../../i18n'
import { AppIcon } from '../AppIcon'
import { OS_LIST } from '../osList'
import { requestWindow } from './fx'
import { SwitchOs } from '../SwitchOs'

const MAC_LOGO = OS_LIST.find((o) => o.id === 'macos')!.logo

// ---- wallpaper: original abstract "petal" art in the spirit of recent macOS ----
export function MacWallpaper() {
  return (
    <svg className="mac-wallpaper" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="mw-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffcf73" />
          <stop offset="0.55" stopColor="#ff9a3c" />
          <stop offset="1" stopColor="#f4511e" />
        </linearGradient>
        <linearGradient id="mw-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe29a" />
          <stop offset="1" stopColor="#ff8a1f" />
        </linearGradient>
        <linearGradient id="mw-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#e8361b" />
        </linearGradient>
        <linearGradient id="mw-c" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#c81e12" />
          <stop offset="1" stopColor="#ff6a26" />
        </linearGradient>
        <linearGradient id="mw-d" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd88a" />
          <stop offset="1" stopColor="#ff7b2b" />
        </linearGradient>
        <filter id="mw-soft"><feGaussianBlur stdDeviation="2" /></filter>
      </defs>
      <rect width="1600" height="1000" fill="url(#mw-sky)" />
      <path d="M-100 220 C 300 120, 640 260, 820 1000 L -100 1000 Z" fill="url(#mw-a)" opacity="0.95" />
      <path d="M-100 520 C 260 420, 600 560, 760 1000 L -100 1000 Z" fill="url(#mw-b)" opacity="0.9" />
      <path d="M1700 120 C 1260 60, 960 300, 860 1000 L 1700 1000 Z" fill="url(#mw-d)" opacity="0.92" />
      <path d="M1700 420 C 1300 380, 1040 560, 900 1000 L 1700 1000 Z" fill="url(#mw-b)" opacity="0.92" />
      <path d="M520 -60 C 700 260, 760 600, 840 1000 L 960 1000 C 900 620, 900 260, 1040 -60 Z" fill="url(#mw-c)" opacity="0.85" />
      <path d="M740 -60 C 820 300, 830 640, 850 1000 L 900 1000 C 900 640, 940 300, 980 -60 Z" fill="#ffefc4" opacity="0.28" filter="url(#mw-soft)" />
      <path d="M-100 820 C 300 760, 640 820, 820 1000 L -100 1000 Z" fill="url(#mw-c)" opacity="0.7" />
    </svg>
  )
}

// ---- small helpers ----
function useNow(ms = 15000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

function useOutside(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>, ignore?: string) {
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      const el = e.target as Element
      if (ignore && el.closest?.(ignore)) return
      if (ref.current && !ref.current.contains(el)) close()
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('pointerdown', down)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('pointerdown', down); window.removeEventListener('keydown', key) }
  }, [open, close, ref, ignore])
}

interface MenuItem { label?: string; keys?: string; onClick?: () => void; disabled?: boolean; checked?: boolean; diamond?: boolean; sep?: boolean }

const Glyph = {
  wifi: <svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 18.5a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Zm0-4.6c1.9 0 3.6.7 4.9 2l-1.5 1.5a4.8 4.8 0 0 0-6.8 0L7.1 15.9c1.3-1.3 3-2 4.9-2Zm0-4.7c3.2 0 6.1 1.2 8.2 3.4l-1.5 1.5a9.5 9.5 0 0 0-13.4 0l-1.5-1.5C5.9 10.4 8.8 9.2 12 9.2Zm0-4.7c4.5 0 8.5 1.8 11.5 4.7L22 10.7A14.1 14.1 0 0 0 2 10.7L.5 9.2C3.5 6.3 7.5 4.5 12 4.5Z" /></svg>,
  battery: <svg viewBox="0 0 30 14"><rect x="0.75" y="0.75" width="25" height="12.5" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" /><rect x="2.6" y="2.6" width="17" height="8.8" rx="2" fill="currentColor" /><path d="M27.6 4.8c.9.3 1.4 1.1 1.4 2.2s-.5 1.9-1.4 2.2Z" fill="currentColor" fillOpacity="0.45" /></svg>,
  search: <svg viewBox="0 0 24 24"><path fill="currentColor" d="M10 3.5a6.5 6.5 0 0 1 5.2 10.4l4.9 4.9-1.4 1.4-4.9-4.9A6.5 6.5 0 1 1 10 3.5Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" /></svg>,
  cc: <svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="6" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="17.5" cy="7.5" r="1.9" fill="currentColor" /><rect x="3" y="13.5" width="18" height="6" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="6.5" cy="16.5" r="1.9" fill="currentColor" /></svg>,
  bt: <svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m7 7 10 10-5 4V3l5 4L7 17" /></svg>,
  moon: <svg viewBox="0 0 24 24"><path fill="currentColor" d="M14.5 3a8.5 8.5 0 1 0 6.4 14.1A7 7 0 0 1 14.5 3Z" /></svg>,
  sun: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g></svg>,
  speaker: <svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4V9Zm12.5-1.5a6 6 0 0 1 0 9l-1.4-1.4a4 4 0 0 0 0-6.2l1.4-1.4Z" /></svg>,
  globe: <svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="1.7" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.6 3.7 5.6 3.7 9S14.5 18.4 12 21c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" /></svg>,
}

// ---- menu bar ----
function MenuBar({ onAbout, ccOpen, setCcOpen }: { onAbout: () => void; ccOpen: boolean; setCcOpen: (v: boolean) => void }) {
  const { t, i18n } = useTranslation()
  const windows = useGame((s) => s.windows)
  const { openApp, logout, toggleMin, focusApp } = useGame.getState()
  // like macOS, the frontmost visible window owns the menu bar
  const top = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0] as (typeof windows)[number] | undefined
  const [open, setOpen] = useState<string | null>(null)
  const ref = useRef<HTMLElement>(null)
  const now = useNow()
  useOutside(open !== null, () => setOpen(null), ref)

  const run = (fn?: () => void) => () => { setOpen(null); fn?.() }
  const exec = (cmd: string) => () => document.execCommand(cmd)
  const isFull = typeof document !== 'undefined' && !!document.fullscreenElement

  const menus: { id: string; title: ReactNode; bold?: boolean; items: MenuItem[] }[] = [
    {
      id: 'apple',
      title: <svg className="mb-apple" viewBox="0 0 24 24" aria-label="Apple"><path fill="currentColor" fillRule="evenodd" d={MAC_LOGO} /></svg>,
      items: [
        { label: t('mac.about'), onClick: onAbout },
        { sep: true },
        { label: t('mac.lock'), keys: '⌃⌘Q', onClick: () => useGame.setState({ phase: 'login' }) },
        { label: t('mac.logOut'), keys: '⇧⌘Q', onClick: logout },
      ],
    },
    {
      id: 'app',
      bold: true,
      title: top ? t(`apps.${top.app}`) : 'Finder',
      items: [
        { label: t('mac.aboutApp', { app: top ? t(`apps.${top.app}`) : 'Finder' }), onClick: onAbout },
        { sep: true },
        { label: t('mac.quit', { app: top ? t(`apps.${top.app}`) : 'Finder' }), keys: '⌘Q', disabled: !top, onClick: () => top && requestWindow(top.app, 'close') },
      ],
    },
    {
      id: 'file',
      title: t('mac.file'),
      items: [{ label: t('mac.closeWindow'), keys: '⌘W', disabled: !top, onClick: () => top && requestWindow(top.app, 'close') }],
    },
    {
      id: 'edit',
      title: t('mac.edit'),
      items: [
        { label: t('mac.undo'), keys: '⌘Z', onClick: exec('undo') },
        { label: t('mac.redo'), keys: '⇧⌘Z', onClick: exec('redo') },
        { sep: true },
        { label: t('mac.cut'), keys: '⌘X', onClick: exec('cut') },
        { label: t('mac.copy'), keys: '⌘C', onClick: exec('copy') },
        { label: t('mac.selectAll'), keys: '⌘A', onClick: exec('selectAll') },
      ],
    },
    {
      id: 'view',
      title: t('mac.view'),
      items: [
        {
          label: isFull ? t('mac.exitFull') : t('mac.enterFull'),
          keys: '⌃⌘F',
          onClick: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {}),
        },
      ],
    },
    {
      id: 'window',
      title: t('mac.window'),
      items: [
        { label: t('mac.minimize'), keys: '⌘M', disabled: !top, onClick: () => top && requestWindow(top.app, 'minimize') },
        { label: t('mac.zoom'), disabled: !top, onClick: () => top && requestWindow(top.app, 'zoom') },
        { sep: true },
        ...[...windows].sort((a, b) => a.app.localeCompare(b.app)).map((w) => ({
          label: t(`apps.${w.app}`),
          checked: top?.app === w.app,
          diamond: w.minimized,
          onClick: () => (w.minimized ? toggleMin(w.app) : focusApp(w.app)),
        })),
      ],
    },
    { id: 'help', title: t('mac.help'), items: [{ label: t('mac.helpWiki'), onClick: () => openApp('wiki') }] },
  ]

  const date = now.toLocaleDateString(i18n.language, { weekday: 'short', day: 'numeric', month: 'short' })
  const time = now.toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })

  return (
    <header className="mac-menubar" ref={ref}>
      <nav className="mb-menus" aria-label="Menu">
        {menus.map((m) => (
          <div key={m.id} className="mb-menu">
            <button
              className={`mb-title ${m.bold ? 'bold' : ''} ${open === m.id ? 'on' : ''} mb-${m.id}`}
              aria-haspopup="menu"
              aria-expanded={open === m.id}
              onClick={() => { setCcOpen(false); setOpen(open === m.id ? null : m.id) }}
              onPointerEnter={() => open && open !== m.id && setOpen(m.id)}
            >
              {m.title}
            </button>
            {open === m.id && (
              <div className="mac-menu" role="menu">
                {m.items.map((it, i) =>
                  it.sep ? (
                    <hr key={i} />
                  ) : (
                    <button key={i} role="menuitem" disabled={it.disabled} onClick={run(it.onClick)}>
                      <span className="mm-check" aria-hidden>{it.checked ? '✓' : it.diamond ? '◆' : ''}</span>
                      <span className="mm-label">{it.label}</span>
                      {it.keys && <kbd>{it.keys}</kbd>}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="mb-status">
        <SwitchOs className="mb-switch" />
        <span className="mb-ico batt" title="100%">{Glyph.battery}</span>
        <span className="mb-ico" title={t('mac.cc.wifi')}>{Glyph.wifi}</span>
        <span className="mb-ico" aria-hidden>{Glyph.search}</span>
        <button className={`mb-ico mb-cc ${ccOpen ? 'on' : ''}`} aria-label={t('mac.cc.title')} aria-expanded={ccOpen} onClick={() => { setOpen(null); setCcOpen(!ccOpen) }}>
          {Glyph.cc}
        </button>
        <span className="mb-clock">{date}&nbsp;&nbsp;{time}</span>
      </div>
    </header>
  )
}

// ---- Control Center ----
function ControlCenter({ onClose, brightness, setBrightness }: { onClose: () => void; brightness: number; setBrightness: (n: number) => void }) {
  const { t } = useTranslation()
  const lang = useGame((s) => s.lang)
  const setLang = useGame((s) => s.setLang)
  const [wifi, setWifi] = useState(true)
  const [bt, setBt] = useState(true)
  const [dnd, setDnd] = useState(false)
  const [vol, setVol] = useState(60)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(true, onClose, ref, '.mb-cc')
  return (
    <div className="mac-cc" ref={ref} role="dialog" aria-label={t('mac.cc.title')}>
      <div className="cc-tile cc-net">
        <button className={`cc-row ${wifi ? 'on' : ''}`} aria-pressed={wifi} onClick={() => setWifi(!wifi)}>
          <span className="cc-dot">{Glyph.wifi}</span>
          <span><strong>{t('mac.cc.wifi')}</strong><small>{wifi ? 'Orbitae-Corp' : t('mac.cc.off')}</small></span>
        </button>
        <button className={`cc-row ${bt ? 'on' : ''}`} aria-pressed={bt} onClick={() => setBt(!bt)}>
          <span className="cc-dot">{Glyph.bt}</span>
          <span><strong>Bluetooth</strong><small>{bt ? t('mac.cc.on') : t('mac.cc.off')}</small></span>
        </button>
      </div>
      <button className={`cc-tile cc-row cc-focus ${dnd ? 'on' : ''}`} aria-pressed={dnd} onClick={() => setDnd(!dnd)}>
        <span className="cc-dot">{Glyph.moon}</span>
        <span><strong>{t('mac.cc.focus')}</strong><small>{dnd ? t('mac.cc.on') : t('mac.cc.off')}</small></span>
      </button>
      <label className="cc-tile cc-lang">
        <span className="cc-dot">{Glyph.globe}</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as never)} aria-label={t('taskbar.language')}>
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
      </label>
      <div className="cc-tile cc-wide">
        <strong>{t('mac.cc.display')}</strong>
        <div className="cc-slider">
          <span>{Glyph.sun}</span>
          <input type="range" min={40} max={100} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} aria-label={t('mac.cc.display')} style={{ '--v': `${((brightness - 40) / 60) * 100}%` } as React.CSSProperties} />
        </div>
      </div>
      <div className="cc-tile cc-wide">
        <strong>{t('mac.cc.sound')}</strong>
        <div className="cc-slider">
          <span>{Glyph.speaker}</span>
          <input type="range" min={0} max={100} value={vol} onChange={(e) => setVol(Number(e.target.value))} aria-label={t('mac.cc.sound')} style={{ '--v': `${vol}%` } as React.CSSProperties} />
        </div>
      </div>
    </div>
  )
}

// ---- About This Mac ----
function About({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  useOutside(true, onClose, ref)
  return (
    <div className="mac-about" ref={ref} role="dialog" aria-label={t('mac.about')}>
      <div className="ab-close"><button className="wc wc-close" aria-label={t('window.close')} onClick={onClose} /></div>
      <svg viewBox="0 0 24 24" className="ab-logo" aria-hidden><path fill="currentColor" fillRule="evenodd" d={MAC_LOGO} /></svg>
      <h3>SecOps Desktop</h3>
      <p className="ab-sub">{t('mac.aboutSub')}</p>
      <dl>
        <div><dt>{t('mac.aboutHost')}</dt><dd>WS-02 · orbitae.example</dd></div>
        <div><dt>{t('mac.aboutAgent')}</dt><dd>{t('mac.aboutAgentVal')}</dd></div>
        <div><dt>{t('mac.aboutNet')}</dt><dd>VPN · 10.20.0.0/16</dd></div>
      </dl>
      <button className="ab-ok" onClick={onClose}>OK</button>
    </div>
  )
}

// ---- Dock with magnification ----
const BASE = 50
const GAP = 4
const MAX_SCALE = 1.85
const SPREAD = 78

export function MacDock({ apps }: { apps: AppId[] }) {
  const { t } = useTranslation()
  const windows = useGame((s) => s.windows)
  const { openApp, toggleMin, focusApp } = useGame.getState()
  const [mx, setMx] = useState<number | null>(null)
  const [bouncing, setBouncing] = useState<AppId | null>(null)
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760)
  // on phones the dock must fit the screen width
  const base = coarse ? Math.min(40, Math.floor((window.innerWidth - 24) / apps.length) - GAP) : BASE
  const raf = useRef(0)

  const scaleAt = (i: number) => {
    if (mx === null || coarse) return 1
    const cx = window.innerWidth / 2 + (i - (apps.length - 1) / 2) * (base + GAP)
    const d = mx - cx
    return 1 + (MAX_SCALE - 1) * Math.exp(-(d * d) / (2 * SPREAD * SPREAD))
  }
  const scales = apps.map((_, i) => scaleAt(i))
  const hot = mx === null ? -1 : scales.indexOf(Math.max(...scales))

  const click = (a: AppId) => {
    const w = windows.find((x) => x.app === a)
    if (!w) {
      setBouncing(a)
      setTimeout(() => setBouncing((b) => (b === a ? null : b)), 1100)
      // let the icon start its first bounce before the window grows out of it
      setTimeout(() => openApp(a), 180)
    } else if (w.minimized) toggleMin(a)
    else focusApp(a)
  }

  return (
    <div className="mac-dock-wrap">
      <nav
        className={`mac-dock ${mx !== null ? 'magnifying' : ''}`}
        aria-label="Dock"
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return
          const x = e.clientX
          cancelAnimationFrame(raf.current)
          raf.current = requestAnimationFrame(() => setMx(x))
        }}
        onPointerLeave={() => { cancelAnimationFrame(raf.current); setMx(null) }}
      >
        {apps.map((a, i) => {
          const w = windows.find((x) => x.app === a)
          const size = Math.round(base * scales[i])
          return (
            <button
              key={a}
              data-dock-app={a}
              className={`dock-item ${w ? 'running' : ''} ${bouncing === a ? 'bounce' : ''}`}
              style={{ width: size, height: size }}
              aria-label={t(`apps.${a}`)}
              onClick={() => click(a)}
            >
              <AppIcon app={a} size={size} />
              {hot === i && <span className="dock-tip" role="tooltip">{t(`apps.${a}`)}</span>}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export function MacShell({ apps }: { apps: AppId[] }) {
  const [about, setAbout] = useState(false)
  const [cc, setCc] = useState(false)
  const [brightness, setBrightness] = useState(100)
  useEffect(() => {
    const d = document.querySelector<HTMLElement>('.desktop.os-macos')
    if (d) d.style.setProperty('--mac-dim', String(1 - brightness / 100))
  }, [brightness])
  return (
    <>
      <MenuBar onAbout={() => setAbout(true)} ccOpen={cc} setCcOpen={setCc} />
      {cc && <ControlCenter onClose={() => setCc(false)} brightness={brightness} setBrightness={setBrightness} />}
      {about && <About onClose={() => setAbout(false)} />}
      <MacDock apps={apps} />
      <div className="mac-dim" aria-hidden />
    </>
  )
}
