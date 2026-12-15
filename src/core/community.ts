import type { RealtimeChannel } from '@supabase/supabase-js'
import { create } from 'zustand'
import { client, useAccount } from './cloud'
import { stripHidden } from './text'

// Player Chat and Forum, stored in Supabase (see supabase/migrations/0006_community.sql).
// Every rule that matters (who may post, edit or delete, length and rate limits, bans,
// locked threads) is enforced by the database; the checks here only give quicker feedback.

export const CHAT_ROOMS = ['general', 'help', 'offtopic'] as const
export type ChatRoom = (typeof CHAT_ROOMS)[number]
export const FORUM_CATEGORIES = ['general', 'help', 'missions', 'feedback'] as const
export type ForumCategory = (typeof FORUM_CATEGORIES)[number]

export const LIMITS = { chat: 500, title: 120, titleMin: 4, post: 5000 } as const

export interface Author {
  username: string
  display_name: string | null
  avatar_url: string | null
}

interface Post {
  id: number
  user_id: string
  body: string
  created_at: string
  edited_at: string | null
  author: Author | null
}

export interface ChatMessage extends Post { room: ChatRoom }
export interface ForumReply extends Post { thread_id: number }
export interface ForumThread extends Post {
  category: ForumCategory
  title: string
  last_reply_at: string
  reply_count: number
  pinned: boolean
  locked: boolean
}

/** Server errors the UI explains to the player; anything else is shown as a generic failure. */
export const KNOWN_ERRORS = ['rate_limited', 'banned', 'thread_locked', 'invalid_text', 'not_moderator'] as const
export type CommunityError = (typeof KNOWN_ERRORS)[number] | 'failed'

export function errorCode(e: unknown): CommunityError {
  const msg = typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e)
  return (KNOWN_ERRORS as readonly string[]).includes(msg) ? (msg as CommunityError) : 'failed'
}

/** Trims and checks a post the way the database will. */
export function cleanBody(text: string, max: number): string | null {
  const body = stripHidden(text).replace(/\r\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim()
  return body.length >= 1 && body.length <= max ? body : null
}

const AUTHOR = 'author:profiles(username, display_name, avatar_url)'

// ---------------------------------------------------------------------------
// Moderators, bans and a small cache of player names for live chat events
// ---------------------------------------------------------------------------
interface CommunityState {
  mods: Set<string>
  bans: Set<string>
  authors: Record<string, Author>
}
export const useCommunity = create<CommunityState>(() => ({ mods: new Set(), bans: new Set(), authors: {} }))

export function useIsModerator() {
  const userId = useAccount((s) => s.userId)
  const mods = useCommunity((s) => s.mods)
  return !!userId && mods.has(userId)
}

export function useIsBanned() {
  const userId = useAccount((s) => s.userId)
  const bans = useCommunity((s) => s.bans)
  return !!userId && bans.has(userId)
}

/** Loads the moderator list and, for moderators or a banned player, the bans they may see. */
export async function loadCommunity() {
  const sb = await client()
  const { data } = await sb.from('moderators').select('user_id')
  const mods = new Set((data ?? []).map((r) => r.user_id as string))
  let bans = new Set<string>()
  if (useAccount.getState().userId) {
    const b = await sb.from('banned_users').select('user_id')
    bans = new Set((b.data ?? []).map((r) => r.user_id as string))
  }
  useCommunity.setState({ mods, bans })
}

function remember(rows: Post[]) {
  const add: Record<string, Author> = {}
  for (const r of rows) if (r.author) add[r.user_id] = r.author
  useCommunity.setState((s) => ({ authors: { ...s.authors, ...add } }))
}

async function authorOf(userId: string): Promise<Author | null> {
  const known = useCommunity.getState().authors[userId]
  if (known) return known
  const sb = await client()
  const { data } = await sb.from('profiles').select('username, display_name, avatar_url').eq('id', userId).maybeSingle()
  if (data) useCommunity.setState((s) => ({ authors: { ...s.authors, [userId]: data } }))
  return data
}

export async function setBan(userId: string, banned: boolean) {
  const sb = await client()
  const { error } = await sb.rpc('set_ban', { target: userId, banned })
  if (error) throw error
  useCommunity.setState((s) => {
    const bans = new Set(s.bans)
    if (banned) bans.add(userId)
    else bans.delete(userId)
    return { bans }
  })
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------
export async function fetchChat(room: ChatRoom, limit = 100): Promise<ChatMessage[]> {
  const sb = await client()
  const { data, error } = await sb.from('chat_messages').select(`id, room, user_id, body, created_at, edited_at, ${AUTHOR}`)
    .eq('room', room).order('created_at', { ascending: false }).limit(limit)
  if (error) throw error
  const rows = (data as unknown as ChatMessage[]).reverse()
  remember(rows)
  return rows
}

export type ChatChange =
  | { type: 'upsert'; message: ChatMessage }
  | { type: 'delete'; id: number }

/** Live inserts, edits and deletes for one room. Returns the unsubscribe function. */
export function subscribeChat(room: ChatRoom, onChange: (c: ChatChange) => void): () => void {
  let channel: RealtimeChannel | null = null
  let closed = false
  void client().then((sb) => {
    if (closed) return
    const upsert = async (row: Omit<ChatMessage, 'author'>) => {
      const author = await authorOf(row.user_id)
      if (!closed) onChange({ type: 'upsert', message: { ...row, author } })
    }
    channel = sb
      .channel(`chat:${room}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room=eq.${room}` }, (p) => void upsert(p.new as ChatMessage))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_messages', filter: `room=eq.${room}` }, (p) => void upsert(p.new as ChatMessage))
      // delete events cannot be filtered by room; ids are unique so this is harmless
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat_messages' }, (p) => {
        const id = (p.old as { id?: number }).id
        if (id !== undefined && !closed) onChange({ type: 'delete', id })
      })
      .subscribe()
  })
  return () => {
    closed = true
    if (channel) void client().then((sb) => sb.removeChannel(channel!))
  }
}

