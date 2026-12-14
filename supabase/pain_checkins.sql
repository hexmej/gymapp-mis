-- 4everLift: daily pain check-ins (0 = no pain, 10 = worst pain), one per issue per day.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.pain_checkins (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  issue_id text not null check (issue_id in (
    'lower-back-pain', 'knee-pain', 'hip-pain', 'shoulder-pain',
    'limited-shoulder-mobility', 'elbow-pain', 'wrist-pain', 'tight-hamstrings',
    'ankle-pain', 'limited-ankle-mobility'
  )),
  checkin_date date not null default current_date, -- the user's local date
  score smallint not null check (score between 0 and 10),
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, issue_id, checkin_date) -- one check-in per issue per day
);

-- Row level security: each user can only see, add, update and remove their own check-ins.
alter table public.pain_checkins enable row level security;

drop policy if exists "Users can read their own check-ins" on public.pain_checkins;
create policy "Users can read their own check-ins"
  on public.pain_checkins for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own check-ins" on public.pain_checkins;
create policy "Users can add their own check-ins"
  on public.pain_checkins for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own check-ins" on public.pain_checkins;
create policy "Users can update their own check-ins"
  on public.pain_checkins for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove their own check-ins" on public.pain_checkins;
create policy "Users can remove their own check-ins"
  on public.pain_checkins for delete to authenticated
  using ((select auth.uid()) = user_id);
