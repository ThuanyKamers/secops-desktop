-- SecOps Desktop: second SOC mission (web SQL injection, investigated in the terminal).
-- Adds it to the catalogue so its attempts can be saved and counted in the ranking.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
insert into public.missions (id, track, difficulty, max_score, xp) values
  ('soc-02', 'soc', 2, 22, 200)
on conflict (id) do update set track = excluded.track, difficulty = excluded.difficulty, max_score = excluded.max_score, xp = excluded.xp;
