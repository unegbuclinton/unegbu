-- ============================================================================
-- Clinton Portfolio Studio — Supabase Schema, Storage & RLS
-- Run this in your Supabase Dashboard -> SQL Editor (safe to re-run).
--
-- IMPORTANT:
-- 1. Keep the email in is_portfolio_admin() synchronized with STUDIO_ADMIN_EMAIL.
-- 2. In Supabase Dashboard -> Authentication -> Providers -> Email, disable
--    public signups after creating your single owner user so arbitrary accounts
--    cannot be registered.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper function: restricts all write access strictly to the authenticated owner
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'unegbuclinton5@gmail.com';
$$;

-- ----------------------------------------------------------------------------
-- 1. Discourse Posts (Rich TipTap essays & notes)
-- ----------------------------------------------------------------------------
create table if not exists public.discourse_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('Engineering', 'FDE', 'AI Systems', 'Product')),
  excerpt text not null default '',
  content_html text not null default '',
  cover_image_url text,
  read_time text not null default '3 min',
  published boolean not null default false,
  external_label text,
  external_href text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.discourse_posts
  add column if not exists cover_image_url text;

alter table public.discourse_posts enable row level security;

drop policy if exists "Public can read published discourse posts" on public.discourse_posts;
create policy "Public can read published discourse posts"
  on public.discourse_posts
  for select
  using (published = true or public.is_portfolio_admin());

drop policy if exists "Admin can insert discourse posts" on public.discourse_posts;
create policy "Admin can insert discourse posts"
  on public.discourse_posts
  for insert
  to authenticated
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can update discourse posts" on public.discourse_posts;
create policy "Admin can update discourse posts"
  on public.discourse_posts
  for update
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can delete discourse posts" on public.discourse_posts;
create policy "Admin can delete discourse posts"
  on public.discourse_posts
  for delete
  to authenticated
  using (public.is_portfolio_admin());

-- ----------------------------------------------------------------------------
-- 2. Story & Moments (Photos, events, work snapshots)
-- ----------------------------------------------------------------------------
create table if not exists public.story_moments (
  id uuid primary key default gen_random_uuid(),
  tag text not null check (tag in ('Team & Events', 'In the Build', 'Field Work', 'Off Keyboard')),
  title text not null,
  location text not null default 'Lagos, Nigeria',
  moment_date text not null default '2026',
  caption text not null default '',
  image_url text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Optional YouTube video per moment (image_url then acts as a custom cover).
alter table public.story_moments
  add column if not exists video_url text;
alter table public.story_moments
  add column if not exists video_orientation text not null default 'landscape'
    check (video_orientation in ('landscape', 'portrait'));

alter table public.story_moments enable row level security;

drop policy if exists "Public can read published story moments" on public.story_moments;
create policy "Public can read published story moments"
  on public.story_moments
  for select
  using (published = true or public.is_portfolio_admin());

drop policy if exists "Admin can insert story moments" on public.story_moments;
create policy "Admin can insert story moments"
  on public.story_moments
  for insert
  to authenticated
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can update story moments" on public.story_moments;
create policy "Admin can update story moments"
  on public.story_moments
  for update
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "Admin can delete story moments" on public.story_moments;
create policy "Admin can delete story moments"
  on public.story_moments
  for delete
  to authenticated
  using (public.is_portfolio_admin());

-- ----------------------------------------------------------------------------
-- 3. Storage Bucket for Story & Inline Discourse Images
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects
  for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin can upload portfolio media" on storage.objects;
create policy "Admin can upload portfolio media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin can delete portfolio media" on storage.objects;
create policy "Admin can delete portfolio media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());
