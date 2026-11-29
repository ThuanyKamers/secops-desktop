import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../../core/store'
import type { AppId } from '../../core/types'
import { LANGS } from '../../i18n'
import { AppIcon } from '../AppIcon'
import { SwitchOs } from '../SwitchOs'

// An Arch Linux + Hyprland style "rice": floating waybar, rofi-like launcher, a small dock,
// a fastfetch widget on the wallpaper and Hyprland's gradient window borders (see linux.css).

/** Stylised Arch-like mountain mark (not the official logo file). */
export const ARCH_MARK = 'M12 1.8c-.9 2.3-1.5 3.8-2.4 5.8.6.6 1.3 1.3 2.4 2-1.2-.5-2-1-2.6-1.5C8.2 11 6.3 14.6 2.5 21.5c2.9-1.7 5.2-2.7 7.3-3.1-.1-.4-.1-.8-.1-1.2v-.1c.1-1.8 1-3.2 2.1-3.1 1.1.1 2 1.7 1.9 3.5 0 .3-.1.6-.1.9 2.1.4 4.3 1.4 7.2 3.1-.6-1.1-1.1-2-1.6-3-.8-.6-1.6-1.4-3.2-2.2 1.1.3 1.9.6 2.5 1C15.9 10.1 14.4 6.6 12 1.8Z'

export function ArchWallpaper() {
  return (
    <div className="arch-wall" aria-hidden>
      <svg className="arch-wall-logo" viewBox="0 0 24 24"><path fill="currentColor" d={ARCH_MARK} /></svg>
    </div>
  )
}

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

/** Gently wandering fake system readings for the bar and fastfetch. */
function useStats() {
  const [s, setS] = useState({ cpu: 7, mem: 3.1 })
  useEffect(() => {
    const id = setInterval(() => setS((p) => ({
      cpu: Math.max(2, Math.min(38, Math.round(p.cpu + (Math.random() - 0.5) * 8))),
      mem: Math.max(2.6, Math.min(4.2, Math.round((p.mem + (Math.random() - 0.5) * 0.2) * 10) / 10)),
    })), 2500)
    return () => clearInterval(id)
  }, [])
  return s
}

function Launcher({ apps, onClose }: { apps: AppId[]; onClose: () => void }) {
  const { t } = useTranslation()
  const openApp = useGame((s) => s.openApp)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const list = useMemo(() => apps.filter((a) => t(`apps.${a}`).toLowerCase().includes(q.trim().toLowerCase())), [apps, q, t])
  useEffect(() => {
    const down = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as Element).closest?.('.wb-arch')) onClose() }
    window.addEventListener('pointerdown', down)
    return () => window.removeEventListener('pointerdown', down)
  }, [onClose])
  const launch = (a: AppId) => { openApp(a); onClose() }
  return (
    <div className="rofi" ref={ref} role="dialog" aria-label={t('linux.launcher')}>
      <div className="rofi-input">
        <span className="rofi-prompt">drun</span>
        <input
          autoFocus
          value={q}
          placeholder={t('linux.search')}
          aria-label={t('linux.search')}
          onChange={(e) => { setQ(e.target.value); setSel(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { setSel((i) => Math.min(list.length - 1, i + 1)); e.preventDefault() }
            if (e.key === 'ArrowUp') { setSel((i) => Math.max(0, i - 1)); e.preventDefault() }
            if (e.key === 'Enter' && list[sel]) launch(list[sel])
            if (e.key === 'Escape') onClose()
          }}
        />
      </div>
      <ul className="rofi-list" role="listbox">
        {list.map((a, i) => (
          <li key={a} role="option" aria-selected={i === sel}>
            <button className={i === sel ? 'sel' : ''} onPointerEnter={() => setSel(i)} onClick={() => launch(a)}>
              <AppIcon app={a} size={26} />
              <span>{t(`apps.${a}`)}</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="rofi-empty">{t('linux.noMatch')}</li>}
      </ul>
    </div>
  )
}

function Waybar({ apps }: { apps: AppId[] }) {
  const { t, i18n } = useTranslation()
  const windows = useGame((s) => s.windows)
  const { logout, toggleMin, focusApp } = useGame.getState()
  const lang = useGame((s) => s.lang)
  const setLang = useGame((s) => s.setLang)
  const [launcher, setLauncher] = useState(false)
  const now = useNow()
  const st = useStats()
  const top = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]
  const time = now.toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' })
  const date = now.toLocaleDateString(i18n.language, { weekday: 'short', day: '2-digit', month: 'short' })
  return (
    <>
      <header className="waybar">
        <div className="wb-group">
          <button className={`wb-mod wb-arch ${launcher ? 'on' : ''}`} aria-label={t('linux.launcher')} aria-expanded={launcher} onClick={() => setLauncher((v) => !v)}>
            <svg viewBox="0 0 24 24"><path fill="currentColor" d={ARCH_MARK} /></svg>
          </button>
          <div className="wb-mod wb-ws" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n === 1 ? 'on' : n === 2 ? 'busy' : ''}>{n}</span>)}
          </div>
          <div className="wb-mod wb-tasks">
            {windows.length === 0 && <span className="wb-dim">{t('linux.noWindows')}</span>}
            {[...windows].sort((a, b) => apps.indexOf(a.app) - apps.indexOf(b.app)).map((w) => (
              <button
                key={w.app}
                className={top?.app === w.app ? 'on' : w.minimized ? 'min' : ''}
                title={t(`apps.${w.app}`)}
                onClick={() => (top?.app === w.app ? toggleMin(w.app) : w.minimized ? toggleMin(w.app) : focusApp(w.app))}
              >
                <AppIcon app={w.app} size={16} />
              </button>
            ))}
          </div>
        </div>
        <div className="wb-mod wb-title">{top ? t(`apps.${top.app}`) : 'hyprland'}</div>
        <div className="wb-group">
          <div className="wb-mod wb-stats" aria-hidden>
            <span className="c-blue"><b>cpu</b> {st.cpu}%</span>
            <span className="c-purple"><b>mem</b> {st.mem.toFixed(1)}G</span>
            <span className="c-green"><b>vpn</b> up</span>
            <span className="c-yellow"><b>bat</b> 100%</span>
          </div>
          <label className="wb-mod wb-lang">
            <select value={lang} onChange={(e) => setLang(e.target.value as never)} aria-label={t('taskbar.language')}>
              {LANGS.map((l) => <option key={l.id} value={l.id}>{l.id.toUpperCase()}</option>)}
            </select>
          </label>
          <div className="wb-mod wb-clock" title={date}><span className="wb-dim">{date}</span> {time}</div>
          <SwitchOs className="wb-mod wb-switch" />
          <button className="wb-mod wb-power" onClick={logout} title={t('taskbar.logout')} aria-label={t('taskbar.logout')}>⏻</button>
        </div>
      </header>
      {launcher && <Launcher apps={apps} onClose={() => setLauncher(false)} />}
    </>
  )
}

