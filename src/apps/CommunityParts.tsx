import { useEffect, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'
import { useAccount } from '../core/cloud'
import { cleanBody, setBan, useCommunity, useIsBanned, useIsModerator, type Author } from '../core/community'

// Building blocks shared by the Chat and Forum apps.
// Post text is always rendered as a React text node (never as HTML), so markup typed by a
// player shows up literally instead of running.

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (parts.length ? parts.slice(0, 2).map((p) => p[0]) : ['?']).join('').toUpperCase()
}

function displayName(a: Author | null) {
  return a ? a.display_name || a.username : '?'
}

export function Avatar({ author, size = 32 }: { author: Author | null; size?: number }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) }
  return author?.avatar_url
    ? <img className="cm-avatar" src={author.avatar_url} alt="" loading="lazy" style={style} />
    : <span className="cm-avatar" aria-hidden style={style}>{initials(displayName(author))}</span>
}

export function AuthorName({ userId, author }: { userId: string; author: Author | null }) {
  const { t } = useTranslation()
  const isMod = useCommunity((s) => s.mods.has(userId))
  return (
    <span className="cm-author">
      <strong>{displayName(author)}</strong>
      {author && <span className="muted small">@{author.username}</span>}
      {isMod && <span className="cm-mod" title={t('community.modHint')}>{t('community.mod')}</span>}
    </span>
  )
}

function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

export function RelTime({ iso, edited }: { iso: string; edited?: string | null }) {
  const { t, i18n } = useTranslation()
  const now = useNow()
  const d = new Date(iso)
  const sec = Math.round((d.getTime() - now) / 1000)
  const rtf = new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto', style: 'short' })
  let label: string
  if (Math.abs(sec) < 45) label = rtf.format(0, 'second')
  else if (Math.abs(sec) < 3600) label = rtf.format(Math.round(sec / 60), 'minute')
  else if (Math.abs(sec) < 86400) label = rtf.format(Math.round(sec / 3600), 'hour')
  else if (Math.abs(sec) < 7 * 86400) label = rtf.format(Math.round(sec / 86400), 'day')
  else label = d.toLocaleDateString(i18n.language, { day: '2-digit', month: 'short', year: 'numeric' })
  return (
    <time className="muted small" dateTime={iso} title={d.toLocaleString(i18n.language)}>
      {label}{edited ? ` · ${t('community.edited')}` : ''}
    </time>
  )
}

export function PostText({ text }: { text: string }) {
  return <div className="cm-text">{text}</div>
}

/** Text box with a character counter. Enter sends in single-line mode (Shift+Enter for a new line). */
export function Composer({
  max, placeholder, onSend, rows = 1, submitLabel, autoFocus, initial = '', onCancel,
}: {
  max: number
  placeholder: string
  onSend: (body: string) => Promise<boolean>
  rows?: number
  submitLabel: string
  autoFocus?: boolean
  initial?: string
  onCancel?: () => void
}) {
  const { t } = useTranslation()
  const [text, setText] = useState(initial)
  const [busy, setBusy] = useState(false)
  const body = cleanBody(text, max)
  const send = async () => {
    if (!body || busy) return
    setBusy(true)
    const ok = await onSend(body)
    setBusy(false)
    if (ok && !onCancel) setText('')
  }
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape' && onCancel) onCancel()
    if (e.key === 'Enter' && !e.shiftKey && rows === 1) { e.preventDefault(); void send() }
  }
  const left = max - text.length
  return (
    <form className="cm-composer" onSubmit={(e) => { e.preventDefault(); void send() }}>
      <textarea
        value={text}
        rows={rows}
        maxLength={max}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={key}
        autoFocus={autoFocus}
      />
      <div className="cm-composer-bar">
        <span className={`small ${left < 40 ? 'error' : 'muted'}`} aria-live="polite">{left < 100 ? t('community.charsLeft', { count: left }) : ''}</span>
        {onCancel && <button type="button" className="btn small ghost" onClick={onCancel}>{t('community.cancel')}</button>}
        <button type="submit" className="btn small primary" disabled={!body || busy}>{submitLabel}</button>
      </div>
    </form>
  )
}

/** Shown instead of the composer to guests and banned players. */
export function PostGate({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const status = useAccount((s) => s.status)
  const banned = useIsBanned()
  const openApp = useGame((s) => s.openApp)
  if (status === 'loading') return null
  if (status !== 'signedIn')
    return (
      <div className="cm-gate">
        <span className="muted small">{t('community.signInToPost')}</span>
        <button className="btn small primary" onClick={() => openApp('profile')}>{t('community.signIn')}</button>
      </div>
    )
  if (banned) return <div className="cm-gate"><span className="error small">{t('community.errors.banned')}</span></div>
  return <>{children}</>
}

/** Edit / delete for the author; delete / ban for moderators. Deleting asks for a second click. */
export function PostActions({ userId, onEdit, onDelete, extra }: {
  userId: string
  onEdit?: () => void
  onDelete: () => Promise<boolean>
  extra?: React.ReactNode
}) {
  const { t } = useTranslation()
  const me = useAccount((s) => s.userId)
  const isMod = useIsModerator()
  const banned = useCommunity((s) => s.bans.has(userId))
  const targetIsMod = useCommunity((s) => s.mods.has(userId))
  const [confirm, setConfirm] = useState<'delete' | 'ban' | null>(null)
  const mine = me === userId
  if (!mine && !isMod) return null
  return (
    <span className="cm-actions" onMouseLeave={() => setConfirm(null)}>
      {extra}
      {mine && onEdit && <button className="cm-act" onClick={onEdit}>{t('community.edit')}</button>}
      {confirm === 'delete'
        ? <button className="cm-act danger" onClick={() => void onDelete().then(() => setConfirm(null))}>{t('community.confirmDelete')}</button>
        : <button className="cm-act" onClick={() => setConfirm('delete')}>{t('community.delete')}</button>}
      {isMod && !mine && !targetIsMod && (
        confirm === 'ban'
          ? <button className="cm-act danger" onClick={() => void setBan(userId, !banned).catch(() => {}).then(() => setConfirm(null))}>{banned ? t('community.confirmUnban') : t('community.confirmBan')}</button>
          : <button className="cm-act" onClick={() => setConfirm('ban')}>{banned ? t('community.unban') : t('community.ban')}</button>
      )}
    </span>
  )
}
