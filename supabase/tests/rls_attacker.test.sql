-- Attacker review tests (migration 0009): run after the other test files.
-- Each block tries what an attacker would send straight to the API.
\set ON_ERROR_STOP 1

create function pg_temp.expect_error(sql text, what text, msg text default null) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'SECURITY TEST FAILED: % was allowed', what;
exception when others then
  if sqlerrm like 'SECURITY TEST FAILED%' then raise; end if;
  if msg is not null and sqlerrm <> msg then raise exception 'SECURITY TEST FAILED: % failed with "%" instead of "%"', what, sqlerrm, msg; end if;
end $$;
grant execute on function pg_temp.expect_error(text, text, text) to anon, authenticated;

insert into auth.users (id, raw_user_meta_data) values
  ('a1000000-0000-0000-0000-0000000000a1', '{"user_name":"eve","name":"Eve"}'),
  -- sign-up names with hidden characters, or empty, must not break the sign-up
  ('a2000000-0000-0000-0000-0000000000a2', E'{"user_name":"zed","name":"Z\\u200Bed"}'),
  ('a3000000-0000-0000-0000-0000000000a3', '{"user_name":"blank","name":""}');
do $$ begin
  assert (select display_name from public.profiles where id = 'a2000000-0000-0000-0000-0000000000a2') is null, 'a hidden-character sign-up name is dropped';
  assert (select display_name from public.profiles where id = 'a3000000-0000-0000-0000-0000000000a3') is null, 'an empty sign-up name is dropped';
end $$;

set role authenticated;
set request.jwt.claim.sub = 'a1000000-0000-0000-0000-0000000000a1';

-- ---- 1. invisible and right-to-left characters ----
select pg_temp.expect_error($q$update public.profiles set display_name = E'Thu​any' where id = auth.uid()$q$, 'a zero-width space inside a name');
select pg_temp.expect_error($q$update public.profiles set display_name = E'‮ynauht' where id = auth.uid()$q$, 'a right-to-left override that shows "thuany"', 'invalid_text');
select pg_temp.expect_error($q$update public.profiles set display_name = E'ㅤㅤ' where id = auth.uid()$q$, 'a name made of blank Hangul fillers', 'invalid_text');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('general', E'​​')$q$, 'an invisible chat message', 'invalid_text');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('general', E'click ‮gnp.exe')$q$, 'a chat message that flips text direction', 'invalid_text');
select pg_temp.expect_error($q$insert into public.forum_threads (category, title, body) values ('general', E'​​​​', 'x')$q$, 'an invisible thread title', 'invalid_text');
-- normal text, emoji with joiners and accents still work
update public.profiles set display_name = 'Eve 👩‍💻 Müller' where id = auth.uid();
insert into public.chat_messages (room, body) values ('general', E'olá!\tcódigo:\n  ok 👨‍👩‍👧');

-- ---- 2. look-alike staff names ----
select pg_temp.expect_error($q$update public.profiles set display_name = 'Thuаny' where id = auth.uid()$q$, 'a Cyrillic "а" in the owner name', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set display_name = 'Ｔｈｕａｎｙ' where id = auth.uid()$q$, 'a full-width owner name', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set display_name = 'Thüany' where id = auth.uid()$q$, 'an accented owner name', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set display_name = 'ΑDΜΙΝ' where id = auth.uid()$q$, 'a Greek-letter ADMIN', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set display_name = 'T.h*u+a=n~y' where id = auth.uid()$q$, 'an owner name split by symbols', 'reserved_name');
update public.profiles set display_name = 'Евa' where id = auth.uid();  -- ordinary Cyrillic names are fine

-- ---- 3. badges must be earned ----
insert into public.user_badges (badge_id) select id from public.badges on conflict do nothing;
do $$ begin
  assert (select count(*) from public.user_badges where user_id = auth.uid()) = 0, 'badges without any attempt are not stored';
end $$;
insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at)
values (gen_random_uuid(), 'soc-01', 19, 19, 0, 300, 'pt', 'linux', now());
insert into public.user_badges (badge_id) select id from public.badges on conflict do nothing;
do $$ begin
  assert (select array_agg(badge_id order by badge_id) from public.user_badges where user_id = auth.uid())
       = array['by_the_book', 'contained', 'first_steps', 'flawless', 'perfect', 'speed'],
    'only the badges this attempt backs up are stored';
end $$;
insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at) values
  (gen_random_uuid(), 'soc-02', 22, 22, 0, 900, 'en', 'windows', now() - interval '2 days'),
  (gen_random_uuid(), 'soc-01', 15, 19, 0, 900, 'en', 'macos', now() - interval '1 day');
insert into public.user_badges (badge_id) select id from public.badges on conflict do nothing;
do $$ begin
  assert (select count(*) from public.user_badges where user_id = auth.uid() and badge_id in ('polyglot', 'cross_platform', 'streak_3', 'soc_track')) = 4,
    'badges are stored once they are earned';
  assert not exists (select 1 from public.user_badges where user_id = auth.uid() and badge_id = 'streak_7'), 'a 7-day streak needs 7 days';
end $$;

-- ---- 5. edits are rate limited ----
-- (older messages, inserted directly so the posting limit is not the one being tested)
reset role;
insert into public.chat_messages (room, body, user_id, created_at)
select r, 'old ' || g, 'a1000000-0000-0000-0000-0000000000a1', now() - interval '10 minutes'
from unnest(array['help', 'offtopic', 'offtopic', 'offtopic', 'offtopic']) with ordinality as x(r, g);
set role authenticated;
update public.chat_messages set body = 'edited once' where user_id = auth.uid() and room = 'help';
select pg_temp.expect_error($q$update public.chat_messages set body = 'edited twice' where user_id = auth.uid() and room = 'help'$q$, 'editing the same message again right away', 'rate_limited');
update public.chat_messages set body = body || '!' where user_id = auth.uid() and room = 'offtopic';
select pg_temp.expect_error($q$update public.chat_messages set body = body || '?' where user_id = auth.uid() and room = 'general'$q$, 'editing many messages in a burst', 'rate_limited');

-- ---- 6. photos: one file, one URL ----
select pg_temp.expect_error($q$insert into storage.objects (bucket_id, name) values ('avatars', auth.uid()::text || '/junk1.png')$q$, 'storing extra files in the avatars bucket');
insert into storage.objects (bucket_id, name) values ('avatars', auth.uid()::text || '/avatar.webp');
select pg_temp.expect_error($q$update public.profiles set avatar_url = 'https://secdwzevrkspozkaehgt.supabase.co/storage/v1/object/public/avatars/' || id || '/../../other/x.png' where id = auth.uid()$q$, 'an avatar URL that walks out of the player folder');
update public.profiles set avatar_url = 'https://secdwzevrkspozkaehgt.supabase.co/storage/v1/object/public/avatars/' || id || '/avatar.webp?v=1734300000000' where id = auth.uid();

reset role;
do $$ begin
  assert (select allowed_mime_types from storage.buckets where id = 'avatars') = array['image/webp'], 'the avatars bucket only takes WebP';
end $$;

select 'All attacker review tests passed.' as result;
