-- 4everLift: saved issues / limitations on the user's profile.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- (It is also included at the end of schema.sql for fresh setups.)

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
