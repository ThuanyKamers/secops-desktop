-- SecOps Desktop: explicit table privileges.
-- Newer Supabase projects no longer give anon/authenticated access to new tables
-- automatically, so the browser got "permission denied for table profiles" when saving
-- a username or a photo. Row level security still decides WHICH rows each player can
-- see or change; these grants only allow the kinds of statements the app runs.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
grant usage on schema public to anon, authenticated;

grant select on public.missions, public.badges, public.profiles, public.user_badges to anon, authenticated;
grant select, insert on public.attempts to authenticated;
grant insert on public.user_badges to authenticated;

-- Profiles stay limited to the columns a player may edit (no id, no dates).
revoke insert, delete, update on public.profiles from anon, authenticated;
grant update (username, display_name, avatar_url) on public.profiles to authenticated;

-- Nothing in the browser may change missions, badges or past results.
revoke insert, update, delete, truncate on public.missions, public.badges from anon, authenticated;
revoke update, delete, truncate on public.attempts, public.user_badges from anon, authenticated;
