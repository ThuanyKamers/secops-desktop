-- Hardening tests (migration 0008): run after the other test files.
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

-- New accounts whose GitHub login or name looks like the staff get neutral ones.
insert into auth.users (id, raw_user_meta_data) values
  ('d0000000-0000-0000-0000-00000000000d', '{"user_name":"Thuany-Kamers","name":"Thuany Kamers"}'),
  ('e0000000-0000-0000-0000-00000000000e', '{"user_name":"mallory","name":"Mallory"}'),
  ('f0000000-0000-0000-0000-00000000000f', '{"user_name":"modder","name":"Moddy"}');
insert into public.moderators (user_id) values ('f0000000-0000-0000-0000-00000000000f');
do $$ begin
  assert (select username from public.profiles where id = 'd0000000-0000-0000-0000-00000000000d') like 'analyst%', 'a look-alike GitHub login is not kept';
  assert (select display_name from public.profiles where id = 'd0000000-0000-0000-0000-00000000000d') is null, 'a look-alike name is not kept';
  assert (select username from public.profiles where id = 'e0000000-0000-0000-0000-00000000000e') = 'mallory', 'normal logins are kept';
end $$;

-- ---- attempts and badges: only the columns the app sends ----
set role authenticated;
set request.jwt.claim.sub = 'e0000000-0000-0000-0000-00000000000e';
select pg_temp.expect_error($q$insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at, created_at) values (gen_random_uuid(), 'soc-01', 10, 19, 0, 300, 'en', 'linux', now(), '2020-01-01')$q$, 'back-dating created_at on an attempt');
select pg_temp.expect_error($q$insert into public.user_badges (badge_id, earned_at) values ('first_steps', '2020-01-01')$q$, 'back-dating a badge');
-- the same upserts the app sends (re-sending a row is skipped, not an error)
insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at)
values ('00000000-0000-0000-0000-0000000000aa', 'soc-01', 15, 19, 0, 300, 'en', 'linux', now())
on conflict (user_id, client_id) do nothing;
insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at)
values ('00000000-0000-0000-0000-0000000000aa', 'soc-01', 15, 19, 0, 300, 'en', 'linux', now())
on conflict (user_id, client_id) do nothing;
insert into public.user_badges (badge_id) values ('first_steps') on conflict (user_id, badge_id) do nothing;
insert into public.user_badges (badge_id) values ('first_steps') on conflict (user_id, badge_id) do nothing;
do $$ begin
  assert (select count(*) from public.attempts) = 1, 'the app can still save attempts';
  assert (select count(*) from public.user_badges where badge_id = 'first_steps') = 1, 'the app can still save badges';
end $$;
-- flood: 300 attempts in an hour, the 301st is refused
insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at)
select gen_random_uuid(), 'soc-01', 1, 19, 0, 60, 'en', 'linux', now() from generate_series(1, 299);
select pg_temp.expect_error($q$insert into public.attempts (client_id, mission_id, score, max_score, pct, duration_sec, lang, os, played_at) values (gen_random_uuid(), 'soc-01', 1, 19, 0, 60, 'en', 'linux', now())$q$, 'more than 300 attempts in an hour', 'rate_limited');

-- ---- profiles: impersonating the staff ----
select pg_temp.expect_error($q$update public.profiles set display_name = 'Thuany K.' where id = auth.uid()$q$, 'a player calling themselves Thuany', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set display_name = 'Th uany' where id = auth.uid()$q$, 'a spaced-out staff name', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set username = 'adm1n_team' where id = auth.uid()$q$, 'a look-alike admin username', 'reserved_name');
select pg_temp.expect_error($q$update public.profiles set display_name = 'Moderator' where id = auth.uid()$q$, 'a player calling themselves Moderator', 'reserved_name');
update public.profiles set display_name = 'Mallory B.' where id = auth.uid();
-- the owner (seeded in rls.test.sql) and moderators may use the names
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
update public.profiles set display_name = 'Thuany Kamers' where id = auth.uid();
set request.jwt.claim.sub = 'f0000000-0000-0000-0000-00000000000f';
update public.profiles set display_name = 'Moderator' where id = auth.uid();
do $$ begin
  assert (select display_name from public.profiles where id = 'e0000000-0000-0000-0000-00000000000e') = 'Mallory B.', 'normal names can be changed';
  assert (select display_name from public.profiles where id = '11111111-1111-1111-1111-111111111111') = 'Thuany Kamers', 'the owner keeps her name';
end $$;

-- ---- banned players cannot change their profile ----
select public.set_ban('e0000000-0000-0000-0000-00000000000e', true);
set request.jwt.claim.sub = 'e0000000-0000-0000-0000-00000000000e';
select pg_temp.expect_error($q$update public.profiles set display_name = 'something rude' where id = auth.uid()$q$, 'a banned player renaming themselves', 'banned');
reset role;
delete from public.banned_users;

-- ---- locked threads cannot be edited ----
set role authenticated;
set request.jwt.claim.sub = 'e0000000-0000-0000-0000-00000000000e';
insert into public.forum_threads (category, title, body) values ('help', 'Locked soon', 'original');
insert into public.forum_replies (thread_id, body) select id, 'original reply' from public.forum_threads where title = 'Locked soon';
set request.jwt.claim.sub = 'f0000000-0000-0000-0000-00000000000f';
select public.moderate_thread(id, null, true) from public.forum_threads where title = 'Locked soon';
set request.jwt.claim.sub = 'e0000000-0000-0000-0000-00000000000e';
select pg_temp.expect_error($q$update public.forum_threads set body = 'changed' where title = 'Locked soon'$q$, 'editing a locked thread', 'thread_locked');
select pg_temp.expect_error($q$update public.forum_replies set body = 'changed' where body = 'original reply'$q$, 'editing a reply in a locked thread', 'thread_locked');
reset role;

\echo 'All hardening tests passed.'
