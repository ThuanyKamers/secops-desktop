-- SecOps Desktop: project ratings (Feedback app).
-- Players with an account rate the project (1-5 stars + optional comment).
-- Each player can see and edit only their own rating; only the project owner reads them all.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

-- ---------------------------------------------------------------------------
-- Owners: accounts allowed to read every rating. Not reachable from the API at all
-- (no grants), so nobody can add themselves from the browser.
-- ---------------------------------------------------------------------------
create table public.owners (
  user_id  uuid primary key references auth.users (id) on delete cascade
);
alter table public.owners enable row level security;
revoke all on public.owners from anon, authenticated;

-- The project owner is the account signed in with GitHub user id 129984556 (ThuanyKamers).
-- The GitHub numeric id never changes, unlike a username or an email.
insert into public.owners (user_id)
  select user_id from auth.identities where provider = 'github' and provider_id = '129984556'
on conflict do nothing;

create function public.is_owner()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.owners where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_owner() from public, anon;
grant execute on function public.is_owner() to authenticated;

-- ---------------------------------------------------------------------------
-- Ratings: one per account. Comment is optional and capped at 500 characters.
-- ---------------------------------------------------------------------------
create table public.ratings (
  user_id     uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  stars       smallint not null check (stars between 1 and 5),
  comment     text check (char_length(comment) <= 500),
  lang        text not null default 'en' check (lang in ('en', 'pt', 'es', 'de', 'fr')),
  os          text check (os in ('windows', 'macos', 'linux')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Server-side clean-up and rate limit: blank comments become null, dates are set here,
-- and a rating can be changed at most once every 30 seconds.
create function public.check_rating()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.comment := nullif(btrim(new.comment), '');
  if tg_op = 'INSERT' then
    new.created_at := now();
  else
    if old.updated_at > now() - interval '30 seconds' then
      raise exception 'rating_too_soon' using errcode = 'P0001';
    end if;
    new.user_id := old.user_id;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.check_rating() from public, anon, authenticated;

create trigger ratings_check before insert or update on public.ratings
  for each row execute function public.check_rating();

alter table public.ratings enable row level security;
create policy "players read their own rating, the owner reads all" on public.ratings
  for select to authenticated using ((select auth.uid()) = user_id or (select public.is_owner()));
create policy "players add their own rating" on public.ratings
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "players edit their own rating" on public.ratings
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "players delete their own rating" on public.ratings
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Guests (anon) get nothing. Signed-in players may only send these columns.
revoke all on public.ratings from anon, authenticated;
grant select, delete on public.ratings to authenticated;
grant insert (stars, comment, lang, os), update (stars, comment, lang, os) on public.ratings to authenticated;
