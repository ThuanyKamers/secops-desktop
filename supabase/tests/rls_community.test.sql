-- Chat and Forum security tests: run after 00_local_auth_stub.sql and the migrations.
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
  ('a0000000-0000-0000-0000-00000000000a', '{"user_name":"owner_test"}'),
  ('b0000000-0000-0000-0000-00000000000b', '{"user_name":"player_b"}'),
  ('c0000000-0000-0000-0000-00000000000c', '{"user_name":"player_c"}');
insert into public.moderators (user_id) values ('a0000000-0000-0000-0000-00000000000a');

-- ---- guests read, but cannot post ----
set role anon;
do $$ begin
  assert (select count(*) from public.moderators) >= 1, 'guests can see who the moderators are';
  assert (select count(*) from public.chat_messages) = 0, 'guests can read the chat';
end $$;
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('general', 'hi')$q$, 'a guest posting in the chat');
select pg_temp.expect_error($q$insert into public.forum_threads (category, title, body) values ('help', 'Guest thread', 'x')$q$, 'a guest opening a thread');
select pg_temp.expect_error($q$select * from public.banned_users$q$, 'a guest listing bans');
reset role;

-- ---- player B posts ----
set role authenticated;
set request.jwt.claim.sub = 'b0000000-0000-0000-0000-00000000000b';
insert into public.chat_messages (room, body) values ('general', '<script>alert(1)</script> stays plain text');
insert into public.forum_threads (category, title, body) values ('help', 'Stuck on mission 1', 'Which SIEM query finds the VPN logins?');
insert into public.forum_replies (thread_id, body) select id, 'Never mind, found it' from public.forum_threads;
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('admins', 'x')$q$, 'an unknown chat room');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('general', '   ')$q$, 'an empty message');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('general', repeat('a', 501))$q$, 'a message over 500 characters');
select pg_temp.expect_error($q$insert into public.forum_threads (category, title, body) values ('help', 'Hey', 'x')$q$, 'a thread title under 4 characters');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body, user_id) values ('general', 'spoof', 'c0000000-0000-0000-0000-00000000000c')$q$, 'posting as another player');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body, created_at) values ('general', 'old', '2020-01-01')$q$, 'back-dating a message');
select pg_temp.expect_error($q$update public.forum_threads set pinned = true$q$, 'a player pinning a thread');
select pg_temp.expect_error($q$update public.forum_threads set reply_count = 999$q$, 'a player editing the reply counter');
select pg_temp.expect_error($q$select public.moderate_thread(1, true, true)$q$, 'a player moderating', 'not_moderator');
select pg_temp.expect_error($q$select public.set_ban('c0000000-0000-0000-0000-00000000000c', true)$q$, 'a player banning someone', 'not_moderator');
select pg_temp.expect_error($q$insert into public.forum_threads (category, title, body) values ('general', 'Second thread', 'too soon')$q$, 'two threads within two minutes', 'rate_limited');
insert into public.chat_messages (room, body) values ('general', '2'), ('general', '3'), ('general', '4'), ('general', '5');
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('general', 'flood')$q$, 'a sixth chat message in 15 seconds', 'rate_limited');
update public.chat_messages set body = 'edited' where body = '2';
do $$ begin
  assert (select reply_count from public.forum_threads limit 1) = 1, 'the reply counter follows new replies';
  assert (select edited_at from public.chat_messages where body = 'edited') is not null, 'edits are marked';
  assert (select body from public.chat_messages order by id limit 1) like '<script>%', 'text is stored as typed, the app renders it as text';
end $$;

-- ---- player C cannot touch B's posts ----
set request.jwt.claim.sub = 'c0000000-0000-0000-0000-00000000000c';
update public.chat_messages set body = 'pwned';
delete from public.chat_messages;
update public.forum_threads set title = 'pwned';
delete from public.forum_replies;
do $$ begin
  assert (select count(*) from public.chat_messages where body = 'pwned') = 0, 'players cannot edit other players'' messages';
  assert (select count(*) from public.chat_messages) = 5, 'players cannot delete other players'' messages';
  assert (select title from public.forum_threads limit 1) = 'Stuck on mission 1', 'players cannot edit other players'' threads';
  assert (select count(*) from public.forum_replies) = 1, 'players cannot delete other players'' replies';
  assert (select count(*) from public.banned_users) = 0, 'players do not see other players'' bans';
end $$;
reset role;

-- ---- the moderator ----
set role authenticated;
set request.jwt.claim.sub = 'a0000000-0000-0000-0000-00000000000a';
select public.moderate_thread(id, true, true) from public.forum_threads;
select public.set_ban('c0000000-0000-0000-0000-00000000000c', true);
select pg_temp.expect_error($q$select public.set_ban('a0000000-0000-0000-0000-00000000000a', true)$q$, 'banning a moderator', 'cannot_ban_moderator');
delete from public.chat_messages where body = 'edited';
do $$ begin
  assert (select pinned and locked from public.forum_threads limit 1), 'moderators pin and lock threads';
  assert (select count(*) from public.chat_messages) = 4, 'moderators delete any message';
end $$;
reset role;

-- ---- locked threads and bans ----
set role authenticated;
set request.jwt.claim.sub = 'b0000000-0000-0000-0000-00000000000b';
select pg_temp.expect_error($q$insert into public.forum_replies (thread_id, body) select id, 'late' from public.forum_threads$q$, 'replying to a locked thread', 'thread_locked');
set request.jwt.claim.sub = 'c0000000-0000-0000-0000-00000000000c';
do $$ begin
  assert (select count(*) from public.banned_users) = 1, 'banned players can see their own ban';
end $$;
select pg_temp.expect_error($q$insert into public.chat_messages (room, body) values ('help', 'hello?')$q$, 'a banned player posting', 'banned');
-- B deletes their own thread: the reply goes with it
set request.jwt.claim.sub = 'b0000000-0000-0000-0000-00000000000b';
delete from public.forum_threads;
do $$ begin
  assert (select count(*) from public.forum_threads) = 0, 'players delete their own threads';
  assert (select count(*) from public.forum_replies) = 0, 'deleting a thread removes its replies';
end $$;
reset role;

-- deleting an account removes that player's posts
delete from auth.users where id = 'b0000000-0000-0000-0000-00000000000b';
do $$ begin
  assert (select count(*) from public.chat_messages) = 0, 'account deletion removes chat messages';
end $$;

\echo 'All chat and forum security tests passed.'
