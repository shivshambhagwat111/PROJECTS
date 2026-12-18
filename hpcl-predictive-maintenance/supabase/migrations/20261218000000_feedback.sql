-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Stores feedback submitted from the Profile page.
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  message text not null,
  user_email text,
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

-- Only logged-in users may submit feedback, and only under their own email.
create policy "authenticated users can insert feedback"
  on public.feedback for insert
  to authenticated
  with check (user_email = auth.jwt() ->> 'email');
