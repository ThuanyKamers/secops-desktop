import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'
import type { OsId, ShellHost } from '../core/types'
import { complete, exec, loginBanner, newSession, type Session } from '../engine/shell'

// Terminal emulator styled after each OS's default: Windows Terminal (PowerShell, then ssh),
// macOS Terminal (zsh) and kitty on Arch (bash). The local machine has almost nothing on it;
// the work happens on the mission's servers, reached with ssh like in a real SOC.

const MAX_LINES = 4000
const ESC = String.fromCharCode(27)

type Line = { kind: 'out'; text: string } | { kind: 'cmd'; prompt: Session; cwd: string; text: string }

function localHost(os: OsId): ShellHost {
  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
  if (os === 'windows') {
    return { hostname: 'SOC-LT-0415', user: 'analyst', home: '/Users/analyst', flavor: 'pwsh', now, files: {} }
  }
  const home = os === 'macos' ? '/Users/analyst' : '/home/analyst'
  return {
    hostname: os === 'macos' ? 'MacBook-Pro' : 'arch',
    user: 'analyst',
    home,
    flavor: os === 'macos' ? 'zsh' : 'arch',
    now,
    uname: os === 'macos' ? 'Darwin MacBook-Pro.local 23.4.0 Darwin Kernel Version 23.4.0 arm64' : 'Linux arch 6.8.2-arch1-1 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux',
    files: {
      [`${home}/.ssh/config`]: 'Host *.orbitae.example\n    User analyst\n    IdentityFile ~/.ssh/id_ed25519\n',
      [`${home}/.ssh/id_ed25519.pub`]: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOrb1taeS0cTra1n1ngK3y analyst@soc\n',
    },
    dirs: [`${home}/Documents`, `${home}/Downloads`, `${home}/Desktop`],
  }
}

/** what a fresh window prints before the first prompt */
function greeting(host: ShellHost): string[] {
  if (host.flavor === 'pwsh') return ['PowerShell 7.4.1', '']
  if (host.flavor === 'zsh') {
    const d = new Date()
    return [`Last login: ${d.toDateString().slice(0, 10)} ${d.toTimeString().slice(0, 8)} on ttys000`]
  }
  return []
}

function shortPath(s: Session, cwd: string) {
  const { home } = s.host
  if (s.host.flavor === 'pwsh') return 'C:' + cwd.replace(/\//g, '\\')
  const tilde = cwd === home ? '~' : cwd.startsWith(home + '/') ? '~' + cwd.slice(home.length) : cwd
  if (s.host.flavor === 'bash') return tilde
  return tilde === '~' || tilde === '/' ? tilde : tilde.split('/').pop()!
}

function Prompt({ s, cwd }: { s: Session; cwd: string }) {
  const { user, hostname, flavor } = s.host
  const p = shortPath(s, cwd)
  if (flavor === 'pwsh') return <span className="tp-pwsh">PS {p}&gt; </span>
  if (flavor === 'zsh') return <span>{user}@{hostname} {p} % </span>
  if (flavor === 'arch') return <span>[<span className="tp-user">{user}@{hostname}</span> <span className="tp-path">{p}</span>]$ </span>
  return <span><span className="tp-user">{user}@{hostname}</span>:<span className="tp-path">{p}</span>$ </span>
}

/** renders the few ANSI SGR codes the shell emits (bold + 8 colours + grey) */
function Ansi({ text }: { text: string }) {
  if (!text.includes(ESC + '[')) return <>{text}</>
  const out: ReactNode[] = []
  const re = new RegExp(`${ESC}\\[([0-9;]*)m`, 'g')
  let last = 0
  let cls: string[] = []
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(cls.length ? <span key={k++} className={cls.join(' ')}>{text.slice(last, m.index)}</span> : text.slice(last, m.index))
    const codes = m[1].split(';').filter(Boolean).map(Number)
    if (!codes.length || codes.includes(0)) cls = []
    for (const c of codes) if (c === 1) cls.push('ab'); else if ((c >= 30 && c <= 37) || c === 90) cls = [...cls.filter((x) => !x.startsWith('ac')), `ac${c}`]
    last = re.lastIndex
  }
  if (last < text.length) out.push(cls.length ? <span key={k++} className={cls.join(' ')}>{text.slice(last)}</span> : text.slice(last))
  return <>{out}</>
}

