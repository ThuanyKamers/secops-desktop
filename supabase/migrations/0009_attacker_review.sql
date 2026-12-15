-- SecOps Desktop: second security review, testing the site the way an attacker would (2026-12).
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 0001-0008 to be applied first. Existing rows are left as they are.
--
-- What changes:
--   1. Invisible and direction-flipping characters: names, chat, forum posts and titles
--      can no longer hide text (zero-width spaces) or reverse it (right-to-left override,
--      so "ynauht" shows as "thuany"), and must contain something visible.
--   2. Staff names: the reserved-name check also catches accents, full-width letters and
--      Cyrillic/Greek look-alikes ("Thuаny" with a Cyrillic "а").
--   3. Badges: a badge is only stored when the attempts on the server back it up, so
--      nobody can add every badge (and its XP) with one API call.
--   4. Rate limits hold under parallel requests: before, 20 requests sent at the same
--      instant all passed a "1 thread every 2 minutes" limit.
--   5. Edits are rate limited too (each chat edit is pushed live to every player).
--   6. Photos: each player can store exactly one file, avatars/<id>/avatar.webp, and the
--      profile can only point at that file.

-- ---------------------------------------------------------------------------
-- 1. Text helpers
-- ---------------------------------------------------------------------------
-- Control characters (except tab and newlines), soft hyphen, zero-width characters
-- (except the zero-width joiner, which emoji like 👩‍💻 need), direction marks and
-- overrides, word joiners and the byte-order mark.
create function public.has_hidden_chars(t text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(t ~ '[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F­؜᠎​‌‎‏‪-‮⁠-⁤⁦-⁩﻿]', false);
$$;

-- Number of characters left once spaces, joiners and "blank" letters (Hangul fillers,
-- braille blank) are removed: a post must show at least something.
create function public.visible_length(t text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select coalesce(char_length(regexp_replace(t, '[\s   -‍    　ᅟᅠㅤﾠ⠀]', '', 'g')), 0);
$$;
revoke execute on function public.has_hidden_chars(text), public.visible_length(text) from public, anon, authenticated;

-- Checked only when the text is written or changed, so old rows never block anything
-- (for example the reply counter that updates a thread).
create function public.check_visible_text()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if tg_table_name = 'profiles' then
    if new.display_name is not null
       and (public.has_hidden_chars(new.display_name) or public.visible_length(new.display_name) < 1) then
      raise exception 'invalid_text';
    end if;
  elsif tg_table_name = 'forum_threads' then
    if public.has_hidden_chars(new.title) or public.visible_length(new.title) < 4
       or public.has_hidden_chars(new.body) or public.visible_length(new.body) < 1 then
      raise exception 'invalid_text';
    end if;
  elsif public.has_hidden_chars(new.body) or public.visible_length(new.body) < 1 then
    raise exception 'invalid_text';
  end if;
  return new;
end;
$$;
revoke execute on function public.check_visible_text() from public, anon, authenticated;

create trigger profiles_text before update of display_name on public.profiles
  for each row when (old.display_name is distinct from new.display_name)
  execute function public.check_visible_text();
create trigger chat_text_new before insert on public.chat_messages
  for each row execute function public.check_visible_text();
create trigger chat_text_edit before update of body on public.chat_messages
  for each row when (old.body is distinct from new.body) execute function public.check_visible_text();
create trigger threads_text_new before insert on public.forum_threads
  for each row execute function public.check_visible_text();
create trigger threads_text_edit before update of title, body on public.forum_threads
  for each row when (old.title is distinct from new.title or old.body is distinct from new.body)
  execute function public.check_visible_text();
create trigger replies_text_new before insert on public.forum_replies
  for each row execute function public.check_visible_text();
create trigger replies_text_edit before update of body on public.forum_replies
  for each row when (old.body is distinct from new.body) execute function public.check_visible_text();

-- ---------------------------------------------------------------------------
-- 2. Reserved staff names: fold look-alikes before comparing
-- ---------------------------------------------------------------------------
create or replace function public.is_reserved_name(name text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    replace(
      regexp_replace(
        translate(
          lower(translate(
            -- NFKD splits "ü" into "u" + accent and turns full-width "Ｔ" into "T"
            regexp_replace(normalize(name, NFKD), '[̀-ͯ]', '', 'g'),
            -- Cyrillic and Greek letters that look like Latin ones
            'АаВвЕеЁёҺһІіЇїЈјКкМмНнОоРрСсТтУуҮүХхЅѕԁԛԝΑαΒΕεΗηΙιΚκΜΝνΟοΡρΤτΥυΧΖıł',
            'aabbeeeehhiiiijjkkmmhhooppccttyyyyxxssdqwaabeehniikkmnvooppttyuxzil')),
          '01345', 'oieas'),
        '[^a-z]', '', 'g'),
      'rn', 'm')
    ~ '(thuany|kamers|admin|moderat|staff|official|orbitae)',
    false);
$$;
revoke execute on function public.is_reserved_name(text) from public, anon, authenticated;

-- New accounts: drop a sign-up name with hidden characters instead of failing the sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  base text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'user_name', 'analyst'), '[^a-zA-Z0-9_]', '', 'g'));
  shown text := left(nullif(btrim(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'user_name')), ''), 24);
  candidate text;
