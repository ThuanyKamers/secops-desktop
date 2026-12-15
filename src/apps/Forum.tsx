import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '../core/cloud'
import {
  FORUM_CATEGORIES, LIMITS, createThread, deleteReply, deleteThread, editReply, editThread, fetchThread, fetchThreads,
  loadCommunity, moderateThread, sendReply, useIsModerator,
  type ForumCategory, type ForumReply, type ForumThread,
} from '../core/community'
import { AuthorName, Avatar, Composer, PostActions, PostGate, PostText, RelTime } from './CommunityParts'
import { useErrorText } from './useErrorText'
import { stripHidden } from '../core/text'

type View = { kind: 'list' } | { kind: 'new' } | { kind: 'thread'; id: number }

function ThreadList({ category, onOpen }: { category: ForumCategory | null; onOpen: (id: number) => void }) {
  const { t } = useTranslation()
  const [rows, setRows] = useState<ForumThread[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let alive = true
    fetchThreads(category).then((r) => alive && setRows(r)).catch(() => alive && setFailed(true))
    return () => { alive = false }
  }, [category])
  if (failed) return <p className="muted cm-empty">{t('community.loadError')}</p>
  if (!rows) return <p className="muted cm-empty">{t('community.loading')}</p>
  if (rows.length === 0) return <p className="muted cm-empty">{t('forum.empty')}</p>
  return (
    <ul className="fr-list">
      {rows.map((r) => (
        <li key={r.id}>
          <button className="fr-row" onClick={() => onOpen(r.id)}>
            <Avatar author={r.author} size={30} />
            <span className="fr-row-main">
              <span className="fr-row-title">
                {r.pinned && <span className="fr-flag" title={t('forum.pinned')}>{t('forum.pinned')}</span>}
                {r.locked && <span className="fr-flag locked" title={t('forum.locked')}>{t('forum.locked')}</span>}
                {r.title}
              </span>
              <span className="muted small">
                {r.author ? `@${r.author.username}` : ''} · {t(`forum.cat.${r.category}`)}
              </span>
            </span>
            <span className="fr-row-meta small">
              <span>{t('forum.replies', { count: r.reply_count })}</span>
              <RelTime iso={r.reply_count ? r.last_reply_at : r.created_at} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function NewThread({ initialCategory, onDone, onCancel }: { initialCategory: ForumCategory | null; onDone: (id: number) => void; onCancel: () => void }) {
  const { t } = useTranslation()
  const [category, setCategory] = useState<ForumCategory>(initialCategory ?? 'help')
  const [title, setTitle] = useState('')
  const { err, run } = useErrorText()
  const cleanTitle = stripHidden(title).trim()
  const titleOk = cleanTitle.length >= LIMITS.titleMin && cleanTitle.length <= LIMITS.title
  return (
    <div className="fr-new">
      <button className="btn small ghost fr-back" onClick={onCancel}>← {t('forum.back')}</button>
      <h3>{t('forum.newTitle')}</h3>
      <PostGate>
        <div className="fr-new-fields">
          <label className="small">
            {t('forum.category')}
            <select value={category} onChange={(e) => setCategory(e.target.value as ForumCategory)}>
              {FORUM_CATEGORIES.map((c) => <option key={c} value={c}>{t(`forum.cat.${c}`)}</option>)}
            </select>
          </label>
          <label className="small grow">
            {t('forum.titleLabel')}
            <input value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} placeholder={t('forum.titlePlaceholder')} autoFocus />
          </label>
        </div>
        <p className="muted small">{t('forum.guidelines')}</p>
        <Composer
          max={LIMITS.post}
          rows={7}
          placeholder={t('forum.bodyPlaceholder')}
          submitLabel={t('forum.publish')}
          onSend={async (body) => {
            if (!titleOk) return false
            let id = 0
            const ok = await run(async () => { id = await createThread(category, cleanTitle, body) })
            if (ok) onDone(id)
            return ok
          }}
        />
        {!titleOk && title && <p className="muted small">{t('forum.titleRule', { min: LIMITS.titleMin, max: LIMITS.title })}</p>}
        {err && <p className="error small" role="alert">{err}</p>}
      </PostGate>
    </div>
  )
}

function Reply({ r, onChanged }: { r: ForumReply; onChanged: () => void }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)
  const { err, run } = useErrorText()
  return (
    <li className="fr-post">
      <Avatar author={r.author} size={32} />
      <div className="fr-post-main">
        <div className="fr-post-head">
          <AuthorName userId={r.user_id} author={r.author} />
          <RelTime iso={r.created_at} edited={r.edited_at} />
          {!editing && <PostActions userId={r.user_id} onEdit={() => setEditing(true)} onDelete={async () => { const ok = await run(() => deleteReply(r.id)); if (ok) onChanged(); return ok }} />}
        </div>
        {editing ? (
          <Composer
            max={LIMITS.post}
            rows={4}
            initial={r.body}
            autoFocus
            placeholder={t('community.editPlaceholder')}
            submitLabel={t('community.save')}
            onCancel={() => setEditing(false)}
            onSend={async (body) => { const ok = await run(() => editReply(r.id, body)); if (ok) { setEditing(false); onChanged() } return ok }}
          />
        ) : <PostText text={r.body} />}
        {err && <p className="error small" role="alert">{err}</p>}
      </div>
    </li>
  )
}

function ThreadView({ id, onBack }: { id: number; onBack: () => void }) {
  const { t } = useTranslation()
  const isMod = useIsModerator()
  const [data, setData] = useState<{ thread: ForumThread; replies: ForumReply[] } | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const { err, run } = useErrorText()
  const reload = useCallback(() => {
    fetchThread(id).then(setData).catch(() => setFailed(true))
  }, [id])
  useEffect(() => { reload() }, [reload])

  if (failed) return <p className="muted cm-empty">{t('community.loadError')}</p>
  if (data === undefined) return <p className="muted cm-empty">{t('community.loading')}</p>
  if (data === null) return <div className="cm-empty"><p className="muted">{t('forum.gone')}</p><button className="btn small" onClick={onBack}>{t('forum.back')}</button></div>
  const { thread, replies } = data
  const modButtons = isMod && (
    <>
      <button className="cm-act" onClick={() => void run(() => moderateThread(thread.id, { pinned: !thread.pinned })).then(reload)}>{thread.pinned ? t('forum.unpin') : t('forum.pin')}</button>
      <button className="cm-act" onClick={() => void run(() => moderateThread(thread.id, { locked: !thread.locked })).then(reload)}>{thread.locked ? t('forum.unlock') : t('forum.lock')}</button>
    </>
  )
  return (
    <div className="fr-thread">
      <button className="btn small ghost fr-back" onClick={onBack}>← {t('forum.back')}</button>
      <article className="fr-op">
        {editing ? (
          <input className="fr-title-edit" value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} aria-label={t('forum.titleLabel')} />
        ) : (
          <h3>
            {thread.pinned && <span className="fr-flag">{t('forum.pinned')}</span>}
            {thread.locked && <span className="fr-flag locked">{t('forum.locked')}</span>}
            {thread.title}
          </h3>
        )}
        <p className="muted small">{t(`forum.cat.${thread.category}`)}</p>
        <div className="fr-post">
          <Avatar author={thread.author} size={36} />
          <div className="fr-post-main">
            <div className="fr-post-head">
              <AuthorName userId={thread.user_id} author={thread.author} />
              <RelTime iso={thread.created_at} edited={thread.edited_at} />
              {!editing && (
                <PostActions
                  userId={thread.user_id}
                  extra={modButtons}
                  onEdit={() => { setTitle(thread.title); setEditing(true) }}
                  onDelete={async () => { const ok = await run(() => deleteThread(thread.id)); if (ok) onBack(); return ok }}
                />
              )}
            </div>
            {editing ? (
              <Composer
                max={LIMITS.post}
                rows={6}
                initial={thread.body}
                autoFocus
                placeholder={t('community.editPlaceholder')}
                submitLabel={t('community.save')}
                onCancel={() => setEditing(false)}
                onSend={async (body) => {
                  const clean = stripHidden(title).trim()
                  if (clean.length < LIMITS.titleMin) return false
                  const ok = await run(() => editThread(thread.id, { title: clean, body }))
                  if (ok) { setEditing(false); reload() }
                  return ok
                }}
              />
            ) : <PostText text={thread.body} />}
          </div>
        </div>
      </article>
      {err && <p className="error small" role="alert">{err}</p>}
      <h4 className="fr-replies-title small">{t('forum.replies', { count: replies.length })}</h4>
      <ol className="fr-replies">
        {replies.map((r) => <Reply key={r.id} r={r} onChanged={reload} />)}
      </ol>
      {thread.locked && !isMod ? (
        <p className="cm-gate muted small">{t('community.errors.thread_locked')}</p>
      ) : (
        <PostGate>
          <Composer
            max={LIMITS.post}
            rows={3}
            placeholder={t('forum.replyPlaceholder')}
            submitLabel={t('forum.reply')}
            onSend={async (body) => { const ok = await run(() => sendReply(thread.id, body)); if (ok) reload(); return ok }}
          />
        </PostGate>
      )}
    </div>
  )
}

export function Forum() {
  const { t } = useTranslation()
  const status = useAccount((s) => s.status)
  const [category, setCategory] = useState<ForumCategory | null>(null)
  const [view, setView] = useState<View>({ kind: 'list' })
  useEffect(() => { void loadCommunity().catch(() => {}) }, [status])
  return (
    <div className="app forum-app">
      <nav className="fr-side" aria-label={t('forum.categories')}>
        <button className="btn small primary fr-new-btn" onClick={() => setView({ kind: 'new' })}>{t('forum.newThread')}</button>
        <p className="chat-rooms-title small">{t('forum.categories')}</p>
        {[null, ...FORUM_CATEGORIES].map((c) => (
          <button key={c ?? 'all'} className={c === category && view.kind === 'list' ? 'on' : ''} onClick={() => { setCategory(c); setView({ kind: 'list' }) }}>
            {c ? t(`forum.cat.${c}`) : t('forum.all')}
          </button>
        ))}
      </nav>
      <section className="fr-pane">
        {view.kind === 'list' && (
          <>
            <header className="chat-top">
              <strong>{category ? t(`forum.cat.${category}`) : t('forum.all')}</strong>
              <span className="muted small">{category ? t(`forum.catDesc.${category}`) : t('forum.allDesc')}</span>
            </header>
            <ThreadList key={category ?? 'all'} category={category} onOpen={(id) => setView({ kind: 'thread', id })} />
          </>
        )}
        {view.kind === 'new' && <NewThread initialCategory={category} onCancel={() => setView({ kind: 'list' })} onDone={(id) => setView({ kind: 'thread', id })} />}
        {view.kind === 'thread' && <ThreadView key={view.id} id={view.id} onBack={() => setView({ kind: 'list' })} />}
      </section>
    </div>
  )
}