export function Terminal() {
  const { t } = useTranslation()
  const os = useGame((s) => s.os) ?? 'linux'
  const servers = useGame((s) => s.run?.data.servers)
  const missionId = useGame((s) => s.run?.missionId)
  const log = useGame((s) => s.log)
  const closeApp = useGame((s) => s.closeApp)
  const local = useMemo(() => localHost(os), [os])
  // one mutable list shared by every session in this window, like a shell's history file
  const [history] = useState<string[]>(() => [])
  const [stack, setStack] = useState<Session[]>(() => [newSession(local, history)])
  const [lines, setLines] = useState<Line[]>(() => greeting(local).map((text) => ({ kind: 'out', text })))
  const [input, setInput] = useState('')
  const [hIdx, setHIdx] = useState<number | null>(null)
  const draft = useRef('')
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const s = stack[stack.length - 1]

  // a new mission (or none) means the old ssh session no longer exists
  const [seenMission, setSeenMission] = useState(missionId)
  if (seenMission !== missionId) {
    setSeenMission(missionId)
    if (stack.length > 1) {
      setStack([stack[0]])
      setLines((l) => [...l, { kind: 'out', text: `Connection to ${s.host.fqdn ?? s.host.hostname} closed by remote host.` }])
    }
  }

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const print = (add: Line[]) => setLines((l) => {
    const next = [...l, ...add]
    return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next
  })

  const submit = () => {
    const cmd = input
    const echo: Line = { kind: 'cmd', prompt: s, cwd: s.cwd, text: cmd }
    setInput('')
    setHIdx(null)
    if (!cmd.trim()) { print([echo]); return }
    if (history[history.length - 1] !== cmd) history.push(cmd)
    log({ type: 'term.cmd', host: s.host.hostname, cmd })
    let res
    if (s.host.flavor === 'pwsh' && /^\s*whoami\s*$/.test(cmd)) res = { lines: [`${s.host.hostname.toLowerCase()}\\${s.host.user}`] }
    else res = exec(cmd, s, { servers: stack.length === 1 ? servers ?? [] : [] })
    if (res.clear) { setLines([]); return }
    const out: Line[] = [echo, ...res.lines.map((text) => ({ kind: 'out' as const, text }))]
    if (res.connect) {
      const srv = res.connect
      const next = newSession(srv, history)
      out.push(...loginBanner(srv).map((text) => ({ kind: 'out' as const, text })))
      setStack([...stack, next])
      log({ type: 'term.cmd', host: srv.hostname, cmd: '# login' })
    } else if (res.exit) {
      if (stack.length > 1) {
        out.push({ kind: 'out', text: 'logout' }, { kind: 'out', text: `Connection to ${s.host.fqdn ?? s.host.hostname} closed.` })
        setStack(stack.slice(0, -1))
      } else {
        closeApp('terminal')
        return
      }
    }
    // cwd may have changed in place; a new array makes React re-render the prompt
    setStack((st) => [...st])
    print(out)
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = history
    if (e.key === 'Enter') { e.preventDefault(); submit(); return }
    if (e.key === 'Tab') {
      e.preventDefault()
      const r = complete(input, s)
      if (r.options.length) print([{ kind: 'cmd', prompt: s, cwd: s.cwd, text: input }, { kind: 'out', text: r.options.join('  ') }])
      setInput(r.line)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!h.length) return
      if (hIdx === null) draft.current = input
      const i = hIdx === null ? h.length - 1 : Math.max(0, hIdx - 1)
      setHIdx(i)
      setInput(h[i])
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (hIdx === null) return
      const i = hIdx + 1
      if (i >= h.length) { setHIdx(null); setInput(draft.current) } else { setHIdx(i); setInput(h[i]) }
      return
    }
    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); setLines([]); return }
    if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && !window.getSelection()?.toString()) {
      e.preventDefault()
      print([{ kind: 'cmd', prompt: s, cwd: s.cwd, text: input + '^C' }])
      setInput('')
      setHIdx(null)
      return
    }
    if (e.ctrlKey && (e.key === 'd' || e.key === 'D') && !input) { e.preventDefault(); setInput('exit'); setTimeout(() => inputRef.current?.form?.requestSubmit(), 0) }
  }

  const focus = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
  }

  const title = stack.length > 1 ? `${s.host.user}@${s.host.hostname}: ${shortPath(s, s.cwd)}` : s.host.flavor === 'pwsh' ? 'PowerShell' : `${s.host.user}@${s.host.hostname}`

  return (
    <div className={`app term-app term-${os}`} onClick={focus}>
      {os === 'windows' && (
        <div className="term-tabs" aria-hidden>
          <span className="term-tab">
            <svg viewBox="0 0 16 16" width="14" height="14"><rect width="16" height="16" rx="3" fill="#2b5797" /><path d="m4 4.5 4 3.5-4 3.5M8.5 11.5H12" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" /></svg>
            {title}
            <span className="term-tab-x">×</span>
          </span>
          <span className="term-tab-add">+</span>
          <span className="term-tab-add">⌄</span>
        </div>
      )}
      <div className="term-screen mono" ref={scrollRef} role="log" aria-label={t('terminal.output')}>
        {lines.map((l, i) => (
          <div key={i} className="term-line">
            {l.kind === 'cmd' ? <><Prompt s={l.prompt} cwd={l.cwd} />{l.text}</> : <Ansi text={l.text || ' '} />}
          </div>
        ))}
        <form className="term-line term-input-line" onSubmit={(e) => { e.preventDefault(); submit() }}>
          <Prompt s={s} cwd={s.cwd} />
          <input
            ref={inputRef}
            className="term-input"
            value={input}
            onChange={(e) => { setInput(e.target.value); setHIdx(null) }}
            onKeyDown={onKey}
            aria-label={t('terminal.input')}
            autoFocus
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
          />
        </form>
      </div>
    </div>
  )
}
