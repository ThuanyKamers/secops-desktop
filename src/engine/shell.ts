// A small, read-mostly Unix shell that runs in memory over a mission's fake server.
//
// It supports what an analyst uses to read evidence on a box: pipes (|), && and ;,
// > / >> into the home folder or /tmp, globs (*.log), $HOME-style variables, and the
// commands in COMMANDS below. Output may carry ANSI colour codes (only when it goes
// straight to the screen, like a real tty); the Terminal app renders them.

import type { ShellHost, ShellProc } from '../core/types'
import { sha256 } from './sha256'

export interface Session {
  host: ShellHost
  cwd: string
  /** files the player wrote with > or >> during this session */
  writes: Record<string, string>
  /** commands typed in this terminal window, oldest first */
  history: string[]
  /** epoch ms when the session started, to move the host clock forward */
  startedAt: number
}

export interface ExecResult {
  /** lines to print (may contain ANSI SGR codes) */
  lines: string[]
  clear?: boolean
  exit?: boolean
  /** ssh asked to connect to this server */
  connect?: ShellHost
}

export interface ShellEnv {
  /** servers reachable with ssh from the local machine */
  servers: ShellHost[]
}

export function newSession(host: ShellHost, history: string[] = []): Session {
  return { host, cwd: host.home, writes: {}, history, startedAt: Date.now() }
}

// ---- colours -------------------------------------------------------------

const C = {
  dir: '\x1b[1;34m',
  exe: '\x1b[1;32m',
  match: '\x1b[1;31m',
  file: '\x1b[35m',
  sep: '\x1b[36m',
  num: '\x1b[32m',
  dim: '\x1b[90m',
  off: '\x1b[0m',
}

// ---- paths and files -----------------------------------------------------

export function normPath(path: string, s: Session): string {
  let p = path
  if (p === '~' || p.startsWith('~/')) p = s.host.home + p.slice(1)
  if (!p.startsWith('/')) p = `${s.cwd}/${p}`
  const out: string[] = []
  for (const part of p.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return '/' + out.join('/')
}

const files = (s: Session) => ({ ...s.host.files, ...s.writes })

function isFile(s: Session, p: string) {
  return p in s.host.files || p in s.writes
}

function isDir(s: Session, p: string): boolean {
  if (p === '/') return true
  const pre = p + '/'
  if (s.host.dirs?.some((d) => d === p || d.startsWith(pre))) return true
  return Object.keys(files(s)).some((f) => f.startsWith(pre))
}

/** names directly inside a directory */
function children(s: Session, dir: string): { name: string; dir: boolean }[] {
  const pre = dir === '/' ? '/' : dir + '/'
  const seen = new Map<string, boolean>()
  for (const p of [...Object.keys(files(s)), ...(s.host.dirs ?? []).map((d) => d + '/')]) {
    if (!p.startsWith(pre) || p === pre) continue
    const rest = p.slice(pre.length)
    const slash = rest.indexOf('/')
    const name = slash === -1 ? rest : rest.slice(0, slash)
    if (!name) continue
    seen.set(name, (seen.get(name) ?? false) || slash !== -1)
  }
  return [...seen.entries()].map(([name, d]) => ({ name, dir: d })).sort((a, b) => a.name.localeCompare(b.name))
}

function meta(s: Session, p: string) {
  const m = s.host.meta?.[p]
  const inHome = p === s.host.home || p.startsWith(s.host.home + '/') || p in s.writes
  const owner = m?.owner ?? (inHome ? s.host.user : 'root')
  return {
    owner,
    group: m?.group ?? owner,
    mode: m?.mode ?? (isDir(s, p) ? 'drwxr-xr-x' : '-rw-r--r--'),
    mtime: m?.mtime ?? s.host.now,
  }
}

function canRead(s: Session, p: string): boolean {
  const m = meta(s, p)
  if (m.owner === s.host.user) return m.mode[1] === 'r'
  if (m.group === s.host.user || (s.host.groups ?? []).includes(m.group)) return m.mode[4] === 'r'
  return m.mode[7] === 'r'
}

function canWrite(s: Session, p: string): boolean {
  return p.startsWith(s.host.home + '/') || p.startsWith('/tmp/')
}

class ShellError extends Error {}

function readFile(s: Session, cmd: string, path: string): string {
  const p = normPath(path, s)
  if (isDir(s, p) && !isFile(s, p)) throw new ShellError(`${cmd}: ${path}: Is a directory`)
  if (!isFile(s, p)) throw new ShellError(`${cmd}: ${path}: No such file or directory`)
  if (!canRead(s, p)) throw new ShellError(`${cmd}: ${path}: Permission denied`)
  return files(s)[p]
}

// ---- lexer ---------------------------------------------------------------

type Tok = { t: 'w'; v: string; glob: boolean } | { t: 'op'; v: '|' | '>' | '>>' | '2>' | '&&' | ';' }

function expandVars(v: string, s: Session) {
  const vars: Record<string, string> = { HOME: s.host.home, USER: s.host.user, PWD: s.cwd, HOSTNAME: s.host.hostname, SHELL: '/bin/bash' }
  return v.replace(/\$(\w+)|\$\{(\w+)\}/g, (_, a, b) => vars[a ?? b] ?? '')
}

function lex(line: string, s: Session): Tok[] {
  const out: Tok[] = []
  let i = 0
  while (i < line.length) {
    const c = line[i]
    if (c === ' ' || c === '\t') { i++; continue }
    if (c === '#') break
    if (line.startsWith('&&', i)) { out.push({ t: 'op', v: '&&' }); i += 2; continue }
    if (line.startsWith('2>', i)) { out.push({ t: 'op', v: '2>' }); i += 2; continue }
    if (line.startsWith('>>', i)) { out.push({ t: 'op', v: '>>' }); i += 2; continue }
    if (c === '>' || c === '|' || c === ';') { out.push({ t: 'op', v: c }); i++; continue }
    let v = ''
    let glob = false
    while (i < line.length && !' \t|;>'.includes(line[i]) && !line.startsWith('&&', i)) {
      const ch = line[i]
      if (ch === "'") {
        const end = line.indexOf("'", i + 1)
        if (end === -1) throw new ShellError('syntax error: unexpected end of line (missing \')')
        v += line.slice(i + 1, end)
        i = end + 1
      } else if (ch === '"') {
        let j = i + 1
        let chunk = ''
        while (j < line.length && line[j] !== '"') {
          if (line[j] === '\\' && '"\\$'.includes(line[j + 1] ?? '')) { chunk += line[j + 1]; j += 2 } else chunk += line[j++]
        }
        if (j >= line.length) throw new ShellError('syntax error: unexpected end of line (missing ")')
        v += expandVars(chunk, s)
        i = j + 1
      } else if (ch === '\\' && i + 1 < line.length) {
        v += line[i + 1]
        i += 2
      } else {
        let j = i
        while (j < line.length && !' \t|;>\'"\\'.includes(line[j]) && !line.startsWith('&&', j)) j++
        let raw = line.slice(i, j)
        if (/[*?[]/.test(raw)) glob = true
        if (!v && (raw === '~' || raw.startsWith('~/'))) raw = s.host.home + raw.slice(1)
        v += expandVars(raw, s)
        i = j
      }
    }
    out.push({ t: 'w', v, glob })
  }
  return out
}

function globToRe(p: string) {
  return new RegExp('^' + p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '$')
}

function expandGlob(word: string, s: Session): string[] {
  const slash = word.lastIndexOf('/')
  const dirPart = slash === -1 ? '' : word.slice(0, slash + 1)
  const base = slash === -1 ? word : word.slice(slash + 1)
  const dir = normPath(dirPart || '.', s)
  if (!isDir(s, dir)) return [word]
  const re = globToRe(base)
  const hits = children(s, dir).filter((c) => re.test(c.name) && (base.startsWith('.') || !c.name.startsWith('.')))
  return hits.length ? hits.map((c) => dirPart + c.name) : [word]
}

interface Cmd { argv: string[]; out?: { path: string; append: boolean }; errNull?: boolean }
interface Chain { op: '&&' | ';'; pipeline: Cmd[] }

function parse(line: string, s: Session): Chain[] {
  const toks = lex(line, s)
  const chains: Chain[] = []
  let pipeline: Cmd[] = []
  let cmd: Cmd = { argv: [] }
  let nextOp: '&&' | ';' = ';'
  const endCmd = () => {
    if (!cmd.argv.length) throw new ShellError("syntax error near unexpected token `|'")
    pipeline.push(cmd)
    cmd = { argv: [] }
  }
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i]
    if (tk.t === 'w') {
      if (tk.glob) cmd.argv.push(...expandGlob(tk.v, s))
      else cmd.argv.push(tk.v)
      continue
    }
    if (tk.v === '>' || tk.v === '>>' || tk.v === '2>') {
      const target = toks[++i]
      if (!target || target.t !== 'w') throw new ShellError("syntax error near unexpected token `newline'")
      if (tk.v === '2>') cmd.errNull = target.v === '/dev/null'
      else cmd.out = { path: target.v, append: tk.v === '>>' }
      continue
    }
    if (tk.v === '|') { endCmd(); continue }
    // && or ;
    if (cmd.argv.length) endCmd()
    if (pipeline.length) chains.push({ op: nextOp, pipeline })
    pipeline = []
    nextOp = tk.v
  }
  if (cmd.argv.length) endCmd()
  else if (pipeline.length && toks.length && toks[toks.length - 1].t === 'op' && toks[toks.length - 1].v === '|') throw new ShellError("syntax error: unexpected end of file")
  if (pipeline.length) chains.push({ op: nextOp, pipeline })
  return chains
}

