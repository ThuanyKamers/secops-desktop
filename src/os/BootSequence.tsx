import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'
import { CyberBg } from './CyberBg'
import { OS_LIST } from './osList'

// After picking a workstation: a holographic OS emblem rises from a projector ring while a
// secure-boot log runs, then "access granted" and the console dissolves into the login.

const LOG = [
  'Verifying secure boot chain',
  'Loading kernel modules',
  'Starting EDR sensor',
  'Mounting /var/log/siem',
  'Opening VPN tunnel → orbitae.example',
  'Syncing threat intel feeds',
  'Loading analyst profile',
]
const LINE_MS = 360
const GRANTED_AT = 300 + LOG.length * LINE_MS + 250
const EXIT_AT = GRANTED_AT + 750
const DONE_AT = EXIT_AT + 550

export function BootSequence() {
  const { t } = useTranslation()
  const os = useGame((s) => s.os)!
  const finish = useGame((s) => s.finishIntro)
  const [lines, setLines] = useState(0)
  const [stage, setStage] = useState<'run' | 'granted' | 'exit'>('run')
  const [pct, setPct] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    const timers = LOG.map((_, i) => setTimeout(() => setLines(i + 1), 300 + i * LINE_MS))
    timers.push(setTimeout(() => setStage('granted'), GRANTED_AT))
    timers.push(setTimeout(() => setStage('exit'), EXIT_AT))
    timers.push(setTimeout(finish, DONE_AT))
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(100, Math.round(((now - t0) / GRANTED_AT) * 100))
      setPct(p)
      if (p < 100) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const skip = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && finish()
    window.addEventListener('keydown', skip)
    return () => {
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', skip)
    }
  }, [finish])

  const logo = OS_LIST.find((o) => o.id === os)!.logo

  return (
    <main className={`bootseq cyber os-${os} stage-${stage}`} onClick={finish} aria-busy={stage !== 'exit'}>
      <CyberBg />
      <div className="bs-wrap">
        <div className="bs-core" aria-hidden>
          <div className="bs-platform">
            <span className="bs-ring r1" />
            <span className="bs-ring r2" />
            <span className="bs-ring r3" />
            <span className="bs-beam" />
          </div>
          <div className="bs-emblem">
            <svg viewBox="0 0 24 24"><path fill="currentColor" fillRule="evenodd" d={logo} /></svg>
          </div>
          <svg className="bs-progress" viewBox="0 0 120 120">
            <circle className="track" cx="60" cy="60" r="54" />
            <circle className="bar" cx="60" cy="60" r="54" pathLength={100} style={{ strokeDashoffset: 100 - pct }} />
          </svg>
        </div>

        <section className="bs-panel">
          <header className="bs-head mono">
            <span>{t('seq.title', { os: t(`boot.os.${os}`) })}</span>
            <span className="bs-pct">{String(pct).padStart(3, '0')}%</span>
          </header>
          <ol className="bs-log mono" aria-live="polite">
            {LOG.slice(0, lines).map((l, i) => (
              <li key={l}>
                <span className="ok">[ OK ]</span> {l}
                {i === lines - 1 && stage === 'run' && <span className="caret" aria-hidden>_</span>}
              </li>
            ))}
          </ol>
          <div className="bs-bar" aria-hidden><span style={{ width: `${pct}%` }} /></div>
          <p className={`bs-granted ${stage !== 'run' ? 'on' : ''}`} role="status">{stage !== 'run' ? t('seq.granted') : ''}</p>
        </section>
      </div>
      <p className="bs-skip mono">{t('seq.skip')}</p>
    </main>
  )
}
