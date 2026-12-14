-- 4everLift: swap feedback (thumbs up / thumbs down), per user, per exercise, per issue.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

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