// ---- option parsing ------------------------------------------------------

/** splits -abc into flags; options listed in `withValue` take the next word (or the rest of the cluster) */
function opts(args: string[], withValue = '', longMap: Record<string, string> = {}) {
  const flags = new Set<string>()
  const values: Record<string, string> = {}
  const rest: string[] = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === '--') { rest.push(...args.slice(i + 1)); break }
    if (a.startsWith('--') && a.length > 2) {
      const [k, v] = a.slice(2).split('=')
      const short = longMap[k]
      if (!short) throw new ShellError(`unrecognized option '${a}'`)
      if (withValue.includes(short)) values[short] = v ?? args[++i] ?? ''
      else flags.add(short)
      continue
    }
    if (a.startsWith('-') && a.length > 1 && !/^-\d/.test(a)) {
      for (let j = 1; j < a.length; j++) {
        const f = a[j]
        if (withValue.includes(f)) {
          values[f] = a.slice(j + 1) || args[++i] || ''
          break
        }
        flags.add(f)
      }
      continue
    }
    rest.push(a)
  }
  return { flags, values, rest }
}

// ---- commands ------------------------------------------------------------

interface IO { stdin: string | null; tty: boolean; s: Session; env: ShellEnv }
interface Out { out: string; err?: string; code?: number; clear?: boolean; exit?: boolean; connect?: ShellHost }
type Command = (args: string[], io: IO) => Out

const lines = (text: string) => {
  if (!text) return []
  const l = text.split('\n')
  if (l[l.length - 1] === '') l.pop()
  return l
}
const join = (l: string[]) => (l.length ? l.join('\n') + '\n' : '')

/** reads every file argument (or stdin), keeping per-file errors */
function inputs(cmd: string, paths: string[], io: IO): { name: string; text: string }[] {
  if (!paths.length || (paths.length === 1 && paths[0] === '-')) {
    if (io.stdin === null) throw new ShellError(`${cmd}: missing file operand`)
    return [{ name: '-', text: io.stdin }]
  }
  return paths.map((p) => ({ name: p, text: readFile(io.s, cmd, p) }))
}

function fmtDate(iso: string, style: 'ls' | 'long' | 'last' = 'ls') {
  const d = new Date(iso)
  const mon = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
  const day = d.getUTCDate()
  const hm = iso.slice(11, 16)
  const wd = d.toLocaleString('en-US', { weekday: 'short', timeZone: 'UTC' })
  if (style === 'long') return `${wd} ${mon} ${String(day).padStart(2, ' ')} ${iso.slice(11, 19)} UTC ${d.getUTCFullYear()}`
  if (style === 'last') return `${wd} ${mon} ${String(day).padStart(2, ' ')} ${hm}`
  return `${mon} ${String(day).padStart(2, ' ')} ${hm}`
}

