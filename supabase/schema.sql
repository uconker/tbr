-- Run this in the Supabase SQL Editor (Project → SQL Editor → New query)

-- ---------- Profiles (one row per Discord-authenticated user) ----------
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  discord_username text,
  avatar_url text,
  line_color text default '#6b93c9',
  units text default 'metric', -- 'metric' or 'imperial'
  height_cm numeric,           -- used to compute BMI; set once in profile
  status text default 'maintain' check (status in ('bulk', 'maintain', 'cut')),
  created_at timestamptz default now()
);

-- ---------- Entries (one row per person per logged day) ----------
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  entry_date date not null default current_date,
  weight_kg numeric,
  status text check (status in ('bulk', 'maintain', 'cut')),
  note text,
  photo_url text,
  chest_cm numeric,
  shoulder_cm numeric,
  waist_cm numeric,
  left_arm_cm numeric,
  right_arm_cm numeric,
  left_thigh_cm numeric,
  right_thigh_cm numeric,
  created_at timestamptz default now(),
  unique (user_id, entry_date)
);

-- ---------- Row Level Security ----------
-- Everyone in the group sees everyone's data (per your call on visibility),
-- but people can only add/edit/delete their own entries.

alter table public.profiles enable row level security;
alter table public.entries enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Entries are viewable by everyone"
  on public.entries for select
  using (true);

create policy "Users can insert their own entries"
  on public.entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own entries"
  on public.entries for update
  using (auth.uid() = user_id);

create policy "Users can delete their own entries"
  on public.entries for delete
  using (auth.uid() = user_id);

-- ---------- Auto-create a profile row on first Discord login ----------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, discord_username, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->'custom_claims'->>'global_name',
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'user_name'
    ),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Storage bucket for progress photos ----------
insert into storage.buckets (id, name, public)
values ('progress-photos', 'progress-photos', true)
on conflict (id) do nothing;

create policy "Photos are publicly viewable"
  on storage.objects for select
  using (bucket_id = 'progress-photos');

create policy "Users can upload their own photos"
  on storage.objects for insert
  with check (bucket_id = 'progress-photos' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete their own photos"
  on storage.objects for delete
  using (bucket_id = 'progress-photos' and auth.uid()::text = (storage.foldername(name))[1]);