function Fastfetch() {
  const { t } = useTranslation()
  const st = useStats()
  const now = useNow(60000)
  const [boot] = useState(() => Date.now())
  const up = Math.max(1, Math.round((now.getTime() - boot) / 60000))
  const rows: [string, string][] = [
    ['OS', 'Arch Linux x86_64'],
    ['Host', 'WS-03 · orbitae.example'],
    ['Kernel', '6.12.4-arch1-1'],
    ['Uptime', `${up} min`],
    ['Packages', '1247 (pacman)'],
    ['Shell', 'zsh 5.9'],
    ['WM', 'Hyprland'],
    ['Terminal', 'kitty'],
    ['CPU', 'Orbitae SOC-1 (8) @ 3.8GHz'],
    ['Memory', `${st.mem.toFixed(1)}GiB / 16GiB`],
    [t('linux.agent'), 'EDR ✓'],
  ]
  return (
    <aside className="fastfetch" aria-label="fastfetch">
      <div className="ff-cmd"><span className="c-green">analyst</span><span className="wb-dim">@</span><span className="c-blue">ws-03</span> <span className="wb-dim">~</span> <span className="c-purple">❯</span> fastfetch</div>
      <div className="ff-body">
        <svg className="ff-logo" viewBox="0 0 24 24" aria-hidden><path fill="currentColor" d={ARCH_MARK} /></svg>
        <dl>
          <div className="ff-user"><span className="c-blue">analyst</span>@<span className="c-blue">ws-03</span></div>
          <div className="ff-rule" aria-hidden>-----------------</div>
          {rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
          <div className="ff-colors" aria-hidden>{['#1a1b26', '#f7768e', '#9ece6a', '#e0af68', '#7aa2f7', '#bb9af7', '#7dcfff', '#c0caf5'].map((c) => <i key={c} style={{ background: c }} />)}</div>
        </dl>
      </div>
    </aside>
  )
}

function Dock({ apps }: { apps: AppId[] }) {
  const { t } = useTranslation()
  const windows = useGame((s) => s.windows)
  const { openApp, toggleMin, focusApp } = useGame.getState()
  return (
    <nav className="arch-dock" aria-label="Dock">
      {apps.map((a) => {
        const w = windows.find((x) => x.app === a)
        return (
          <button key={a} className={`ad-item ${w ? 'running' : ''}`} title={t(`apps.${a}`)} aria-label={t(`apps.${a}`)} onClick={() => (!w ? openApp(a) : w.minimized ? toggleMin(a) : focusApp(a))}>
            <AppIcon app={a} size={38} />
          </button>
        )
      })}
    </nav>
  )
}

export function LinuxShell({ apps }: { apps: AppId[] }) {
  return (
    <>
      <Fastfetch />
      <Waybar apps={apps} />
      <Dock apps={apps} />
    </>
  )
}
