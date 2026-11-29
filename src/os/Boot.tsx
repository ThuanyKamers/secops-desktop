import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'
import { MISSIONS, TRACKS } from '../content'
import { LANGS } from '../i18n'
import type { OsId } from '../core/types'
import { LangSelect } from './Desktop'
import { OS_LIST } from './osList'
import { ThreatGlobe } from './ThreatGlobe'

// Fictional alert feed for the landing page. IPs are documentation ranges (RFC 5737).
const FEED = [
  ['HIGH', 'vpn-gw-01', 'auth.failure x214 from 203.0.113.77'],
  ['MED', 'mail-01', 'phish.url clicked by r.costa'],
  ['LOW', 'fw-edge', 'scan.tcp 198.51.100.23 → :22,:3389'],
  ['HIGH', 'dc-02', 'kerberos.tgs anomaly svc_backup'],
  ['MED', 'web-03', 'waf.sqli blocked /api/track?id='],
  ['LOW', 'edr', 'powershell -enc on WS-0142'],
  ['HIGH', 'iam', 'mfa.fatigue 9 prompts d.amorim'],
  ['MED', 's3-logs', 'bucket policy changed public-read'],
] as const

function useFeed(size = 5) {
  const [start, setStart] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setStart((s) => (s + 1) % FEED.length), 2200)
    return () => clearInterval(id)
  }, [])
  return Array.from({ length: size }, (_, i) => ({ row: FEED[(start + i) % FEED.length], key: start + i }))
}

function useUtcClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now.toISOString().slice(11, 19)
}

function OsCard({ id, logo, index, selected, onPick }: { id: OsId; logo: string; index: number; selected: boolean; onPick: () => void }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLButtonElement>(null)
  const tilt = (e: PointerEvent) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${(x * 16).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`)
  }
  const reset = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }
  return (
    <button ref={ref} className={`os-card os-card-${id} ${selected ? 'selected' : ''}`} onClick={onPick} onPointerMove={tilt} onPointerLeave={reset} autoFocus={selected}>
      <span className="osc-code" aria-hidden>WS-0{index + 1}</span>
      <span className="osc-stage" aria-hidden>
        <span className="osc-device">
          <span className="osc-screen"><svg viewBox="0 0 24 24"><path fill="currentColor" fillRule="evenodd" d={logo} /></svg></span>
          <span className="osc-base" />
        </span>
      </span>
      <span className="osc-name">{t(`boot.os.${id}`)}</span>
      <span className="osc-go" aria-hidden>{t('boot.boot')} ›</span>
    </button>
  )
}

export function Boot() {
  const { t } = useTranslation()
  const saved = useGame((s) => s.os)
  const chooseOs = useGame((s) => s.chooseOs)
  const feed = useFeed()
  const clock = useUtcClock()

  return (
    <main className="boot">
      <div className="boot-bg" aria-hidden>
        <div className="boot-floor" />
        <div className="boot-noise" />
      </div>

      <header className="boot-bar">
        <div className="boot-brand">
          <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden><path d="M32 6 54 14v16c0 14-9.5 24-22 28C19.5 54 10 44 10 30V14z" fill="none" stroke="currentColor" strokeWidth="4" /><path d="m22 32 7 7 13-14" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>SECOPS<i>//</i>DESKTOP</span>
        </div>
        <div className="boot-bar-right">
          <span className="boot-status"><b aria-hidden />{t('boot.status')}</span>
          <span className="boot-clock mono" aria-hidden>{clock} UTC</span>
          <label className="boot-lang">
            <span className="visually-hidden">{t('boot.language')}</span>
            <LangSelect />
          </label>
        </div>
      </header>

      <section className="boot-hero">
        <div className="boot-copy">
          <p className="boot-tag mono">{t('boot.tag')}</p>
          <h1 className="boot-title" data-text={t('boot.title')}>{t('boot.title')}</h1>
          <p className="boot-sub">{t('boot.subtitle')}</p>
          <dl className="boot-stats">
            <div><dt>{t('boot.stats.missions')}</dt><dd>{String(MISSIONS.length).padStart(2, '0')}</dd></div>
            <div><dt>{t('boot.stats.tracks')}</dt><dd>{String(TRACKS.length).padStart(2, '0')}</dd></div>
            <div><dt>{t('boot.stats.languages')}</dt><dd>{String(LANGS.length).padStart(2, '0')}</dd></div>
          </dl>
        </div>

        <div className="boot-visual">
          <div className="hud-frame">
            <span className="hud-label mono" aria-hidden>{t('boot.feed')}</span>
            <ThreatGlobe />
            <ol className="boot-feed mono" aria-hidden>
              {feed.map(({ row: [sev, host, msg], key }) => (
                <li key={key}><span className={`bf-sev bf-${sev.toLowerCase()}`}>{sev}</span><span className="host">{host}</span><span className="msg">{msg}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="boot-pick">
        <h2 className="mono">{t('boot.chooseOs')}</h2>
        <div className="os-grid" role="group" aria-label={t('boot.chooseOs')}>
          {OS_LIST.map((o, i) => (
            <OsCard key={o.id} id={o.id} logo={o.logo} index={i} selected={saved === o.id} onPick={() => chooseOs(o.id)} />
          ))}
        </div>
      </section>

      <footer className="boot-foot">
        <a href="https://github.com/ThuanyKamers" target="_blank" rel="noreferrer">{t('boot.footer')}</a>
      </footer>
    </main>
  )
}
