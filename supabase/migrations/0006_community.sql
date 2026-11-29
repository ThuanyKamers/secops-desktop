-- SecOps Desktop: player Chat and Forum.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
--
-- Rules enforced here, not in the browser:
--   * anyone can read; only signed-in players can post
--   * players edit and delete only their own posts
--   * length limits, per-player rate limits, locked threads and bans
--   * moderators (the game owner) can delete any post, pin/lock threads and ban players
-- Posts are stored and shown as plain text: the app never renders them as HTML.

-- ---------------------------------------------------------------------------
-- Moderators and bans
-- ---------------------------------------------------------------------------
create table public.moderators (
  user_id  uuid primary key references public.profiles (id) on delete cascade
);
alter table public.moderators enable row level security;
-- public so the app can show a "mod" tag next to their names
create policy "moderators are public" on public.moderators for select using (true);

-- The game owner: the account linked to GitHub user id 129984556 (ThuanyKamers).
-- auth.identities is used instead of profile data because players cannot edit it.
-- If that account does not exist yet, sign in once and run this block again.
do $$ begin
  if to_regclass('auth.identities') is not null then
    insert into public.moderators (user_id)
    select i.user_id from auth.identities i
    where i.provider = 'github' and i.provider_id = '129984556'
      and exists (select 1 from public.profiles p where p.id = i.user_id)
    on conflict do nothing;
  end if;
end $$;

create function public.is_moderator()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.moderators where user_id = (select auth.uid()));
$$;

create table public.banned_users (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  banned_by  uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.banned_users enable row level security;
create policy "players see their own ban, moderators see all" on public.banned_users
  for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_moderator()));

create function public.set_ban(target uuid, banned boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.is_moderator() then raise exception 'not_moderator'; end if;
  if exists (select 1 from public.moderators where user_id = target) then raise exception 'cannot_ban_moderator'; end if;
  if banned then
    insert into public.banned_users (user_id, banned_by) values (target, auth.uid()) on conflict do nothing;
  else
    delete from public.banned_users where user_id = target;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Chat: a few fixed rooms, live updates through Supabase Realtime
-- ---------------------------------------------------------------------------
create table public.chat_messages (
  id          bigint generated always as identity primary key,
  room        text not null check (room in ('general', 'help', 'offtopic')),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) <= 500 and char_length(btrim(body)) >= 1),
  created_at  timestamptz not null default now(),
  edited_at   timestamptz
);
create index chat_messages_room_time on public.chat_messages (room, created_at desc);
create index chat_messages_user_time on public.chat_messages (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Forum: threads in categories, with replies
-- ---------------------------------------------------------------------------
create table public.forum_threads (
  id             bigint generated always as identity primary key,
  category       text not null check (category in ('general', 'help', 'missions', 'feedback')),
  user_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title          text not null check (char_length(title) <= 120 and char_length(btrim(title)) >= 4),
  body           text not null check (char_length(body) <= 5000 and char_length(btrim(body)) >= 1),
  created_at     timestamptz not null default now(),
  edited_at      timestamptz,
  last_reply_at  timestamptz not null default now(),
  reply_count    integer not null default 0,
  pinned         boolean not null default false,
  locked         boolean not null default false
);
create index forum_threads_list on public.forum_threads (pinned desc, last_reply_at desc);
create index forum_threads_user_time on public.forum_threads (user_id, created_at desc);

create table public.forum_replies (
  id          bigint generated always as identity primary key,
  thread_id   bigint not null references public.forum_threads (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) <= 5000 and char_length(btrim(body)) >= 1),
  created_at  timestamptz not null default now(),
  edited_at   timestamptz
);
create index forum_replies_thread on public.forum_replies (thread_id, created_at);
create index forum_replies_user_time on public.forum_replies (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Guards: bans, rate limits and locked threads (moderators are exempt)
-- ---------------------------------------------------------------------------
create function public.community_guard()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  short_n integer; long_n integer;
begin
  if public.is_moderator() then return new; end if;
  if exists (select 1 from public.banned_users where user_id = uid) then
    raise exception 'banned';
  end if;
  if tg_table_name = 'chat_messages' then
    select count(*) filter (where created_at > now() - interval '15 seconds'), count(*)
      into short_n, long_n
      from public.chat_messages where user_id = uid and created_at > now() - interval '1 hour';
    if short_n >= 5 or long_n >= 120 then raise exception 'rate_limited'; end if;
  elsif tg_table_name = 'forum_threads' then
    select count(*) filter (where created_at > now() - interval '2 minutes'), count(*)
      into short_n, long_n
      from public.forum_threads where user_id = uid and created_at > now() - interval '1 day';
    if short_n >= 1 or long_n >= 10 then raise exception 'rate_limited'; end if;
  else
    if exists (select 1 from public.forum_threads where id = new.thread_id and locked) then
      raise exception 'thread_locked';
    end if;
    select count(*) filter (where created_at > now() - interval '1 minute'), count(*)
      into short_n, long_n
      from public.forum_replies where user_id = uid and created_at > now() - interval '1 hour';
    if short_n >= 3 or long_n >= 40 then raise exception 'rate_limited'; end if;
  end if;
  return new;
end;
$$;

create trigger chat_guard before insert on public.chat_messages
  for each row execute function public.community_guard();
create trigger threads_guard before insert on public.forum_threads
  for each row execute function public.community_guard();
create trigger replies_guard before insert on public.forum_replies
  for each row execute function public.community_guard();

-- Edits keep the author and dates; edited_at is set by the server.
create function public.mark_edited()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.banned_users where user_id = old.user_id) then
    raise exception 'banned';
  end if;
  new.edited_at := now();
  return new;