export async function sendChat(room: ChatRoom, body: string): Promise<ChatMessage> {
  const sb = await client()
  const { data, error } = await sb.from('chat_messages').insert({ room, body }).select(`id, room, user_id, body, created_at, edited_at, ${AUTHOR}`).single()
  if (error) throw error
  return data as unknown as ChatMessage
}

export async function editChat(id: number, body: string) {
  const sb = await client()
  const { error } = await sb.from('chat_messages').update({ body }).eq('id', id)
  if (error) throw error
}

export async function deleteChat(id: number) {
  const sb = await client()
  const { error } = await sb.from('chat_messages').delete().eq('id', id)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Forum
// ---------------------------------------------------------------------------
const THREAD_COLS = `id, category, user_id, title, body, created_at, edited_at, last_reply_at, reply_count, pinned, locked, ${AUTHOR}`

export async function fetchThreads(category: ForumCategory | null): Promise<ForumThread[]> {
  const sb = await client()
  let q = sb.from('forum_threads').select(THREAD_COLS)
  if (category) q = q.eq('category', category)
  const { data, error } = await q.order('pinned', { ascending: false }).order('last_reply_at', { ascending: false }).limit(60)
  if (error) throw error
  return data as unknown as ForumThread[]
}

export async function fetchThread(id: number): Promise<{ thread: ForumThread; replies: ForumReply[] } | null> {
  const sb = await client()
  const [t, r] = await Promise.all([
    sb.from('forum_threads').select(THREAD_COLS).eq('id', id).maybeSingle(),
    sb.from('forum_replies').select(`id, thread_id, user_id, body, created_at, edited_at, ${AUTHOR}`).eq('thread_id', id).order('created_at').limit(500),
  ])
  if (t.error) throw t.error
  if (r.error) throw r.error
  if (!t.data) return null
  return { thread: t.data as unknown as ForumThread, replies: r.data as unknown as ForumReply[] }
}

export async function createThread(category: ForumCategory, title: string, body: string): Promise<number> {
  const sb = await client()
  const { data, error } = await sb.from('forum_threads').insert({ category, title, body }).select('id').single()
  if (error) throw error
  return data.id as number
}

export async function editThread(id: number, patch: { title?: string; body?: string; category?: ForumCategory }) {
  const sb = await client()
  const { error } = await sb.from('forum_threads').update(patch).eq('id', id)
  if (error) throw error
}

export async function deleteThread(id: number) {
  const sb = await client()
  const { error } = await sb.from('forum_threads').delete().eq('id', id)
  if (error) throw error
}

export async function moderateThread(id: number, change: { pinned?: boolean; locked?: boolean }) {
  const sb = await client()
  const { error } = await sb.rpc('moderate_thread', { thread: id, set_pinned: change.pinned ?? null, set_locked: change.locked ?? null })
  if (error) throw error
}

export async function sendReply(threadId: number, body: string) {
  const sb = await client()
  const { error } = await sb.from('forum_replies').insert({ thread_id: threadId, body })
  if (error) throw error
}

export async function editReply(id: number, body: string) {
  const sb = await client()
  const { error } = await sb.from('forum_replies').update({ body }).eq('id', id)
  if (error) throw error
}

export async function deleteReply(id: number) {
  const sb = await client()
  const { error } = await sb.from('forum_replies').delete().eq('id', id)
  if (error) throw error
}
