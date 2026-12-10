-- ============================================================================
-- HealthTube by Mate Technologies — Core Schema, Indexes, Storage & Strict RLS
-- Supabase Builder Day Peshawar
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE (linked 1:1 with Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'viewer' check (role in ('viewer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. HEALTH CATEGORIES TABLE
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  icon_name text not null default 'stethoscope',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. EDUCATIONAL VIDEOS TABLE
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  youtube_video_id text not null,
  youtube_url text not null,
  custom_thumbnail_url text,
  short_description text not null,
  detailed_summary text not null default '',
  key_takeaways text[] not null default '{}',
  creator_name text not null,
  creator_role_label text not null default '',
  source_organization text not null,
  source_url text not null,
  category_id uuid not null references public.categories(id) on delete restrict,
  duration_label text not null default '5:00',
  credential_status text not null default 'unverified'
    check (credential_status in ('verified', 'unverified')),
  credential_notes text not null default '',
  editorial_review_status text not null default 'not_reviewed'
    check (editorial_review_status in ('editorially_reviewed', 'pending_review', 'not_reviewed')),
  editorial_review_notes text not null default '',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  status text not null default 'draft'
    check (status in ('draft', 'under_review', 'published', 'archived')),
  is_featured boolean not null default false,
  is_trending boolean not null default false,
  is_demo_data boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. AUTHENTICATED USER SAVED VIDEOS TABLE
create table if not exists public.saved_videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, video_id)
);

-- ============================================================================
-- PERFORMANCE INDEXES
-- ============================================================================
create index if not exists idx_categories_display_order
  on public.categories(display_order asc);

create index if not exists idx_videos_status_published_at
  on public.videos(status, published_at desc);

create index if not exists idx_videos_category_id
  on public.videos(category_id);

create index if not exists idx_videos_featured_published
  on public.videos(is_featured)
  where status = 'published';

create index if not exists idx_videos_trending_published
  on public.videos(is_trending)
  where status = 'published';

create index if not exists idx_saved_videos_user_created
  on public.saved_videos(user_id, created_at desc);

-- ============================================================================
-- TRIGGERS & SECURITY HELPER FUNCTIONS
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_videos_updated_at on public.videos;
create trigger trg_videos_updated_at
  before update on public.videos
  for each row execute function public.set_updated_at();

-- Automatically provision a viewer profile whenever a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    'viewer'
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Non-recursive admin role check for Row Level Security policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.videos enable row level security;
alter table public.saved_videos enable row level security;

-- PROFILES POLICIES
drop policy if exists "Profiles: users read own or admin reads all" on public.profiles;
create policy "Profiles: users read own or admin reads all"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Profiles: users update own profile without role escalation" on public.profiles;
create policy "Profiles: users update own profile without role escalation"
  on public.profiles
  for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = 'viewer'
    )
  );

-- CATEGORIES POLICIES (Public Read, Admin Write)
drop policy if exists "Categories: public read access" on public.categories;
create policy "Categories: public read access"
  on public.categories
  for select
  using (true);

drop policy if exists "Categories: admin insert" on public.categories;
create policy "Categories: admin insert"
  on public.categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Categories: admin update" on public.categories;
create policy "Categories: admin update"
  on public.categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Categories: admin delete" on public.categories;
create policy "Categories: admin delete"
  on public.categories
  for delete
  to authenticated
  using (public.is_admin());

-- VIDEOS POLICIES (Public Read ONLY for Published Content; Admin Full Curation Access)
drop policy if exists "Videos: public read only published or admin reads all" on public.videos;
create policy "Videos: public read only published or admin reads all"
  on public.videos
  for select
  using (status = 'published' or public.is_admin());

drop policy if exists "Videos: admin insert only" on public.videos;
create policy "Videos: admin insert only"
  on public.videos
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Videos: admin update only" on public.videos;
create policy "Videos: admin update only"
  on public.videos
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Videos: admin delete only" on public.videos;
create policy "Videos: admin delete only"
  on public.videos
  for delete
  to authenticated
  using (public.is_admin());

-- SAVED VIDEOS POLICIES (Strictly Authenticated User-Specific Access)
drop policy if exists "Saved videos: user reads own" on public.saved_videos;
create policy "Saved videos: user reads own"
  on public.saved_videos
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Saved videos: user inserts own" on public.saved_videos;
create policy "Saved videos: user inserts own"
  on public.saved_videos
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.videos v
      where v.id = video_id and (v.status = 'published' or public.is_admin())
    )
  );

drop policy if exists "Saved videos: user deletes own" on public.saved_videos;
create policy "Saved videos: user deletes own"
  on public.saved_videos
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- SUPABASE STORAGE BUCKET FOR CUSTOM EDITORIAL THUMBNAILS
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'video-thumbnails',
  'video-thumbnails',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Thumbnails: public read" on storage.objects;
create policy "Thumbnails: public read"
  on storage.objects
  for select
  using (bucket_id = 'video-thumbnails');

drop policy if exists "Thumbnails: admin upload" on storage.objects;
create policy "Thumbnails: admin upload"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'video-thumbnails' and public.is_admin());

drop policy if exists "Thumbnails: admin delete" on storage.objects;
create policy "Thumbnails: admin delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'video-thumbnails' and public.is_admin());