function hostNow(s: Session) {
  const t = new Date(s.host.now).getTime() + (Date.now() - s.startedAt)
  return new Date(t).toISOString().replace(/\.\d+Z$/, 'Z')
}

function human(n: number) {
  if (n < 1024) return String(n)
  const u = ['K', 'M', 'G']
  let v = n
  let i = -1
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++ }
  return (v < 10 ? v.toFixed(1) : String(Math.round(v))) + u[i]
}

const bytes = (t: string) => new TextEncoder().encode(t).length

const ls: Command = (args, io) => {
  const { flags, rest } = opts(args, '', { all: 'a', 'human-readable': 'h' })
  const { s } = io
  const targets = rest.length ? rest : ['.']
  const long = flags.has('l')
  const all = flags.has('a') || flags.has('A')
  const out: string[] = []
  const errs: string[] = []
  const color = (name: string, dir: boolean, mode: string) =>
    io.tty ? (dir ? `${C.dir}${name}${C.off}` : mode.includes('x') ? `${C.exe}${name}${C.off}` : name) : name
  const row = (path: string, name: string) => {
    const m = meta(s, path)
    const dir = isDir(s, path) && !isFile(s, path)
    const size = dir ? 4096 : bytes(files(s)[path] ?? '')
    const sz = flags.has('h') ? human(size) : String(size)
    return `${m.mode} ${dir ? 2 : 1} ${m.owner.padEnd(8)} ${m.group.padEnd(8)} ${sz.padStart(flags.has('h') ? 5 : 7)} ${fmtDate(m.mtime)} ${color(name, dir, m.mode)}`
  }
  targets.forEach((tg, idx) => {
    const p = normPath(tg, s)
    if (isFile(s, p)) {
      out.push(long ? row(p, tg) : tg)
      return
    }
    if (!isDir(s, p)) { errs.push(`ls: cannot access '${tg}': No such file or directory`); return }
    if (!canRead(s, p)) { errs.push(`ls: cannot open directory '${tg}': Permission denied`); return }
    if (targets.length > 1) out.push(`${idx ? '\n' : ''}${tg}:`)
    let entries = children(s, p)
    if (!all) entries = entries.filter((e) => !e.name.startsWith('.'))
    if (long) {
      out.push(`total ${entries.length * 4}`)
      if (flags.has('a')) out.push(row(p, '.'), row(normPath('..', { ...s, cwd: p }), '..'))
      for (const e of entries) out.push(row(p === '/' ? `/${e.name}` : `${p}/${e.name}`, e.name))
    } else if (entries.length) {
      const names = entries.map((e) => color(e.name, e.dir, e.dir ? 'd' : meta(s, `${p}/${e.name}`).mode))
      if (io.tty) out.push(names.join('  '))
      else out.push(...entries.map((e) => e.name))
    }
  })
  return { out: join(out), err: join(errs), code: errs.length ? 2 : 0 }
}

const cat: Command = (args, io) => {
  const { flags, rest } = opts(args)
  let text = inputs('cat', rest, io).map((f) => f.text).join('')
  if (flags.has('n')) text = join(lines(text).map((l, i) => `${String(i + 1).padStart(6)}\t${l}`))
  return { out: text }
}

function headTail(name: 'head' | 'tail'): Command {
  return (args, io) => {
    const norm = args.map((a) => (/^-\d+$/.test(a) ? `-n${a.slice(1)}` : a))
    const { values, rest } = opts(norm, 'nc', { lines: 'n' })
    const raw = values.n ?? '10'
    const files_ = inputs(name, rest.filter((r) => r !== '-f'), io)
    const out: string[] = []
    files_.forEach((f, i) => {
      if (files_.length > 1) out.push(`${i ? '\n' : ''}==> ${f.name} <==`)
      const l = lines(f.text)
      if (name === 'tail' && raw.startsWith('+')) out.push(...l.slice(Math.max(0, Number(raw.slice(1)) - 1)))
      else {
        const n = Math.abs(Number(raw))
        if (Number.isNaN(n)) throw new ShellError(`${name}: invalid number of lines: '${raw}'`)
        out.push(...(name === 'head' ? l.slice(0, n) : l.slice(Math.max(0, l.length - n))))
      }
    })
    return { out: join(out) }
  }
}

/** basic (BRE) grep patterns: \| \+ \? \( \) are operators, the bare characters are literal */
function breToJs(p: string) {
  let out = ''
  for (let i = 0; i < p.length; i++) {
    const c = p[i]
    if (c === '\\' && i + 1 < p.length) {
      const n = p[i + 1]
      out += '|+?(){}'.includes(n) ? n : '\\' + n
      i++
    } else out += '|+?(){}'.includes(c) ? '\\' + c : c
  }
  return out
}

