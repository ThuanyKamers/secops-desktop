import { useId, type ReactNode } from 'react'
import type { AppId } from '../core/types'

// Illustrated app icons, drawn on a 64x64 grid. Each one has its own background, a main
// object with depth (gradients, a soft shadow) and a top light, so they read as real app icons.

type Draw = (id: (name: string) => string, url: (name: string) => string) => ReactNode

const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1, x1 = 0, y1 = 0) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
  </linearGradient>
)

const ICONS: Record<AppId, Draw> = {
  // Training Hub: dart in a bullseye
  missions: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#4f46e5'], [1, '#1e1b4b']])}
        {lin(id('ring'), [[0, '#ff6b6b'], [1, '#c81e3a']])}
        {lin(id('dart'), [[0, '#fde68a'], [1, '#f59e0b']], 1, 1)}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <circle cx="30" cy="35" r="20" fill="#000" opacity="0.25" transform="translate(1 2)" />
      <circle cx="30" cy="35" r="20" fill="#fff" />
      <circle cx="30" cy="35" r="15.5" fill={url('ring')} />
      <circle cx="30" cy="35" r="11" fill="#fff" />
      <circle cx="30" cy="35" r="6.5" fill={url('ring')} />
      <circle cx="30" cy="35" r="2.4" fill="#fff" />
      <path d="M31 34 52 13" stroke="#1f2937" strokeWidth="2.6" strokeLinecap="round" />
      <path d="m48 10 7-3-3 7-4 2-2-2z" fill={url('dart')} />
      <path d="m46 13 5-1-1 5" fill="none" stroke="#b45309" strokeWidth="1.2" />
    </>
  ),
  // Wiki / runbooks: open book with a bookmark
  wiki: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#38bdf8'], [1, '#1d4ed8']])}
        {lin(id('page'), [[0, '#ffffff'], [1, '#dbeafe']])}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <path d="M8 18c8-3 16-3 24 2 8-5 16-5 24-2v30c-8-3-16-3-24 2-8-5-16-5-24-2z" fill="#0c2a6b" opacity="0.35" transform="translate(0 2)" />
      <path d="M8 16c8-3 16-3 24 2v30c-8-5-16-5-24-2z" fill={url('page')} />
      <path d="M56 16c-8-3-16-3-24 2v30c8-5 16-5 24-2z" fill={url('page')} />
      <path d="M32 18v30" stroke="#93c5fd" strokeWidth="1.2" />
      <g stroke="#93a5c4" strokeWidth="1.6" strokeLinecap="round">
        <path d="M13 24c4-1 9-1 14 1M13 29c4-1 9-1 14 1M13 34c4-1 9-1 14 1M13 39c3-.7 6-.7 9 .3" />
        <path d="M37 25c5-2 10-2 14-1M37 30c5-2 10-2 14-1M37 35c5-2 10-2 14-1" />
      </g>
      <path d="M44 15v13l3-2.4 3 2.4V15.4c-2-.5-4-.6-6-.4z" fill="#ef4444" />
    </>
  ),
  // SOC alerts: red shield with a glowing exclamation, on a dark console
  soc: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#1f2937'], [1, '#030712']])}
        {lin(id('sh'), [[0, '#ff5a5f'], [1, '#b91c1c']])}
        <radialGradient id={id('glow')} cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#ef4444" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <circle cx="32" cy="31" r="28" fill={url('glow')} />
      <path d="M32 9 50 15.5v13C50 41 42.5 50.5 32 55 21.5 50.5 14 41 14 28.5v-13z" fill="#000" opacity="0.35" transform="translate(0 2)" />
      <path d="M32 9 50 15.5v13C50 41 42.5 50.5 32 55 21.5 50.5 14 41 14 28.5v-13z" fill={url('sh')} />
      <path d="M32 9 50 15.5v13C50 41 42.5 50.5 32 55z" fill="#000" opacity="0.12" />
      <rect x="29" y="19" width="6" height="18" rx="3" fill="#fff" />
      <circle cx="32" cy="43.5" r="3.4" fill="#fff" />
    </>
  ),
  // SIEM: monitor with a log chart and a magnifier
  siem: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#34d399'], [1, '#047857']])}
        {lin(id('scr'), [[0, '#0f172a'], [1, '#1e293b']])}
        {lin(id('lens'), [[0, '#e0f2fe'], [1, '#7dd3fc']], 1, 1)}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <rect x="8" y="12" width="44" height="31" rx="4" fill="#022c22" opacity="0.35" transform="translate(0 2)" />
      <rect x="8" y="12" width="44" height="31" rx="4" fill="#e5e7eb" />
      <rect x="11" y="15" width="38" height="25" rx="2" fill={url('scr')} />
      <path d="M23 43h14l2 6H21z" fill="#cbd5e1" />
      <g fill="#34d399">
        <rect x="14" y="31" width="3.5" height="6" rx="1" />
        <rect x="19.5" y="27" width="3.5" height="10" rx="1" />
        <rect x="25" y="29" width="3.5" height="8" rx="1" />
        <rect x="30.5" y="22" width="3.5" height="15" rx="1" fill="#f87171" />
      </g>
      <path d="M14 24l7-4 5 3 8-5 5 2" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="44" cy="40" r="9" fill={url('lens')} stroke="#0f172a" strokeWidth="3" />
      <path d="M38.5 37.5a6 6 0 0 1 5-3.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="m50.5 46.5 6 6" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
    </>
  ),
  // Threat intel: radar sweep with contacts
  intel: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#fbbf24'], [1, '#b45309']])}
        <radialGradient id={id('disc')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#064e3b" />
          <stop offset="1" stopColor="#022c22" />
        </radialGradient>
        <linearGradient id={id('sweep')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4ade80" stopOpacity="0" />
          <stop offset="1" stopColor="#4ade80" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <circle cx="32" cy="33" r="23" fill="#000" opacity="0.25" transform="translate(0 2)" />
      <circle cx="32" cy="33" r="23" fill="#1f2937" />
      <circle cx="32" cy="33" r="20.5" fill={url('disc')} />
      <g fill="none" stroke="#22c55e" strokeOpacity="0.45" strokeWidth="1">
        <circle cx="32" cy="33" r="14" />
        <circle cx="32" cy="33" r="7.5" />
        <path d="M32 12.5v41M11.5 33h41" />
      </g>
      <path d="M32 33 L52.5 33 A20.5 20.5 0 0 0 46.5 18.5 Z" fill={url('sweep')} />
      <path d="M32 33 46.5 18.5" stroke="#86efac" strokeWidth="1.6" />
      <circle cx="42" cy="25" r="2.2" fill="#f87171" />
      <circle cx="22" cy="40" r="1.8" fill="#fde047" />
      <circle cx="38" cy="44" r="1.5" fill="#86efac" />
    </>
  ),
  // Firewall: brick wall in front of a flame
  firewall: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#fb923c'], [1, '#9a3412']])}
        {lin(id('fl'), [[0, '#ef4444'], [0.6, '#f97316'], [1, '#fbbf24']])}
        {lin(id('br'), [[0, '#f8fafc'], [1, '#cbd5e1']])}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <path d="M32 3C36 11 47 15 47 27c0 7-6 11-15 11s-15-4-15-11c0-6 4-10 7-14 0 6 3 8 5 8-2-6 0-13 3-18z" fill={url('fl')} />
      <path d="M32 14c2 5 8 7 8 14 0 4-3.5 7-8 7s-8-3-8-7c0-4 3-6 4.5-9 .5 4 2 5 3.5 5-1-3-1-7 0-10z" fill="#fef08a" />
      <g transform="translate(0 2)" opacity="0.3"><rect x="8" y="30" width="48" height="26" rx="3" fill="#431407" /></g>
      <g fill={url('br')} stroke="#94a3b8" strokeWidth="0.8">
        <rect x="8" y="30" width="15" height="7.4" rx="1.2" />
        <rect x="24.5" y="30" width="15" height="7.4" rx="1.2" />
        <rect x="41" y="30" width="15" height="7.4" rx="1.2" />
        <rect x="8" y="39" width="6.7" height="7.4" rx="1.2" />
        <rect x="16.2" y="39" width="15" height="7.4" rx="1.2" />
        <rect x="32.8" y="39" width="15" height="7.4" rx="1.2" />
        <rect x="49.3" y="39" width="6.7" height="7.4" rx="1.2" />
        <rect x="8" y="48" width="15" height="7.4" rx="1.2" />
        <rect x="24.5" y="48" width="15" height="7.4" rx="1.2" />
        <rect x="41" y="48" width="15" height="7.4" rx="1.2" />
      </g>
    </>
  ),
  // Directory: employee ID badge on a lanyard
  directory: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#94a3b8'], [1, '#334155']])}
        {lin(id('card'), [[0, '#ffffff'], [1, '#e2e8f0']])}
        {lin(id('av'), [[0, '#60a5fa'], [1, '#2563eb']], 1, 1)}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <path d="M24 0l6 14M40 0l-6 14" stroke="#2563eb" strokeWidth="4" />
      <rect x="12" y="15" width="40" height="42" rx="5" fill="#0f172a" opacity="0.3" transform="translate(0 2)" />
      <rect x="12" y="15" width="40" height="42" rx="5" fill={url('card')} />
      <rect x="12" y="15" width="40" height="9" rx="5" fill="#2563eb" />
      <rect x="12" y="20" width="40" height="4" fill="#2563eb" />
      <rect x="27" y="17.5" width="10" height="3" rx="1.5" fill="#1e3a8a" />
      <circle cx="32" cy="34" r="6" fill={url('av')} />
      <path d="M21.5 49c1.5-5.5 5.6-8 10.5-8s9 2.5 10.5 8z" fill={url('av')} />
      <rect x="20" y="51.5" width="24" height="2.2" rx="1.1" fill="#94a3b8" />
    </>
  ),
  // Notes: lined notepad with a pencil
  notes: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#fef3c7'], [1, '#fde68a']])}
        {lin(id('top'), [[0, '#facc15'], [1, '#eab308']])}
        {lin(id('pen'), [[0, '#fb923c'], [1, '#ea580c']], 1, 0)}
      </defs>
      <rect width="64" height="64" fill="#fff" />
      <rect y="0" width="64" height="16" fill={url('top')} />
      <rect y="16" width="64" height="48" fill="#fffdf5" />
      <g stroke="#e5e7eb" strokeWidth="1.2">
        <path d="M0 26h64M0 35h64M0 44h64M0 53h64" />
      </g>
      <path d="M0 16h64" stroke="#ca8a04" strokeWidth="1" opacity="0.6" />
      <g stroke="#475569" strokeWidth="1.8" strokeLinecap="round">
        <path d="M9 23.5h26M9 32.5h20M9 41.5h23" />
      </g>
      <g transform="rotate(-40 45 42)">
        <rect x="32" y="38.5" width="26" height="7" rx="1" fill={url('pen')} />
        <rect x="55" y="38.5" width="4" height="7" fill="#f9a8d4" />
        <rect x="53" y="38.5" width="2.4" height="7" fill="#cbd5e1" />
        <path d="M32 38.5 26 42l6 3.5z" fill="#fde68a" />
        <path d="M28 41l-2 1 2 1z" fill="#334155" />
      </g>
    </>
  ),
  // Terminal: a dark console window with a prompt and a blinking cursor
  terminal: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#334155'], [1, '#0b1120']])}
        {lin(id('scr'), [[0, '#111827'], [1, '#030712']])}
        <radialGradient id={id('glow')} cx="0.3" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#22c55e" stopOpacity="0.28" />
          <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <rect x="7" y="11" width="50" height="42" rx="6" fill="#000" opacity="0.35" transform="translate(0 2)" />
      <rect x="7" y="11" width="50" height="42" rx="6" fill={url('scr')} stroke="#475569" strokeWidth="1" />
      <path d="M7 17a6 6 0 0 1 6-6h38a6 6 0 0 1 6 6v2H7z" fill="#1f2937" />
      <circle cx="13" cy="15" r="1.5" fill="#f87171" />
      <circle cx="18" cy="15" r="1.5" fill="#fbbf24" />
      <circle cx="23" cy="15" r="1.5" fill="#4ade80" />
      <rect x="7" y="19" width="50" height="34" fill={url('glow')} />
      <path d="m15 28 8 6-8 6" fill="none" stroke="#4ade80" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="27" y="39" width="13" height="3.4" rx="1.4" fill="#4ade80" />
      <path d="M15 47h22" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  // Chat: two overlapping speech bubbles, the front one with typing dots
  chat: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#2dd4bf'], [1, '#0f766e']])}
        {lin(id('back'), [[0, '#ccfbf1'], [1, '#99f6e4']])}
        {lin(id('front'), [[0, '#ffffff'], [1, '#e2e8f0']])}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <path d="M10 14h30a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H22l-7 6v-6h-5a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" fill={url('back')} opacity="0.85" />
      <path d="M26 26h28a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-4v6l-7-6H26a5 5 0 0 1-5-5V31a5 5 0 0 1 5-5z" fill="#042f2e" opacity="0.3" transform="translate(0 2)" />
      <path d="M26 26h28a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-4v6l-7-6H26a5 5 0 0 1-5-5V31a5 5 0 0 1 5-5z" fill={url('front')} />
      <circle cx="31" cy="38" r="2.6" fill="#0d9488" />
      <circle cx="40" cy="38" r="2.6" fill="#0d9488" />
      <circle cx="49" cy="38" r="2.6" fill="#0d9488" />
    </>
  ),
  // Forum: a board of threads, the second one with an indented reply
  forum: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#a78bfa'], [1, '#5b21b6']])}
        {lin(id('card'), [[0, '#ffffff'], [1, '#ede9fe']])}
        {lin(id('dot'), [[0, '#fbbf24'], [1, '#f97316']], 1, 1)}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <rect x="8" y="9" width="48" height="48" rx="6" fill="#2e1065" opacity="0.35" transform="translate(0 2)" />
      <rect x="8" y="9" width="48" height="48" rx="6" fill={url('card')} />
      <circle cx="16" cy="19" r="4" fill={url('dot')} />
      <rect x="23" y="16" width="26" height="3" rx="1.5" fill="#4c1d95" />
      <rect x="23" y="21" width="17" height="2.4" rx="1.2" fill="#c4b5fd" />
      <path d="M8 29h48" stroke="#ddd6fe" strokeWidth="1.2" />
      <circle cx="16" cy="36" r="4" fill="#38bdf8" />
      <rect x="23" y="33" width="22" height="3" rx="1.5" fill="#4c1d95" />
      <rect x="23" y="38" width="14" height="2.4" rx="1.2" fill="#c4b5fd" />
      <path d="M16 41v7h7" fill="none" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27" cy="48" r="3" fill="#34d399" />
      <rect x="33" y="46.5" width="15" height="2.6" rx="1.3" fill="#7c3aed" opacity="0.7" />
    </>
  ),
  // Profile: medal with a star on a ribbon
  profile: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#f472b6'], [1, '#9d174d']])}
        {lin(id('gold'), [[0, '#fef08a'], [0.5, '#facc15'], [1, '#ca8a04']], 1, 1)}
        {lin(id('rib'), [[0, '#60a5fa'], [1, '#1d4ed8']])}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <path d="M20 4h10l6 22h-10zM44 4H34l-6 22h10z" fill={url('rib')} />
      <path d="M30 4h4l-2 8z" fill="#1e3a8a" opacity="0.4" />
      <circle cx="32" cy="40" r="17" fill="#500724" opacity="0.35" transform="translate(0 2)" />
      <circle cx="32" cy="40" r="17" fill={url('gold')} />
      <circle cx="32" cy="40" r="12.5" fill="none" stroke="#a16207" strokeWidth="1.4" opacity="0.6" />
      <path d="m32 31 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2-4.5-4.4 6.2-.9z" fill="#fff7d6" stroke="#a16207" strokeWidth="0.8" />
    </>
  ),
  // Feedback: a gold star on a deep violet tile, with a small speech bubble
  feedback: (id, url) => (
    <>
      <defs>
        {lin(id('bg'), [[0, '#7c3aed'], [1, '#1e1b4b']])}
        {lin(id('star'), [[0, '#fde68a'], [0.55, '#fbbf24'], [1, '#d97706']], 1, 1)}
        {lin(id('bub'), [[0, '#ffffff'], [1, '#dbeafe']])}
      </defs>
      <rect width="64" height="64" fill={url('bg')} />
      <circle cx="50" cy="12" r="1.2" fill="#fff" opacity="0.7" />
      <circle cx="12" cy="18" r="0.9" fill="#fff" opacity="0.5" />
      <path d="m29 12 5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L29 39.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z" fill="#000" opacity="0.28" transform="translate(1.5 2.5)" />
      <path d="m29 12 5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L29 39.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z" fill={url('star')} stroke="#b45309" strokeWidth="1" strokeLinejoin="round" />
      <path d="m29 16.5 3.9 7.9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      <path d="M38 40h17a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-9l-5 4v-4h-3a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" fill={url('bub')} />
      <g fill="#7c3aed"><circle cx="41.5" cy="48" r="1.6" /><circle cx="46.5" cy="48" r="1.6" /><circle cx="51.5" cy="48" r="1.6" /></g>
    </>
  ),
}

export function AppIcon({ app, size = 40 }: { app: AppId; size?: number }) {
  const raw = useId()
  const uid = raw.replace(/[^a-zA-Z0-9]/g, '')
  const id = (n: string) => `${uid}-${n}`
  const url = (n: string) => `url(#${uid}-${n})`
  return (
    <span className={`app-icon app-icon-${app}`} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 64 64" width="100%" height="100%">
        {ICONS[app](id, url)}
        {/* top light shared by every icon */}
        <rect width="64" height="32" fill="#fff" opacity="0.07" />
      </svg>
    </span>
  )
}
