-- 4everLift database schema.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Row level security makes sure each user can only see and change their own rows.

-- ---------- Profiles: the user's equipment setting ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  gym_preset text not null default 'full'
    check (gym_preset in ('full', 'home', 'bodyweight', 'custom')),
  custom_gear text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ---------- Saved swaps ----------
create table if not exists public.saved_swaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  original_id text not null,          -- exercise id from data/exercises.js
  alternative_id text not null,       -- exercise id from data/exercises.js
  issue_ids text[] not null check (cardinality(issue_ids) > 0),
  stress smallint not null check (stress between 0 and 5),
  rating text not null check (rating in ('green', 'yellow', 'orange', 'red')),
  created_at timestamptz not null default now(),
  unique (user_id, original_id, alternative_id, issue_ids)
);

create index if not exists saved_swaps_user_id_idx on public.saved_swaps (user_id);

alter table public.saved_swaps enable row level security;

drop policy if exists "Users can read their own swaps" on public.saved_swaps;
create policy "Users can read their own swaps"
  on public.saved_swaps for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can save their own swaps" on public.saved_swaps;
create policy "Users can save their own swaps"
  on public.saved_swaps for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own swaps" on public.saved_swaps;
create policy "Users can delete their own swaps"
  on public.saved_swaps for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Saved limitations (see profile_limitations.sql) ----------
create table if not exists public.user_limitations (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  issue_id text not null check (issue_id in (
    'lower-back-pain', 'knee-pain', 'hip-pain', 'shoulder-pain',
    'limited-shoulder-mobility', 'elbow-pain', 'wrist-pain', 'tight-hamstrings',
    'ankle-pain', 'limited-ankle-mobility'
  )),
  created_at timestamptz not null default now(),
  primary key (user_id, issue_id)
);

-- Row level security: each user can only see, add and remove their own limitations.
alter table public.user_limitations enable row level security;

drop policy if exists "Users can read their own limitations" on public.user_limitations;
create policy "Users can read their own limitations"
  on public.user_limitations for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own limitations" on public.user_limitations;
create policy "Users can add their own limitations"
  on public.user_limitations for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove their own limitations" on public.user_limitations;
create policy "Users can remove their own limitations"
  on public.user_limitations for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Swap feedback (see swap_feedback.sql) ----------
create table if not exists public.swap_feedback (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exercise_id text not null,
  issue_id text not null check (issue_id in (
    'lower-back-pain', 'knee-pain', 'hip-pain', 'shoulder-pain',
    'limited-shoulder-mobility', 'elbow-pain', 'wrist-pain', 'tight-hamstrings',
    'ankle-pain', 'limited-ankle-mobility'
  )),
  rating smallint not null check (rating in (-1, 1)), -- 1 = thumbs up, -1 = thumbs down
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, exercise_id, issue_id)
);

-- Row level security: each user can only see, add, change and remove their own feedback.
alter table public.swap_feedback enable row level security;

drop policy if exists "Users can read their own feedback" on public.swap_feedback;
create policy "Users can read their own feedback"
  on public.swap_feedback for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own feedback" on public.swap_feedback;
create policy "Users can add their own feedback"
  on public.swap_feedback for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can change their own feedback" on public.swap_feedback;
create policy "Users can change their own feedback"
  on public.swap_feedback for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove their own feedback" on public.swap_feedback;
create policy "Users can remove their own feedback"
  on public.swap_feedback for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------- Pain check-ins (see pain_checkins.sql) ----------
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