function grepCore(args: string[], io: IO, extended: boolean): Out {
  const { flags, values, rest } = opts(args, 'emA', { 'ignore-case': 'i', 'invert-match': 'v', count: 'c', 'line-number': 'n', 'only-matching': 'o', 'extended-regexp': 'E', 'fixed-strings': 'F', recursive: 'r', 'word-regexp': 'w', color: 'Z', colour: 'Z' })
  const patSrc = values.e ?? rest.shift()
  if (patSrc === undefined) throw new ShellError('Usage: grep [OPTION]... PATTERNS [FILE]...')
  const ere = extended || flags.has('E')
  let src = flags.has('F') ? patSrc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : ere ? patSrc : breToJs(patSrc)
  if (flags.has('w')) src = `\\b(?:${src})\\b`
  let re: RegExp
  try { re = new RegExp(src, flags.has('i') ? 'gi' : 'g') } catch { throw new ShellError(`grep: invalid regular expression: ${patSrc}`) }
  const { s } = io
  let targets = rest
  if (flags.has('r') || flags.has('R')) {
    const roots = rest.length ? rest : ['.']
    targets = []
    for (const r of roots) {
      const p = normPath(r, s)
      if (isFile(s, p)) targets.push(r)
      else for (const f of Object.keys(files(s)).sort()) if (f.startsWith(p === '/' ? '/' : p + '/')) targets.push(f)
    }
  }
  const multi = targets.length > 1 || flags.has('r')
  const max = values.m ? Number(values.m) : Infinity
  const out: string[] = []
  const errs: string[] = []
  let any = false
  const srcs = targets.length ? targets : ['-']
  for (const name of srcs) {
    let text: string
    try { text = name === '-' ? (io.stdin ?? '') : readFile(s, 'grep', name) } catch (e) {
      errs.push((e as Error).message)
      continue
    }
    let count = 0
    const ls_ = lines(text)
    for (let i = 0; i < ls_.length && count < max; i++) {
      const line = ls_[i]
      re.lastIndex = 0
      const hit = re.test(line)
      if (hit === flags.has('v')) continue
      count++
      any = true
      if (flags.has('c')) continue
      const prefix = (multi ? (io.tty ? `${C.file}${name}${C.sep}:${C.off}` : `${name}:`) : '') + (flags.has('n') ? (io.tty ? `${C.num}${i + 1}${C.sep}:${C.off}` : `${i + 1}:`) : '')
      if (flags.has('o') && !flags.has('v')) {
        re.lastIndex = 0
        for (const m of line.matchAll(re)) if (m[0]) out.push(prefix + (io.tty ? `${C.match}${m[0]}${C.off}` : m[0]))
      } else {
        re.lastIndex = 0
        out.push(prefix + (io.tty && !flags.has('v') ? line.replace(re, (m) => (m ? `${C.match}${m}${C.off}` : m)) : line))
      }
    }
    if (flags.has('c')) out.push(multi ? `${name}:${count}` : String(count))
  }
  return { out: join(out), err: join(errs), code: errs.length ? 2 : any ? 0 : 1 }
}

const wc: Command = (args, io) => {
  const { flags, rest } = opts(args, '', { lines: 'l', words: 'w', bytes: 'c' })
  const pick = flags.size ? ['l', 'w', 'c'].filter((f) => flags.has(f) || (f === 'c' && flags.has('m'))) : ['l', 'w', 'c']
  const fs = inputs('wc', rest, io)
  const totals = { l: 0, w: 0, c: 0 }
  const rows = fs.map((f) => {
    const n = { l: (f.text.match(/\n/g) ?? []).length, w: f.text.split(/\s+/).filter(Boolean).length, c: bytes(f.text) }
    totals.l += n.l; totals.w += n.w; totals.c += n.c
    return { n, name: f.name }
  })
  if (rows.length > 1) rows.push({ n: totals, name: 'total' })
  const width = rows.length === 1 && pick.length === 1 ? 0 : Math.max(...rows.flatMap((r) => pick.map((p) => String(r.n[p as 'l']).length)))
  const out = rows.map((r) => [...pick.map((p) => String(r.n[p as 'l']).padStart(width)), r.name === '-' ? '' : r.name].filter(Boolean).join(' '))
  return { out: join(out) }
}

const sort: Command = (args, io) => {
  const { flags, values, rest } = opts(args, 'kt', { numeric: 'n', reverse: 'r', unique: 'u' })
  const fs = inputs('sort', rest, io)
  let l = fs.flatMap((f) => lines(f.text))
  const kf = values.k ? Number(values.k.split(',')[0].split('.')[0]) : 0
  const sep = values.t
  const key = (line: string) => {
    if (!kf) return line
    const parts = sep ? line.split(sep) : line.trim().split(/\s+/)
    return parts.slice(kf - 1).join(sep ?? ' ')
  }
  const numeric = flags.has('n') || flags.has('h')
  const cmp = (a: string, b: string) => {
    const ka = key(a)
    const kb = key(b)
    if (numeric) {
      const d = (parseFloat(ka) || 0) - (parseFloat(kb) || 0)
      if (d) return d
    }
    return ka < kb ? -1 : ka > kb ? 1 : 0
  }
  l = l.map((x, i) => [x, i] as const).sort((a, b) => cmp(a[0], b[0]) || a[1] - b[1]).map((x) => x[0])
  if (flags.has('r')) l.reverse()
  if (flags.has('u')) l = l.filter((x, i) => i === 0 || key(x) !== key(l[i - 1]))
  return { out: join(l) }
}

const uniq: Command = (args, io) => {
  const { flags, rest } = opts(args, '', { count: 'c' })
  const l = lines(inputs('uniq', rest, io)[0].text)
  const groups: [string, number][] = []
  for (const x of l) {
    const last = groups[groups.length - 1]
    if (last && last[0] === x) last[1]++
    else groups.push([x, 1])
  }
  const keep = groups.filter(([, n]) => (flags.has('d') ? n > 1 : flags.has('u') ? n === 1 : true))
  return { out: join(keep.map(([x, n]) => (flags.has('c') ? `${String(n).padStart(7)} ${x}` : x))) }
}

function ranges(list: string): (n: number) => boolean {
  const parts = list.split(',').map((p) => {
    const [a, b] = p.split('-')
    const lo = a ? Number(a) : 1
    const hi = p.includes('-') ? (b ? Number(b) : Infinity) : lo
    if (Number.isNaN(lo) || Number.isNaN(hi)) throw new ShellError(`cut: invalid field value '${p}'`)
    return [lo, hi] as const
  })
  return (n) => parts.some(([lo, hi]) => n >= lo && n <= hi)
}

const cut: Command = (args, io) => {
  const { values, rest } = opts(args, 'dfc', { delimiter: 'd', fields: 'f', characters: 'c' })
  const l = lines(inputs('cut', rest, io).map((f) => f.text).join(''))
  if (values.c) {
    const ok = ranges(values.c)
    return { out: join(l.map((x) => [...x].filter((_, i) => ok(i + 1)).join(''))) }
  }
  if (!values.f) throw new ShellError('cut: you must specify a list of bytes, characters, or fields')
  const d = values.d ?? '\t'
  if (d.length !== 1) throw new ShellError('cut: the delimiter must be a single character')
  const ok = ranges(values.f)
  return { out: join(l.map((x) => (x.includes(d) ? x.split(d).filter((_, i) => ok(i + 1)).join(d) : x))) }
}

// --- a tiny awk: [pattern] [{ print expr, expr ... }] -----------------------

