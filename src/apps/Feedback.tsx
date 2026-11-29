import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'
import {
  RATING_COMMENT_MAX,
  deleteMyRating,
  fetchAllRatings,
  fetchMyRating,
  isProjectOwner,
  saveRating,
  signInWithGitHub,
  useAccount,
  type MyRating,
  type ReceivedRating,
} from '../core/cloud'

const REPO_URL = 'https://github.com/ThuanyKamers/secops-desktop'

function GitHubMark({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="fb-stars-static" style={{ fontSize: size }} aria-label={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= Math.round(value) ? 'on' : ''} aria-hidden>★</span>)}
    </span>
  )
}

/** Five big stars; arrow keys move, hover previews. Acts as a radio group. */
function StarPicker({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const { t } = useTranslation()
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <div className="fb-picker">
      <div
        className="fb-stars"
        role="radiogroup"
        aria-label={t('feedback.starsLabel')}
        onMouseLeave={() => setHover(0)}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(5, (value || 0) + 1)) }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(1, (value || 2) - 1)) }
        }}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} · ${t(`feedback.levels.${n}`)}`}
            tabIndex={value === n || (!value && n === 1) ? 0 : -1}
            className={n <= shown ? 'on' : ''}
            disabled={disabled}
            onMouseEnter={() => !disabled && setHover(n)}
            onFocus={() => !disabled && setHover(0)}
            onClick={() => onChange(n)}
          >
            ★
          </button>
        ))}
      </div>
      <span className="fb-level" aria-live="polite">{shown ? t(`feedback.levels.${shown}`) : t('feedback.pick')}</span>
    </div>
  )
}

function StarRepoCard() {
  const { t } = useTranslation()
  return (
    <section className="fb-repo">
      <span className="fb-repo-mark"><GitHubMark size={28} /></span>
      <div className="fb-repo-text">
        <strong>{t('feedback.repoTitle')}</strong>
        <span className="muted small">{t('feedback.repoText')}</span>
      </div>
      <a className="btn fb-repo-btn" href={REPO_URL} target="_blank" rel="noopener noreferrer">
        <span aria-hidden>★</span> {t('feedback.repoButton')}
      </a>
    </section>
  )
}

function RateForm() {
  const { t, i18n } = useTranslation()
  const status = useAccount((s) => s.status)
  const userId = useAccount((s) => s.userId)
  const [mine, setMine] = useState<MyRating | null | undefined>(undefined)
  const [stars, setStars] = useState(0)
  const [comment, setComment] = useState('')
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (status !== 'signedIn') return
    let alive = true
    fetchMyRating()
      .then((r) => { if (!alive) return; setMine(r); setStars(r?.stars ?? 0); setComment(r?.comment ?? '') })
      .catch(() => alive && setMine(null))
    return () => { alive = false }
  }, [status, userId])

  if (status === 'loading') return <p className="muted small">{t('account.loading')}</p>

  if (status === 'signedOut')
    return (
      <section className="fb-card fb-locked">
        <StarPicker value={0} onChange={() => {}} disabled />
        <p className="small">{t('feedback.signInText')}</p>
        <div className="row wrap center">
          <button className="btn primary" onClick={() => void signInWithGitHub()}><GitHubMark size={15} /> {t('account.github')}</button>
          <button className="btn ghost" onClick={() => useGame.getState().openApp('profile')}>{t('feedback.otherSignIn')}</button>
        </div>
      </section>
    )

  if (mine === undefined) return <p className="muted small">{t('account.loading')}</p>

  const submit = async () => {
    if (!stars) return
    setBusy(true); setError(null)
    try {
      const saved = await saveRating(stars, comment)
      setMine(saved); setComment(saved.comment ?? ''); setEditing(false)
    } catch (e) {
      setError(e instanceof Error && e.message === 'rating_too_soon' ? t('feedback.tooSoon') : t('feedback.saveError'))
    }
    setBusy(false)
  }

  if (mine && !editing)
    return (
      <section className="fb-card fb-thanks">
        <span className="fb-thanks-icon" aria-hidden>✓</span>
        <div>
          <strong>{t('feedback.thanks')}</strong>
          <p className="row wrap fb-mine">
            <Stars value={mine.stars} size={18} />
            <span className="muted small">{new Date(mine.updated_at).toLocaleDateString(i18n.language, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </p>
          {mine.comment && <blockquote className="fb-quote">{mine.comment}</blockquote>}
          <div className="row wrap">
            <button className="btn small" onClick={() => { setEditing(true); setConfirmDelete(false) }}>{t('feedback.edit')}</button>
            {confirmDelete ? (
              <button className="btn small danger" onClick={() => void deleteMyRating().then(() => { setMine(null); setStars(0); setComment('') }).catch(() => setError(t('feedback.saveError')))}>{t('feedback.confirmDelete')}</button>
            ) : (
              <button className="btn small ghost" onClick={() => setConfirmDelete(true)}>{t('feedback.delete')}</button>
            )}
          </div>
          {error && <p className="error small" role="alert">{error}</p>}
        </div>
      </section>
    )

  return (
    <form className="fb-card" onSubmit={(e) => { e.preventDefault(); void submit() }}>
      <StarPicker value={stars} onChange={setStars} />
      <label className="fb-comment">
        <span className="small">{t('feedback.commentLabel')} <span className="muted">· {t('feedback.optional')}</span></span>
        <textarea
          value={comment}
          maxLength={RATING_COMMENT_MAX}
          rows={4}
          placeholder={t('feedback.commentPlaceholder')}
          onChange={(e) => setComment(e.target.value)}
        />
        <span className={`fb-count small ${comment.length > RATING_COMMENT_MAX - 50 ? 'warn' : 'muted'}`}>{comment.length}/{RATING_COMMENT_MAX}</span>
      </label>
      <div className="row wrap between">
        <span className="muted small fb-private"><span aria-hidden>🔒</span> {t('feedback.private')}</span>
        <div className="row">
          {mine && <button type="button" className="btn ghost" onClick={() => { setEditing(false); setStars(mine.stars); setComment(mine.comment ?? '') }}>{t('account.cancel')}</button>}
          <button className="btn primary" type="submit" disabled={!stars || busy}>{busy ? t('feedback.sending') : mine ? t('feedback.update') : t('feedback.send')}</button>
        </div>
      </div>
      {error && <p className="error small" role="alert">{error}</p>}
    </form>
  )
}

/** Owner-only: every rating received, with the average and the spread. */
function Received({ rows }: { rows: ReceivedRating[] }) {
  const { t, i18n } = useTranslation()
  const [filter, setFilter] = useState(0)
  const stats = useMemo(() => {
    const dist = [0, 0, 0, 0, 0]
    for (const r of rows) dist[r.stars - 1]++
    const avg = rows.length ? rows.reduce((s, r) => s + r.stars, 0) / rows.length : 0
    return { dist, avg, comments: rows.filter((r) => r.comment).length }
  }, [rows])
  const shown = filter ? rows.filter((r) => r.stars === filter) : rows
  const max = Math.max(1, ...stats.dist)

  if (rows.length === 0) return <p className="muted pf-empty">{t('feedback.noneYet')}</p>

  return (
    <div className="fb-received">
      <section className="fb-summary">
        <div className="fb-avg">
          <strong>{stats.avg.toFixed(1)}</strong>
          <Stars value={stats.avg} size={16} />
          <span className="muted small">{t('feedback.count', { count: rows.length })} · {t('feedback.comments', { count: stats.comments })}</span>
        </div>
        <div className="fb-dist">
          {[5, 4, 3, 2, 1].map((n) => (
            <button key={n} className={`fb-bar ${filter === n ? 'on' : ''}`} onClick={() => setFilter(filter === n ? 0 : n)} aria-pressed={filter === n} title={t('feedback.filter', { n })}>
              <span className="fb-bar-n">{n}★</span>
              <span className="fb-bar-track"><span style={{ width: `${(stats.dist[n - 1] / max) * 100}%` }} /></span>
              <span className="fb-bar-c mono">{stats.dist[n - 1]}</span>
            </button>
          ))}
        </div>
      </section>
      <ul className="fb-list">
        {shown.map((r) => {
          const name = r.profiles?.display_name || r.profiles?.username || '—'
          return (
            <li key={r.user_id}>
              <div className="fb-who">
                {r.profiles?.avatar_url ? <img className="rk-avatar" src={r.profiles.avatar_url} alt="" loading="lazy" /> : <span className="rk-avatar" aria-hidden>{name[0]?.toUpperCase()}</span>}
                <span><strong>{name}</strong> {r.profiles && <span className="muted small">@{r.profiles.username}</span>}</span>
                <Stars value={r.stars} />
              </div>
              {r.comment ? <p className="fb-text">{r.comment}</p> : <p className="muted small fb-text">{t('feedback.noComment')}</p>}
              <p className="muted small fb-meta">
                {new Date(r.updated_at).toLocaleString(i18n.language, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                <span className="fb-chip">{r.lang.toUpperCase()}</span>
                {r.os && <span className="fb-chip">{t(`boot.os.${r.os}`)}</span>}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Feedback() {
  const { t } = useTranslation()
  const userId = useAccount((s) => s.userId)
  // the owner check is tied to the account it was made for, so signing out hides the tab at once
  const [ownerOf, setOwnerOf] = useState<string | null>(null)
  const owner = !!userId && ownerOf === userId
  const [tab, setTab] = useState<'rate' | 'received'>('rate')
  const [rows, setRows] = useState<ReceivedRating[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    if (userId) void isProjectOwner().then((o) => alive && setOwnerOf(o ? userId : null))
    return () => { alive = false }
  }, [userId])

  useEffect(() => {
    if (!owner || tab !== 'received') return
    let alive = true
    fetchAllRatings()
      .then((r) => { if (alive) { setRows(r); setFailed(false) } })
      .catch(() => alive && setFailed(true))
    return () => { alive = false }
  }, [owner, tab])

  return (
    <div className="app feedback-app">
      <header className="fb-head">
        <span className="fb-badge" aria-hidden>★</span>
        <div>
          <h2>{t('feedback.title')}</h2>
          <p className="muted small">{t('feedback.subtitle')}</p>
        </div>
      </header>

      {owner && (
        <div className="pf-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'rate'} className={tab === 'rate' ? 'on' : ''} onClick={() => setTab('rate')}>{t('feedback.tabRate')}</button>
          <button role="tab" aria-selected={tab === 'received'} className={tab === 'received' ? 'on' : ''} onClick={() => setTab('received')}>
            {t('feedback.tabReceived')}{rows ? ` (${rows.length})` : ''}
          </button>
        </div>
      )}

      {tab === 'received' && owner ? (
        failed ? <p className="error small pf-empty">{t('feedback.loadError')}</p> : rows ? <Received rows={rows} /> : <p className="muted pf-empty">{t('account.loading')}</p>
      ) : (
        <>
          <RateForm />
          <StarRepoCard />
        </>
      )}
    </div>
  )
}
