-- 4everLift: allow the two new ankle issues ("ankle-pain", "limited-ankle-mobility").
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It replaces the list of allowed issue names on the three tables that check it.
-- Existing rows are kept; row level security is unchanged.

alter table public.user_limitations drop constraint if exists user_limitations_issue_id_check;
alter table public.user_limitations add constraint user_limitations_issue_id_check check (issue_id in (
  'lower-back-pain', 'knee-pain', 'hip-pain', 'shoulder-pain',
  'limited-shoulder-mobility', 'elbow-pain', 'wrist-pain', 'tight-hamstrings',
  'ankle-pain', 'limited-ankle-mobility'
));

alter table public.swap_feedback drop constraint if exists swap_feedback_issue_id_check;
alter table public.swap_feedback add constraint swap_feedback_issue_id_check check (issue_id in (
  'lower-back-pain', 'knee-pain', 'hip-pain', 'shoulder-pain',
  'limited-shoulder-mobility', 'elbow-pain', 'wrist-pain', 'tight-hamstrings',
  'ankle-pain', 'limited-ankle-mobility'
));

alter table public.pain_checkins drop constraint if exists pain_checkins_issue_id_check;
alter table public.pain_checkins add constraint pain_checkins_issue_id_check check (issue_id in (
  'lower-back-pain', 'knee-pain', 'hip-pain', 'shoulder-pain',
  'limited-shoulder-mobility', 'elbow-pain', 'wrist-pain', 'tight-hamstrings',
  'ankle-pain', 'limited-ankle-mobility'
));
