-- SecOps Desktop: security hardening after an audit (2026-12).
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 0001-0007 to be applied first.
--
-- What changes:
--   1. Attempts and badges: the browser may only send the columns the app really sends
--      (no back-dated created_at / earned_at), and a player can add at most 300
--      attempts per hour, so nobody can flood the table through the API.
--   2. Profiles: banned players can no longer change their name or photo, and only the
--      staff (moderators / owner) may use names that impersonate the staff.
--   3. Forum: a locked thread and its replies can no longer be edited.

-- ---------------------------------------------------------------------------
-- 1. Attempts and badges
-- ---------------------------------------------------------------------------
revoke insert on public.attempts, public.user_badges from anon, authenticated;
grant insert (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at)
  on public.attempts to authenticated;
grant insert (badge_id) on public.user_badges to authenticated;

create or replace function public.check_attempt()
returns trigger
language plpgsql
set search_path = ''
as $$
declare m_max integer;
begin
  select max_score into m_max from public.missions where id = new.mission_id;
  if new.max_score <> m_max or new.score > m_max then
    raise exception 'invalid score for mission %', new.mission_id;
  end if;
  new.pct := round(new.score * 100.0 / m_max);
  if new.played_at > now() + interval '5 minutes' then
    raise exception 'played_at is in the future';
  end if;
  -- the app re-sends the whole local history on every sync (duplicates are skipped),
  -- so the limit is generous; it only stops scripted floods.
  if (select count(*) from public.attempts
      where user_id = new.user_id and created_at > now() - interval '1 hour') >= 300 then
    raise exception 'rate_limited';
  end if;
  return new;
end;
$$;
revoke execute on function public.check_attempt() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Profiles
-- ---------------------------------------------------------------------------
-- Staff = moderators (0006) or the project owner (0007).
create function public.is_staff(uid uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.moderators where user_id = uid)
      or exists (select 1 from public.owners where user_id = uid);
$$;
revoke execute on function public.is_staff(uuid) from public, anon, authenticated;

-- Names reserved for the staff, compared without spaces, dots, dashes or underscores
-- and with common look-alike digits folded (0->o, 1->i, 3->e, 4->a, 5->s).
create function public.is_reserved_name(name text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    translate(lower(regexp_replace(name, '[\s._\-]', '', 'g')), '01345', 'oieas')
      ~ '(thuany|kamers|admin|moderat|staff|official|orbitae)',
    false);
$$;
revoke execute on function public.is_reserved_name(text) from public, anon, authenticated;

create function public.check_profile()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if public.is_staff(old.id) then return new; end if;
  if exists (select 1 from public.banned_users where user_id = old.id) then
    raise exception 'banned';
  end if;
  if (new.username is distinct from old.username and public.is_reserved_name(new.username))
     or (new.display_name is distinct from old.display_name and public.is_reserved_name(new.display_name)) then
    raise exception 'reserved_name';
  end if;
  return new;
end;
$$;
revoke execute on function public.check_profile() from public, anon, authenticated;

create trigger profiles_check before update on public.profiles
  for each row execute function public.check_profile();

-- New accounts: a GitHub login or name that looks like the staff falls back to a neutral one.
-- (The owner's account already exists, so this never touches it. If it is ever deleted and
-- created again, re-run the owner seed from 0007 to make it staff again.)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  base text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'user_name', 'analyst'), '[^a-zA-Z0-9_]', '', 'g'));
  shown text := left(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'user_name'), 24);
  candidate text;
begin
  if char_length(base) < 3 or public.is_reserved_name(base) then base := 'analyst'; end if;
  if public.is_reserved_name(shown) then shown := null; end if;
  base := left(base, 15);
  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    candidate := base || '_' || substr(md5(random()::text), 1, 4);
  end loop;
  insert into public.profiles (id, username, display_name)
  values (new.id, candidate, shown);
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Forum: no edits inside a locked thread (moderators are exempt)
-- ---------------------------------------------------------------------------
create or replace function public.mark_edited()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.banned_users where user_id = old.user_id) then
    raise exception 'banned';
  end if;
  -- (separate ifs: plpgsql would read old.locked even on chat messages, which have none)
  if tg_table_name = 'forum_threads' then
    if old.locked and not public.is_moderator() then raise exception 'thread_locked'; end if;
  elsif tg_table_name = 'forum_replies' then
    if exists (select 1 from public.forum_threads where id = old.thread_id and locked) and not public.is_moderator() then
      raise exception 'thread_locked';
    end if;
  end if;
  new.edited_at := now();
  return new;
end;
$$;
revoke execute on function public.mark_edited() from public, anon, authenticated;
