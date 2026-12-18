-- Zecathon Prompt Wars: tables the app expects.
-- Run once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Policies are permissive (dev-grade): tighten them before any real launch.

-- Profiles live in `zpw_profiles`: run supabase-profiles.sql after this file.

create table if not exists public.user_presence (
  id uuid primary key references auth.users(id) on delete cascade,
  status text default 'offline',
  last_seen timestamptz default now()
);

create table if not exists public.friend_invites (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending',
  battle_type text default 'solo',
  battle_config jsonb,
  battle_id uuid,
  accepted_at timestamptz,
  created_at timestamptz default now(),
  unique (sender_id, receiver_id, status)
);

create table if not exists public.battles (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid references public.friend_invites(id) on delete set null,
  player1_id uuid references auth.users(id) on delete set null,
  player2_id uuid references auth.users(id) on delete set null,
  battle_type text,
  status text default 'waiting',
  battle_config jsonb default '{}'::jsonb,
  player1_response text,
  player2_response text,
  player1_score numeric,
  player2_score numeric,
  winner uuid,
  created_at timestamptz default now()
);

create table if not exists public.battle_events (
  id uuid primary key default gen_random_uuid(),
  battle_id uuid references public.battles(id) on delete cascade,
  event_type text,
  user_id uuid,
  event_data jsonb,
  created_at timestamptz default now()
);

create table if not exists public.vsai (
  id uuid primary key default gen_random_uuid(),
  email text,
  prompt text,
  model_a text,
  model_b text,
  score_a numeric,
  score_b numeric,
  win_lose text,
  created_at timestamptz default now()
);

-- Row level security with permissive policies
do $$
declare t text;
begin
  foreach t in array array['user_presence','friend_invites','battles','battle_events','vsai']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "dev_all_%s" on public.%I', t, t);
    execute format(
      'create policy "dev_all_%s" on public.%I for all to anon, authenticated using (true) with check (true)', t, t);
  end loop;
end $$;

-- Realtime (invites, battles and presence are subscribed to by the client)
do $$
declare t text;
begin
  foreach t in array array['friend_invites','battles','user_presence']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
