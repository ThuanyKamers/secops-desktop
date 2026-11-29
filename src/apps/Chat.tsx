import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '../core/cloud'
import {
  CHAT_ROOMS, LIMITS, deleteChat, editChat, fetchChat, loadCommunity, sendChat, subscribeChat,
  type ChatMessage, type ChatRoom,
} from '../core/community'
import { AuthorName, Avatar, Composer, PostActions, PostGate, PostText, RelTime } from './CommunityParts'
import { useErrorText } from './useErrorText'

const GROUP_MS = 5 * 60 * 1000

function upsert(list: ChatMessage[], m: ChatMessage) {
  const i = list.findIndex((x) => x.id === m.id)
  if (i === -1) return [...list, m].sort((a, b) => a.id - b.id)
  const next = list.slice()
  next[i] = { ...m, author: m.author ?? list[i].author }
  return next
}

function Message({ m, grouped }: { m: ChatMessage; grouped: boolean }) {
  const { t } = useTranslation()
  const [editing, setEditing] = useState(false)
  const { err, run } = useErrorText()
  return (
    <li className={`chat-msg ${grouped ? 'grouped' : ''}`}>
      <div className="chat-gutter">{!grouped && <Avatar author={m.author} size={34} />}</div>
      <div className="chat-main">
        {!grouped && (
          <div className="chat-head">
            <AuthorName userId={m.user_id} author={m.author} />
            <RelTime iso={m.created_at} />
          </div>
        )}
        {editing ? (
          <Composer
            max={LIMITS.chat}
            initial={m.body}
            placeholder={t('community.editPlaceholder')}
            submitLabel={t('community.save')}
            autoFocus
            onCancel={() => setEditing(false)}
            onSend={async (body) => {
              const ok = await run(() => editChat(m.id, body))
              if (ok) setEditing(false)
              return ok
            }}
          />
        ) : (
          <>
            <PostText text={m.body} />
            {m.edited_at && <span className="muted small chat-edited">{t('community.edited')}</span>}
          </>
        )}
        {err && <p className="error small" role="alert">{err}</p>}
      </div>
      {!editing && (
        <PostActions userId={m.user_id} onEdit={() => setEditing(true)} onDelete={() => run(() => deleteChat(m.id))} />
      )}
    </li>
  )
}

function RoomPane({ room }: { room: ChatRoom }) {
  const { t } = useTranslation()
  const [messages, setMessages] = useState<ChatMessage[] | null>(null)
  const [failed, setFailed] = useState(false)
  const { err, run } = useErrorText()
  const list = useRef<HTMLDivElement>(null)
  const stick = useRef(true)

  useEffect(() => {
    let alive = true
    fetchChat(room).then((m) => alive && setMessages(m)).catch(() => alive && setFailed(true))
    const stop = subscribeChat(room, (c) => {
      setMessages((cur) => {
        if (!cur) return cur
        return c.type === 'delete' ? cur.filter((x) => x.id !== c.id) : upsert(cur, c.message)
      })
    })
    return () => { alive = false; stop() }
  }, [room])

  // keep the view at the newest message unless the player scrolled up to read
  useLayoutEffect(() => {
    const el = list.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [messages])

  return (
      <section className="chat-pane">
        <header className="chat-top">
          <strong><span className="chat-hash" aria-hidden>#</span>{t(`chat.room.${room}`)}</strong>
          <span className="muted small">{t(`chat.topic.${room}`)}</span>
        </header>
        <div
          className="chat-list"
          ref={list}
          onScroll={(e) => {
            const el = e.currentTarget
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60
          }}
        >
          {failed ? (
            <p className="muted cm-empty">{t('community.loadError')}</p>
          ) : !messages ? (
            <p className="muted cm-empty">{t('community.loading')}</p>
          ) : messages.length === 0 ? (
            <p className="muted cm-empty">{t('chat.empty')}</p>
          ) : (
            <ol className="chat-msgs" aria-live="polite">
              {messages.map((m, i) => {
                const prev = messages[i - 1]
                const grouped = !!prev && prev.user_id === m.user_id && new Date(m.created_at).getTime() - new Date(prev.created_at).getTime() < GROUP_MS
                return <Message key={m.id} m={m} grouped={grouped} />
              })}
            </ol>
          )}
        </div>
        <PostGate>
          <Composer
            max={LIMITS.chat}
            placeholder={t('chat.placeholder', { room: t(`chat.room.${room}`) })}
            submitLabel={t('chat.send')}
            onSend={async (body) => {
              let sent: ChatMessage | null = null
              const ok = await run(async () => { sent = await sendChat(room, body) })
              if (sent) { stick.current = true; setMessages((cur) => (cur ? upsert(cur, sent!) : cur)) }
              return ok
            }}
          />
          {err && <p className="error small chat-err" role="alert">{err}</p>}
        </PostGate>
      </section>
  )
}

export function Chat() {
  const { t } = useTranslation()
  const status = useAccount((s) => s.status)
  const [room, setRoom] = useState<ChatRoom>('general')
  useEffect(() => { void loadCommunity().catch(() => {}) }, [status])
  return (
    <div className="app chat-app">
      <nav className="chat-rooms" aria-label={t('chat.rooms')}>
        <p className="chat-rooms-title small">{t('chat.rooms')}</p>
        {CHAT_ROOMS.map((r) => (
          <button key={r} className={r === room ? 'on' : ''} aria-current={r === room} onClick={() => setRoom(r)}>
            <span className="chat-hash" aria-hidden>#</span>{t(`chat.room.${r}`)}
          </button>
        ))}
      </nav>
      <RoomPane key={room} room={room} />
    </div>
  )
}