begin
  if char_length(base) < 3 or public.is_reserved_name(base) then base := 'analyst'; end if;
  if public.is_reserved_name(shown) or public.has_hidden_chars(shown) or public.visible_length(shown) < 1 then
    shown := null;
  end if;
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
-- 3. Badges must be backed by attempts (same rules as src/core/progress.ts)
-- ---------------------------------------------------------------------------
-- A badge that is not earned is skipped quietly (not an error), so the app's sync,
-- which sends every badge it computed locally, keeps working.
-- Badges that depend on things the server does not store (runbook first, contained)
-- need at least one passed attempt; unknown future badges get the same rule.
create function public.check_badge()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  uid uuid := new.user_id;
  ok boolean;
begin
  ok := case new.badge_id
    when 'perfect' then exists (select 1 from public.attempts where user_id = uid and pct = 100)
    when 'flawless' then exists (
      select 1 from (
        select distinct on (mission_id) pct from public.attempts
        where user_id = uid order by mission_id, played_at, id
      ) first_try where pct = 100)
    when 'speed' then exists (select 1 from public.attempts where user_id = uid and pct >= 80 and duration_sec between 1 and 600)
    when 'polyglot' then (select count(distinct lang) from public.attempts where user_id = uid and pct >= 60) >= 2
    when 'cross_platform' then (select count(distinct os) from public.attempts where user_id = uid and pct >= 60) >= 3
    -- streaks count local calendar days; on the server, the days played must span them
    when 'streak_3' then (select max(played_at) - min(played_at) from public.attempts where user_id = uid) > interval '1 day'
    when 'streak_7' then (select max(played_at) - min(played_at) from public.attempts where user_id = uid) > interval '5 days'
    when 'soc_track' then not exists (
      select 1 from public.missions m
      where m.track = 'soc'
        and coalesce((select max(a.pct) from public.attempts a where a.user_id = uid and a.mission_id = m.id), 0) < 80)
    else exists (select 1 from public.attempts where user_id = uid and pct >= 60)
  end;
  if coalesce(ok, false) then return new; end if;
  return null;
end;
$$;
revoke execute on function public.check_badge() from public, anon, authenticated;

create trigger user_badges_check before insert on public.user_badges
  for each row execute function public.check_badge();

-- ---------------------------------------------------------------------------
-- 4 and 5. Rate limits that hold under parallel requests, and limits on edits
-- ---------------------------------------------------------------------------
-- pg_advisory_xact_lock makes one player's requests wait for each other, so every
-- request counts the rows saved by the one before it.
create or replace function public.community_guard()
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
  perform pg_advisory_xact_lock(hashtext('community:' || tg_table_name), hashtext(coalesce(uid::text, '')));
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
revoke execute on function public.community_guard() from public, anon, authenticated;

-- Edits: the same post at most once every 5 seconds, and at most 5 edited posts per
-- player in 30 seconds (moderators are exempt).
create or replace function public.mark_edited()
returns trigger
language plpgsql
set search_path = ''
as $$
declare recent integer;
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
  if not public.is_moderator() then
    if old.edited_at > now() - interval '5 seconds' then raise exception 'rate_limited'; end if;
    perform pg_advisory_xact_lock(hashtext('edit:' || tg_table_name), hashtext(old.user_id::text));
    if tg_table_name = 'chat_messages' then
      select count(*) into recent from public.chat_messages where user_id = old.user_id and edited_at > now() - interval '30 seconds';
    elsif tg_table_name = 'forum_threads' then
      select count(*) into recent from public.forum_threads where user_id = old.user_id and edited_at > now() - interval '30 seconds';
    else
      select count(*) into recent from public.forum_replies where user_id = old.user_id and edited_at > now() - interval '30 seconds';
    end if;
    if recent >= 5 then raise exception 'rate_limited'; end if;
  end if;
  new.edited_at := now();
  return new;
end;
$$;
revoke execute on function public.mark_edited() from public, anon, authenticated;

-- Attempts: the same 300 per hour limit, now also under parallel requests.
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
  perform pg_advisory_xact_lock(hashtext('attempts'), hashtext(new.user_id::text));
  if (select count(*) from public.attempts
      where user_id = new.user_id and created_at > now() - interval '1 hour') >= 300 then
    raise exception 'rate_limited';
  end if;
  return new;
end;
$$;
revoke execute on function public.check_attempt() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 6. Photos: one file per player, and only WebP (the app always converts to WebP)
-- ---------------------------------------------------------------------------
update storage.buckets set allowed_mime_types = array['image/webp'] where id = 'avatars';

drop policy "players upload their own avatar" on storage.objects;
drop policy "players replace their own avatar" on storage.objects;
create policy "players upload their own avatar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar.webp');
create policy "players replace their own avatar" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and name = (select auth.uid())::text || '/avatar.webp');

-- The profile may only point at that one file (plus the app's ?v=<time> cache buster):
-- no "../" tricks to show some other public file as a photo.
alter table public.profiles drop constraint avatar_url_own_bucket;
alter table public.profiles add constraint avatar_url_own_file check (
  avatar_url is null
  or avatar_url ~ ('^https://secdwzevrkspozkaehgt\.supabase\.co/storage/v1/object/public/avatars/'
                   || id::text || '/avatar\.webp(\?v=[0-9]{1,16})?$')
) not valid;