end;
$$;

create trigger chat_edited before update on public.chat_messages
  for each row execute function public.mark_edited();
create trigger replies_edited before update on public.forum_replies
  for each row execute function public.mark_edited();
-- threads: only when the text changes (reply counters and pin/lock also update the row)
create trigger threads_edited before update of title, body, category on public.forum_threads
  for each row when (old.title is distinct from new.title or old.body is distinct from new.body or old.category is distinct from new.category)
  execute function public.mark_edited();

-- Reply counter and "last activity" on the thread.
create function public.forum_reply_stats()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.forum_threads set reply_count = reply_count + 1, last_reply_at = new.created_at where id = new.thread_id;
  else
    update public.forum_threads set reply_count = greatest(reply_count - 1, 0) where id = old.thread_id;
  end if;
  return null;
end;
$$;

create trigger replies_stats after insert or delete on public.forum_replies
  for each row execute function public.forum_reply_stats();

-- Pin or lock a thread (moderators only).
create function public.moderate_thread(thread bigint, set_pinned boolean, set_locked boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.is_moderator() then raise exception 'not_moderator'; end if;
  update public.forum_threads
     set pinned = coalesce(set_pinned, pinned), locked = coalesce(set_locked, locked)
   where id = thread;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.chat_messages enable row level security;
alter table public.forum_threads enable row level security;
alter table public.forum_replies enable row level security;

create policy "chat is public" on public.chat_messages for select using (true);
create policy "players post as themselves" on public.chat_messages
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "players edit their own messages" on public.chat_messages
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "players or moderators delete messages" on public.chat_messages
  for delete to authenticated using ((select auth.uid()) = user_id or (select public.is_moderator()));

create policy "threads are public" on public.forum_threads for select using (true);
create policy "players open threads as themselves" on public.forum_threads
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "players edit their own threads" on public.forum_threads
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "players or moderators delete threads" on public.forum_threads
  for delete to authenticated using ((select auth.uid()) = user_id or (select public.is_moderator()));

create policy "replies are public" on public.forum_replies for select using (true);
create policy "players reply as themselves" on public.forum_replies
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "players edit their own replies" on public.forum_replies
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "players or moderators delete replies" on public.forum_replies
  for delete to authenticated using ((select auth.uid()) = user_id or (select public.is_moderator()));

-- ---------------------------------------------------------------------------
-- Privileges: only the columns a player may write (no ids, authors, dates or counters)
-- ---------------------------------------------------------------------------
grant select on public.moderators, public.chat_messages, public.forum_threads, public.forum_replies to anon, authenticated;
grant select on public.banned_users to authenticated;

grant insert (room, body) on public.chat_messages to authenticated;
grant update (body) on public.chat_messages to authenticated;
grant delete on public.chat_messages to authenticated;

grant insert (category, title, body) on public.forum_threads to authenticated;
grant update (category, title, body) on public.forum_threads to authenticated;
grant delete on public.forum_threads to authenticated;

grant insert (thread_id, body) on public.forum_replies to authenticated;
grant update (body) on public.forum_replies to authenticated;
grant delete on public.forum_replies to authenticated;

revoke execute on function public.community_guard(), public.mark_edited(), public.forum_reply_stats() from public, anon, authenticated;
revoke execute on function public.is_moderator(), public.set_ban(uuid, boolean), public.moderate_thread(bigint, boolean, boolean) from public, anon;
grant execute on function public.is_moderator(), public.set_ban(uuid, boolean), public.moderate_thread(bigint, boolean, boolean) to authenticated;

-- Live chat: send inserts, edits and deletes to subscribed browsers (RLS still applies).
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;
