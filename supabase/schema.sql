-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard/project/cslmrixssfuslrbvhjyl/sql)

-- 1. Single-row site settings (profile, socials, folderFan, skillLogos)
create table if not exists public.portfolio_state (
  id text primary key default 'main',
  profile jsonb not null,
  socials jsonb not null,
  folder_fan jsonb not null,
  skill_logos jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Projects
create table if not exists public.projects (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  category text not null default 'UI/UX',
  year text not null default '2026',
  tools text[] not null default '{}',
  description text not null default '',
  highlights text[] not null default '{}',
  image text,
  screenshots text[] not null default '{}',
  live_url text,
  github_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Experience Milestones
create table if not exists public.milestones (
  id text primary key,
  year text not null,
  category text not null default 'Hackathons & Pitching',
  text text not null,
  image text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Certificates
create table if not exists public.certificates (
  id text primary key,
  title text not null,
  issuer text not null,
  year text not null,
  image text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security
alter table public.portfolio_state enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.certificates enable row level security;

-- Public read access for everyone
create policy "Public read portfolio_state" on public.portfolio_state for select using (true);
create policy "Public read projects" on public.projects for select using (true);
create policy "Public read milestones" on public.milestones for select using (true);
create policy "Public read certificates" on public.certificates for select using (true);

-- Admin-only write access (Elaine's email)
create policy "Admin write portfolio_state" on public.portfolio_state
  for all using (auth.jwt() ->> 'email' = 'edomaycos@gmail.com')
  with check (auth.jwt() ->> 'email' = 'edomaycos@gmail.com');

create policy "Admin write projects" on public.projects
  for all using (auth.jwt() ->> 'email' = 'edomaycos@gmail.com')
  with check (auth.jwt() ->> 'email' = 'edomaycos@gmail.com');

create policy "Admin write milestones" on public.milestones
  for all using (auth.jwt() ->> 'email' = 'edomaycos@gmail.com')
  with check (auth.jwt() ->> 'email' = 'edomaycos@gmail.com');

create policy "Admin write certificates" on public.certificates
  for all using (auth.jwt() ->> 'email' = 'edomaycos@gmail.com')
  with check (auth.jwt() ->> 'email' = 'edomaycos@gmail.com');

-- 5. Public Storage Bucket for Uploaded Photos & CV
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

create policy "Public read portfolio-media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

create policy "Admin upload portfolio-media"
  on storage.objects for insert
  with check (
    bucket_id = 'portfolio-media'
    and auth.jwt() ->> 'email' = 'edomaycos@gmail.com'
  );

create policy "Admin update portfolio-media"
  on storage.objects for update
  using (
    bucket_id = 'portfolio-media'
    and auth.jwt() ->> 'email' = 'edomaycos@gmail.com'
  );

create policy "Admin delete portfolio-media"
  on storage.objects for delete
  using (
    bucket_id = 'portfolio-media'
    and auth.jwt() ->> 'email' = 'edomaycos@gmail.com'
  );