function awkProgram(src: string) {
  const m = /^\s*(.*?)\s*(?:\{\s*(.*?)\s*\})?\s*$/s.exec(src)
  if (!m) throw new ShellError('awk: syntax error')
  const [, patSrc, actSrc] = m
  if (/\b(BEGIN|END|for|while|if|printf|split|gsub|sub)\b|\+\+|\[/.test(src)) {
    throw new ShellError('awk: this training shell supports pattern { print ... } programs only. Try sort | uniq -c for counting.')
  }
  const tokRe = /\s*(\$\(NF-\d+\)|\$NF|\$\d+|NR|NF|"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?|==|!=|>=|<=|!~|~|>|<|&&|\|\||!|,|\/(?:[^/\\]|\\.)+\/|print)/y
  const tokenize = (t: string) => {
    const out: string[] = []
    tokRe.lastIndex = 0
    let pos = 0
    while (pos < t.length) {
      if (!t.slice(pos).trim()) break
      tokRe.lastIndex = pos
      const mm = tokRe.exec(t)
      if (!mm) throw new ShellError(`awk: syntax error at source line 1: ${t.slice(pos).trim()}`)
      out.push(mm[1])
      pos = tokRe.lastIndex
    }
    return out
  }
  type Rec = { f: string[]; line: string; nr: number }
  const value = (tk: string, r: Rec): string => {
    if (tk === '$0') return r.line
    if (tk === '$NF') return r.f[r.f.length - 1] ?? ''
    const back = /^\$\(NF-(\d+)\)$/.exec(tk)
    if (back) return r.f[r.f.length - 1 - Number(back[1])] ?? ''
    if (tk.startsWith('$')) return r.f[Number(tk.slice(1)) - 1] ?? ''
    if (tk === 'NR') return String(r.nr)
    if (tk === 'NF') return String(r.f.length)
    if (tk.startsWith('"')) return tk.slice(1, -1).replace(/\\t/g, '\t').replace(/\\n/g, '\n').replace(/\\"/g, '"')
    return tk
  }
  const isNum = (v: string) => v.trim() !== '' && !Number.isNaN(Number(v))
  const cond = (toks: string[]) => (r: Rec): boolean => {
    // split on || then &&
    const or = splitOn(toks, '||')
    return or.some((part) => splitOn(part, '&&').every((p) => atom(p, r)))
  }
  const atom = (toks: string[], r: Rec): boolean => {
    let neg = false
    let t = toks
    while (t[0] === '!') { neg = !neg; t = t.slice(1) }
    let res: boolean
    if (t.length === 1 && t[0].startsWith('/')) res = new RegExp(t[0].slice(1, -1)).test(r.line)
    else if (t.length === 3) {
      const [a, op, b] = t
      const va = value(a, r)
      if (op === '~' || op === '!~') {
        const rx = new RegExp(b.startsWith('/') ? b.slice(1, -1) : value(b, r))
        res = rx.test(va) === (op === '~')
      } else {
        const vb = value(b, r)
        const both = isNum(va) && isNum(vb)
        const x: number | string = both ? Number(va) : va
        const y: number | string = both ? Number(vb) : vb
        res = op === '==' ? x === y : op === '!=' ? x !== y : op === '>' ? x > y : op === '<' ? x < y : op === '>=' ? x >= y : x <= y
      }
    } else if (t.length === 1) res = !!value(t[0], r) && value(t[0], r) !== '0'
    else throw new ShellError('awk: syntax error in pattern')
    return neg ? !res : res
  }
  const pattern = patSrc ? cond(tokenize(patSrc)) : () => true
  let action: (r: Rec) => string = (r) => r.line
  if (actSrc !== undefined) {
    const at = tokenize(actSrc)
    if (at.length && at[0] !== 'print') throw new ShellError('awk: only print is supported here')
    const groups = splitOn(at.slice(1), ',')
    action = at.length <= 1 ? (r) => r.line : (r) => groups.map((g) => g.map((tk) => value(tk, r)).join('')).join(' ')
  }
  return { pattern, action }
}

function splitOn(toks: string[], sep: string) {
  const out: string[][] = [[]]
  for (const t of toks) {
    if (t === sep) out.push([])
    else out[out.length - 1].push(t)
  }
  return out
}

const awk: Command = (args, io) => {
  const { values, rest } = opts(args, 'F')
  const prog = rest.shift()
  if (!prog) throw new ShellError("usage: awk [-F fs] 'program' [file ...]")
  const { pattern, action } = awkProgram(prog)
  const fsep = values.F === '\\t' ? '\t' : values.F
  const out: string[] = []
  let nr = 0
  for (const f of inputs('awk', rest, io)) {
    for (const line of lines(f.text)) {
      nr++
      const fields = fsep === undefined || fsep === ' ' ? line.trim().split(/\s+/).filter(Boolean) : line.split(fsep)
      const r = { f: fields, line, nr }
      if (pattern(r)) out.push(action(r))
    }
  }
  return { out: join(out) }
}

const find: Command = (args, io) => {
  const { s } = io
  const start = args[0] && !args[0].startsWith('-') ? args[0] : '.'
  const rest = args[0] === start ? args.slice(1) : args
  let name: RegExp | null = null
  let type: string | null = null
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '-name' || rest[i] === '-iname') name = new RegExp(globToRe(rest[++i] ?? '').source, rest[i - 1] === '-iname' ? 'i' : '')
    else if (rest[i] === '-type') type = rest[++i] ?? null
    else throw new ShellError(`find: unknown predicate '${rest[i]}'`)
  }
  const root = normPath(start, s)
  if (!isDir(s, root)) return { out: '', err: `find: '${start}': No such file or directory\n`, code: 1 }
  const all = new Set<string>([root])
  const pre = root === '/' ? '/' : root + '/'
  for (const p of [...Object.keys(files(s)), ...(s.host.dirs ?? [])]) {
    if (!p.startsWith(pre)) continue
    const parts = p.slice(pre.length).split('/')
    for (let i = 1; i <= parts.length; i++) all.add(pre + parts.slice(0, i).join('/'))
  }
  const out = [...all].sort().filter((p) => {
    const base = p.split('/').pop() || p
    if (name && !name.test(base)) return false
    const dir = isDir(s, p) && !isFile(s, p)
    if (type === 'f' && dir) return false
    if (type === 'd' && !dir) return false
    return true
  }).map((p) => (start === '.' ? '.' + p.slice(root.length) || '.' : start.replace(/\/$/, '') + p.slice(root.length)))
  return { out: join(out) }
}

function psTable(procs: ShellProc[], style: 'aux' | 'ef') {
  if (style === 'ef') {
    return ['UID          PID    PPID  C STIME TTY          TIME CMD', ...procs.map((p) =>
      `${p.user.padEnd(8)} ${String(p.pid).padStart(7)} ${String(p.ppid).padStart(7)}  ${Math.min(99, Math.round(p.cpu))} ${p.start} ${(p.tty ?? '?').padEnd(8)} ${`00:${p.time.padStart(5, '0')}`} ${p.cmd}`)]
  }
  return ['USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND', ...procs.map((p) => {
    const vsz = 8000 + ((p.pid * 7919) % 900000)
    const rss = Math.round(vsz * 0.12)
    return `${p.user.padEnd(8)} ${String(p.pid).padStart(7)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${String(vsz).padStart(6)} ${String(rss).padStart(5)} ${(p.tty ?? '?').padEnd(8)} ${(p.stat ?? 'Ss').padEnd(4)} ${p.start}   ${p.time.padStart(4)} ${p.cmd}`
  })]
}

const ps: Command = (args, io) => {
  const procs = io.s.host.procs ?? []
  const a = args.join(' ')
  if (/\baux\b|-aux|\bax\b|-e\b|-A\b/.test(a) && !/-ef|-fe/.test(a)) return { out: join(psTable(procs, 'aux')) }
  if (/-ef|-fe/.test(a)) return { out: join(psTable(procs, 'ef')) }
  const mine = procs.filter((p) => p.user === io.s.host.user && p.tty)
  return { out: join(['    PID TTY          TIME CMD', ...mine.map((p) => `${String(p.pid).padStart(7)} ${(p.tty ?? '?').padEnd(8)} 00:00:00 ${p.cmd.split(' ')[0].split('/').pop()}`), `${String(Math.max(0, ...procs.map((p) => p.pid)) + 1).padStart(7)} pts/0    00:00:00 ps`]) }
}

function sockets(args: string[], io: IO, style: 'ss' | 'netstat'): Out {
  const { flags } = opts(args)
  let list = io.s.host.sockets ?? []
  const wantT = flags.has('t')
  const wantU = flags.has('u')
  if (wantT || wantU) list = list.filter((x) => (x.proto === 'tcp' ? wantT : wantU))
  if (flags.has('l')) list = list.filter((x) => x.state === 'LISTEN' || x.state === 'UNCONN')
  else if (!flags.has('a')) list = list.filter((x) => x.state !== 'LISTEN' && x.state !== 'UNCONN')
  const p = flags.has('p')
  if (style === 'ss') {
    const head = `Netid State      Recv-Q Send-Q Local Address:Port          Peer Address:Port      ${p ? 'Process' : ''}`.trimEnd()
    return { out: join([head, ...list.map((x) =>
      `${x.proto.padEnd(5)} ${x.state.padEnd(10)} 0      0      ${x.local.padEnd(27)} ${x.peer.padEnd(22)} ${p && x.prog ? `users:(("${x.prog}",pid=${x.pid},fd=${3 + ((x.pid ?? 0) % 9)}))` : ''}`.trimEnd())]) }
  }
  const st = (x: string) => (x === 'ESTAB' ? 'ESTABLISHED' : x === 'UNCONN' ? '' : x.replace('-', '_'))
  return { out: join([
    `Active Internet connections (${flags.has('l') ? 'only servers' : flags.has('a') ? 'servers and established' : 'w/o servers'})`,
    `Proto Recv-Q Send-Q Local Address           Foreign Address         State       ${p ? 'PID/Program name' : ''}`.trimEnd(),
    ...list.map((x) => `${x.proto.padEnd(5)} ${'0'.padStart(6)} ${'0'.padStart(6)} ${x.local.padEnd(23)} ${x.peer.replace('*:*', '0.0.0.0:*').padEnd(23)} ${st(x.state).padEnd(11)} ${p && x.prog ? `${x.pid}/${x.prog}` : ''}`.trimEnd()),
  ]) }
}

const last: Command = (args, io) => {
  const { values, rest } = opts(args, 'n')
  let list = [...(io.s.host.logins ?? [])].sort((a, b) => b.start.localeCompare(a.start))
  if (rest[0]) list = list.filter((l) => l.user === rest[0])
  if (values.n) list = list.slice(0, Number(values.n))
  const dur = (a: string, b: string) => {
    const m = Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000)
    return `(${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')})`
  }
  const out = list.map((l) => `${l.user.padEnd(8)} ${l.tty.padEnd(12)} ${l.from.padEnd(16)} ${fmtDate(l.start, 'last')}   ${l.end ? `- ${l.end.slice(11, 16)}  ${dur(l.start, l.end)}` : 'still logged in'}`)
  const first = list.length ? list[list.length - 1].start : io.s.host.now
  return { out: join([...out, '', `wtmp begins ${fmtDate(first.slice(0, 10) + 'T00:00:00Z', 'long').replace(' UTC', '')}`]) }
}

