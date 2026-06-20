-- Starter schema for the public Gym Workouts product.
-- Intended for Supabase/Postgres. Review RLS policies before production.

create extension if not exists "pgcrypto";

create type user_role as enum ('trainee', 'trainer', 'admin');
create type media_type as enum ('video', 'gif', 'thumbnail');
create type media_license_status as enum ('draft_external', 'licensed', 'owned', 'blocked');
create type workout_section as enum ('warmup', 'main', 'cooldown');
create type relationship_status as enum ('pending', 'accepted', 'blocked');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  locale text not null default 'en',
  unit_system text not null default 'metric',
  created_at timestamptz not null default now()
);

create table public.profile_roles (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role user_role not null,
  created_at timestamptz not null default now(),
  primary key (profile_id, role)
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  equipment text[] not null default '{}',
  difficulty text,
  movement_type text,
  visibility text not null default 'private',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exercise_media (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  type media_type not null,
  storage_path text,
  cdn_url text,
  source_url text,
  license_status media_license_status not null default 'draft_external',
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  goal text,
  difficulty text,
  visibility text not null default 'private',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workout_template_items (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.workout_templates(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  section workout_section not null,
  order_index integer not null,
  default_sets integer,
  default_reps integer,
  default_duration_sec integer,
  default_rest_sec integer
);

create table public.user_workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  template_id uuid references public.workout_templates(id),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  duration_sec integer not null default 0,
  status text not null default 'running'
);

create table public.user_workout_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.user_workout_sessions(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  set_number integer not null,
  weight_kg numeric,
  reps integer,
  duration_sec integer,
  completed boolean not null default false,
  completed_at timestamptz
);

create table public.trainer_trainee_links (
  trainer_id uuid not null references public.profiles(id) on delete cascade,
  trainee_id uuid not null references public.profiles(id) on delete cascade,
  status relationship_status not null default 'pending',
  created_at timestamptz not null default now(),
  primary key (trainer_id, trainee_id)
);

create table public.trainer_comments (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid not null references public.profiles(id) on delete cascade,
  trainee_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid references public.user_workout_sessions(id) on delete cascade,
  exercise_id uuid references public.exercises(id),
  body text not null,
  created_at timestamptz not null default now()
);

create index on public.exercise_media(exercise_id);
create index on public.workout_template_items(template_id, section, order_index);
create index on public.user_workout_sessions(user_id, started_at desc);
create index on public.user_workout_sets(session_id);
create index on public.trainer_trainee_links(trainee_id, status);
create index on public.trainer_comments(trainee_id, created_at desc);


-- Row level security policies
alter table public.profiles enable row level security;
alter table public.profile_roles enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_media enable row level security;
alter table public.workout_templates enable row level security;
alter table public.workout_template_items enable row level security;
alter table public.user_workout_sessions enable row level security;
alter table public.user_workout_sets enable row level security;
alter table public.trainer_trainee_links enable row level security;
alter table public.trainer_comments enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profile_roles
    where profile_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_linked_trainer(target_trainee_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.trainer_trainee_links
    where trainer_id = auth.uid()
      and trainee_id = target_trainee_id
      and status = 'accepted'
  );
$$;

create policy "profiles read own linked or admin" on public.profiles
for select using (id = auth.uid() or public.is_linked_trainer(id) or public.is_admin());

create policy "profiles update own" on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

create policy "published exercises readable" on public.exercises
for select using (visibility = 'public' or created_by = auth.uid() or public.is_admin());

create policy "exercise owners and admins manage" on public.exercises
for all using (created_by = auth.uid() or public.is_admin())
with check (created_by = auth.uid() or public.is_admin());

create policy "published workout templates readable" on public.workout_templates
for select using (visibility = 'public' or created_by = auth.uid() or public.is_admin());

create policy "workout owners and admins manage" on public.workout_templates
for all using (created_by = auth.uid() or public.is_admin())
with check (created_by = auth.uid() or public.is_admin());

create policy "template items follow template visibility" on public.workout_template_items
for select using (
  exists (
    select 1 from public.workout_templates wt
    where wt.id = template_id
      and (wt.visibility = 'public' or wt.created_by = auth.uid() or public.is_admin())
  )
);

create policy "users read own sessions trainers read linked" on public.user_workout_sessions
for select using (user_id = auth.uid() or public.is_linked_trainer(user_id) or public.is_admin());

create policy "users manage own sessions" on public.user_workout_sessions
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "users and linked trainers read session sets" on public.user_workout_sets
for select using (
  exists (
    select 1 from public.user_workout_sessions s
    where s.id = session_id
      and (s.user_id = auth.uid() or public.is_linked_trainer(s.user_id) or public.is_admin())
  )
);

create policy "users manage own session sets" on public.user_workout_sets
for all using (
  exists (select 1 from public.user_workout_sessions s where s.id = session_id and s.user_id = auth.uid())
) with check (
  exists (select 1 from public.user_workout_sessions s where s.id = session_id and s.user_id = auth.uid())
);

create policy "trainer trainee links visible to participants" on public.trainer_trainee_links
for select using (trainer_id = auth.uid() or trainee_id = auth.uid() or public.is_admin());

create policy "trainers create invites" on public.trainer_trainee_links
for insert with check (trainer_id = auth.uid());

create policy "participants update relationship status" on public.trainer_trainee_links
for update using (trainer_id = auth.uid() or trainee_id = auth.uid() or public.is_admin())
with check (trainer_id = auth.uid() or trainee_id = auth.uid() or public.is_admin());

create policy "private comments visible to participants" on public.trainer_comments
for select using (trainer_id = auth.uid() or trainee_id = auth.uid() or public.is_admin());

create policy "linked trainers create private comments" on public.trainer_comments
for insert with check (trainer_id = auth.uid() and public.is_linked_trainer(trainee_id));
