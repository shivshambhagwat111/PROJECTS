-- Run this after supabase-schema.sql: Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Creates the Prompt Wars profile table. Only logged-in users can read it,
-- and each user can write only their own row.

create table if not exists public.zpw_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  username text,
  first_name text,
  last_name text,
  created_at timestamptz default now()
);
alter table public.zpw_profiles enable row level security;

drop policy if exists "zpw_profiles_read" on public.zpw_profiles;
create policy "zpw_profiles_read" on public.zpw_profiles for select to authenticated using (true);
drop policy if exists "zpw_profiles_insert" on public.zpw_profiles;
create policy "zpw_profiles_insert" on public.zpw_profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "zpw_profiles_update" on public.zpw_profiles;
create policy "zpw_profiles_update" on public.zpw_profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

notify pgrst, 'reload schema';