const USAGE: Record<string, string> = {
  ls: 'ls [-l] [-a] [-h] [path...]        list a directory',
  cd: 'cd [dir]                           change directory (cd .. goes up, cd ~ goes home)',
  pwd: 'pwd                                print the current directory',
  cat: 'cat [-n] file...                   print files',
  less: 'less file                          print a file (same as cat here)',
  head: 'head [-n N] file                   first N lines (default 10)',
  tail: 'tail [-n N|+N] file                last N lines, or from line N',
  grep: 'grep [-i -v -c -n -o -E -F -r -w] PATTERN [file...]   lines that match',
  wc: 'wc [-l -w -c] [file...]            count lines, words, bytes',
  sort: 'sort [-n -r -u] [-k N] [-t SEP]    sort lines',
  uniq: 'uniq [-c -d -u]                    collapse repeated adjacent lines (-c counts)',
  cut: 'cut -d SEP -f LIST | -c LIST       pick fields or characters',
  awk: "awk [-F SEP] 'pattern { print $1, $7 }' [file]   print fields",
  find: "find [dir] [-name 'pat'] [-type f|d]   search for files",
  ps: 'ps [aux | -ef]                     running processes',
  ss: 'ss [-t -u -l -a -n -p]             network sockets (try ss -tunap)',
  netstat: 'netstat [-t -u -l -a -n -p]        network connections (try netstat -tunap)',
  last: 'last [-n N] [user]                 recent logins',
  who: 'who                                users logged in now',
  crontab: 'crontab -l                         your scheduled jobs',
  sha256sum: 'sha256sum file...                  SHA-256 hash of files',
  history: 'history                            commands typed in this terminal',
  echo: 'echo text                          print text',
  whoami: 'whoami / id / hostname / uname -a / date   about this session',
  ssh: 'ssh user@host                      connect to a server',
  clear: 'clear                              clear the screen (or Ctrl+L)',
  exit: 'exit                               close the session',
}

function helpText(s: Session) {
  return join([
    `${s.host.hostname} training shell. Commands available:`,
    '',
    ...Object.values(USAGE).map((u) => '  ' + u),
    '',
    'Pipes (|), && and ; work, as do > and >> into ~ or /tmp.',
    'Tab completes names, Up/Down walk your history. See the Wiki page "Terminal cheat sheet".',
  ])
}

const READ_ONLY = new Set(['rm', 'mv', 'cp', 'chmod', 'chown', 'kill', 'pkill', 'killall', 'systemctl', 'service', 'reboot', 'shutdown', 'apt', 'apt-get', 'dnf', 'yum', 'pacman', 'iptables', 'useradd', 'userdel', 'passwd', 'mkdir', 'touch', 'ln', 'mount'])
const EDITORS = new Set(['vi', 'vim', 'nano', 'emacs', 'code', 'nvim'])

const COMMANDS: Record<string, Command> = {
  help: (_, io) => ({ out: helpText(io.s) }),
  pwd: (_, io) => ({ out: io.s.cwd + '\n' }),
  cd: (args, io) => {
    const target = args[0] ?? '~'
    const p = normPath(target === '-' ? io.s.cwd : target, io.s)
    if (isFile(io.s, p)) throw new ShellError(`cd: ${target}: Not a directory`)
    if (!isDir(io.s, p)) throw new ShellError(`cd: ${target}: No such file or directory`)
    if (!canRead(io.s, p)) throw new ShellError(`cd: ${target}: Permission denied`)
    io.s.cwd = p
    return { out: '' }
  },
  ls,
  dir: ls,
  cat,
  less: cat,
  more: cat,
  head: headTail('head'),
  tail: headTail('tail'),
  grep: (a, io) => grepCore(a, io, false),
  egrep: (a, io) => grepCore(a, io, true),
  wc,
  sort,
  uniq,
  cut,
  awk,
  find,
  ps,
  ss: (a, io) => sockets(a, io, 'ss'),
  netstat: (a, io) => sockets(a, io, 'netstat'),
  last,
  who: (_, io) => ({ out: join((io.s.host.logins ?? []).filter((l) => !l.end).map((l) => `${l.user.padEnd(8)} ${l.tty.padEnd(12)} ${l.start.slice(0, 10)} ${l.start.slice(11, 16)} (${l.from})`)) }),
  w: (_, io) => COMMANDS.who([], io),
  crontab: (args, io) => {
    if (args.includes('-u')) throw new ShellError('crontab: must be privileged to use -u')
    if (!args.includes('-l')) throw new ShellError('crontab: only -l (list) is allowed for the analyst account')
    const tab = io.s.host.crontab?.[io.s.host.user]
    if (!tab) return { out: '', err: `no crontab for ${io.s.host.user}\n`, code: 1 }
    return { out: tab.endsWith('\n') ? tab : tab + '\n' }
  },
  sha256sum: (args, io) => {
    const fs = inputs('sha256sum', args, io)
    return { out: join(fs.map((f) => `${sha256(f.text)}  ${f.name}`)) }
  },
  history: (_, io) => ({ out: join(io.s.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`)) }),
  echo: (args) => {
    const n = args[0] === '-n'
    const text = (n ? args.slice(1) : args).join(' ')
    return { out: n ? text : text + '\n' }
  },
  whoami: (_, io) => ({ out: io.s.host.user + '\n' }),
  id: (_, io) => {
    const u = io.s.host.user
    const groups = [`1001(${u})`, ...(io.s.host.groups ?? []).map((g) => `${g === 'adm' ? 4 : g === 'staff' ? 20 : 1002}(${g})`)]
    return { out: `uid=1001(${u}) gid=1001(${u}) groups=${groups.join(',')}\n` }
  },
  hostname: (_, io) => ({ out: io.s.host.hostname + '\n' }),
  uname: (args, io) => ({ out: (args.includes('-a') ? io.s.host.uname ?? `Linux ${io.s.host.hostname} 6.1.0 x86_64 GNU/Linux` : (io.s.host.uname ?? 'Linux').split(' ')[0]) + '\n' }),
  date: (_, io) => ({ out: fmtDate(hostNow(io.s), 'long') + '\n' }),
  clear: () => ({ out: '', clear: true }),
  man: (args) => {
    const u = USAGE[args[0] ?? '']
    if (!u) throw new ShellError(args[0] ? `No manual entry for ${args[0]}` : 'What manual page do you want?')
    return { out: `usage: ${u}\n` }
  },
  sudo: (_, io) => ({ out: '', err: `[sudo] password for ${io.s.host.user}: \n${io.s.host.user} is not in the sudoers file.\n`, code: 1 }),
  exit: () => ({ out: '', exit: true }),
  logout: () => ({ out: '', exit: true }),
  ssh: (args, io) => {
    const target = args.filter((a) => !a.startsWith('-'))[0]
    if (!target) throw new ShellError('usage: ssh [-p port] [user@]hostname')
    const [user, hostName] = target.includes('@') ? target.split('@') : [io.s.host.user, target]
    const srv = io.env.servers.find((x) => x.hostname === hostName || x.fqdn === hostName || x.ip === hostName)
    if (!srv) {
      const why = io.s.host.flavor === 'zsh' ? 'nodename nor servname provided, or not known' : io.s.host.flavor === 'pwsh' ? 'No such host is known.' : 'Name or service not known'
      throw new ShellError(`ssh: Could not resolve hostname ${hostName}: ${why}`)
    }
    if (user !== srv.user) throw new ShellError(`${user}@${srv.fqdn ?? srv.hostname}: Permission denied (publickey).`)
    return { out: '', connect: srv }
  },
}

/** commands a local Windows PowerShell understands in this game */
const PWSH = new Set(['ssh', 'clear', 'cls', 'help', 'whoami', 'hostname', 'exit', 'echo', 'history', 'pwd', 'ls', 'dir', 'cd', 'date'])

export const COMMAND_NAMES = Object.keys(COMMANDS).filter((c) => !['dir', 'more', 'egrep', 'w'].includes(c)).sort()

function runPipeline(p: Cmd[], s: Session, env: ShellEnv): Out & { errs: string[] } {
  let stdin: string | null = null
  const errs: string[] = []
  let res: Out = { out: '' }
  for (let i = 0; i < p.length; i++) {
    const [name, ...args] = p[i].argv
    const tty = i === p.length - 1 && !p[i].out
    let cmd = COMMANDS[name]
    if (s.host.flavor === 'pwsh') {
      if (name === 'cls') cmd = COMMANDS.clear
      if (!PWSH.has(name)) {
        res = { out: '', code: 1, err: `${name}: The term '${name}' is not recognized as a name of a cmdlet, function, script file, or executable program.\nCheck the spelling of the name, or if a path was included, verify that the path is correct and try again.\n` }
        errs.push(res.err!)
        stdin = ''
        continue
      }
    }
    if (!cmd) {
      const msg = EDITORS.has(name) ? `${name}: editors are disabled for the read-only analyst account` :
        READ_ONLY.has(name) ? `${name}: Operation not permitted (read-only analyst account)` :
        s.host.flavor === 'zsh' ? `zsh: command not found: ${name}` : `bash: ${name}: command not found`
      res = { out: '', err: msg + '\n', code: 127 }
    } else if (args.includes('--help')) {
      res = USAGE[name] ? { out: `usage: ${USAGE[name]}\n` } : cmd(args, { stdin, tty, s, env })
    } else {
      try {
        res = cmd(args, { stdin, tty, s, env })
      } catch (e) {
        if (!(e instanceof ShellError)) throw e
        const m = e.message
        res = { out: '', err: (m.startsWith(name + ':') || m.startsWith('usage') || m.startsWith('Usage') || m.includes('@') || name === 'ssh' ? m : `${name}: ${m}`) + '\n', code: 1 }
      }
    }
    if (res.err && !p[i].errNull) errs.push(res.err)
    const redirect = p[i].out
    if (redirect) {
      const path = normPath(redirect.path, s)
      if (redirect.path === '/dev/null') { res = { ...res, out: '' } } else if (!canWrite(s, path) || isDir(s, path)) {
        errs.push(`bash: ${redirect.path}: ${isDir(s, path) ? 'Is a directory' : 'Permission denied'}\n`)
        res = { ...res, out: '', code: 1 }
      } else {
        s.writes[path] = (redirect.append ? files(s)[path] ?? '' : '') + res.out
        res = { ...res, out: '' }
      }
    }
    stdin = res.out
    if (res.exit || res.connect || res.clear) break
  }
  return { ...res, errs }
}

/** runs one command line and returns what to print */
export function exec(line: string, s: Session, env: ShellEnv): ExecResult {
  const trimmed = line.trim()
  if (!trimmed) return { lines: [] }
  let chains: Chain[]
  try {
    chains = parse(trimmed, s)
  } catch (e) {
    return { lines: [`bash: ${(e as Error).message}`] }
  }
  const out: string[] = []
  let lastCode = 0
  for (const c of chains) {
    if (c.op === '&&' && lastCode !== 0) continue
    const r = runPipeline(c.pipeline, s, env)
    for (const e of r.errs) out.push(...lines(e))
    out.push(...lines(r.out))
    lastCode = r.code ?? 0
    if (r.clear) return { lines: [], clear: true }
    if (r.exit) return { lines: out, exit: true }
    if (r.connect) return { lines: out, connect: r.connect }
  }
  return { lines: out }
}

// ---- Tab completion ------------------------------------------------------

export function complete(line: string, s: Session): { line: string; options: string[] } {
  const m = /(^|[\s|;&>]+)([^\s|;&>]*)$/.exec(line)
  const word = m ? m[2] : ''
  const before = line.slice(0, line.length - word.length)
  const isCmd = /(^|[|;&]\s*)$/.test(before.trimEnd() === '' ? '' : before.replace(/\s+$/, '')) || before.trim() === ''
  let candidates: { name: string; dir: boolean }[]
  let prefixPath = ''
  if (isCmd && !word.includes('/')) {
    const names = s.host.flavor === 'pwsh' ? [...PWSH].sort() : COMMAND_NAMES
    candidates = names.map((n) => ({ name: n, dir: false }))
  } else {
    const slash = word.lastIndexOf('/')
    prefixPath = slash === -1 ? '' : word.slice(0, slash + 1)
    const dir = normPath(prefixPath || '.', s)
    candidates = isDir(s, dir) ? children(s, dir) : []
  }
  const base = word.slice(prefixPath.length)
  const hits = candidates.filter((c) => c.name.startsWith(base) && (base.startsWith('.') || !c.name.startsWith('.')))
  if (!hits.length) return { line, options: [] }
  if (hits.length === 1) {
    const h = hits[0]
    return { line: before + prefixPath + h.name + (h.dir ? '/' : ' '), options: [] }
  }
  let common = hits[0].name
  for (const h of hits) while (!h.name.startsWith(common)) common = common.slice(0, -1)
  if (common.length > base.length) return { line: before + prefixPath + common, options: [] }
  return { line, options: hits.map((h) => h.name + (h.dir ? '/' : '')) }
}

/** what the ssh banner prints when a session opens */
export function loginBanner(host: ShellHost): string[] {
  const out: string[] = []
  if (host.uname) out.push(host.uname, '')
  if (host.motd) out.push(...host.motd.split('\n'), '')
  if (host.lastLogin) out.push(host.lastLogin)
  return out
}
