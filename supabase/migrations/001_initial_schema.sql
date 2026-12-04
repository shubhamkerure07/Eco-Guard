-- ECOGUARD Community Environmental Management System
-- Migration 001: Core Normalized Schema, Constraints, Indexes, and Triggers

create extension if not exists "pgcrypto";

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null unique,
  role text not null default 'citizen' check (role in ('citizen', 'volunteer', 'admin')),
  nss_unit text,
  phone text,
  ward_or_area text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Environmental Reports (Water Pollution & Waste Dumping)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  reporter_id uuid references public.profiles(id) on delete set null,
  issue_type text not null check (issue_type in ('water_pollution', 'waste_dumping')),
  category text not null check (char_length(trim(category)) >= 2),
  water_body_type text check (
    water_body_type is null or
    water_body_type in ('River', 'Lake', 'Pond', 'Canal', 'Drainage', 'Other')
  ),
  location_name text not null check (char_length(trim(location_name)) >= 3),
  landmark text,
  latitude double precision check (latitude is null or (latitude >= -90 and latitude <= 90)),
  longitude double precision check (longitude is null or (longitude >= -180 and longitude <= 180)),
  description text not null check (char_length(trim(description)) >= 15),
  observed_date date not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  consent_given boolean not null default false check (consent_given = true),
  status text not null default 'pending' check (status in ('pending', 'verified', 'in_progress', 'resolved', 'rejected')),
  assigned_to text,
  rejection_reason text,
  is_public_approved boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Report Images
create table if not exists public.report_images (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  storage_path text not null,
  public_url text,
  file_name text not null,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  file_size_bytes integer not null check (file_size_bytes > 0 and file_size_bytes <= 5242880),
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. Report Status History (Audit Trail)
create table if not exists public.report_status_history (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  previous_status text check (
    previous_status is null or
    previous_status in ('pending', 'verified', 'in_progress', 'resolved', 'rejected')
  ),
  new_status text not null check (new_status in ('pending', 'verified', 'in_progress', 'resolved', 'rejected')),
  changed_by uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

-- 5. Community Environmental Activities
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 4),
  slug text not null unique,
  category text not null check (category in ('cleanup_drive', 'lake_restoration', 'waste_workshop', 'tree_awareness')),
  description text not null check (char_length(trim(description)) >= 20),
  event_date timestamptz not null,
  location text not null,
  organizer text not null,
  capacity integer not null check (capacity > 0 and capacity <= 5000),
  image_url text,
  status text not null default 'published' check (status in ('draft', 'published', 'cancelled', 'completed')),
  is_demo boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Activity Registrations
create table if not exists public.activity_registrations (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null,
  phone text,
  role_preference text not null default 'volunteer',
  status text not null default 'registered' check (status in ('registered', 'attended', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (activity_id, email)
);

-- 7. Documented Waste Collection Records
create table if not exists public.waste_records (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid references public.activities(id) on delete set null,
  recorded_date date not null,
  location text not null,
  wet_waste_kg numeric(8,2) not null default 0 check (wet_waste_kg >= 0),
  dry_waste_kg numeric(8,2) not null default 0 check (dry_waste_kg >= 0),
  plastic_waste_kg numeric(8,2) not null default 0 check (plastic_waste_kg >= 0),
  ewaste_kg numeric(8,2) not null default 0 check (ewaste_kg >= 0),
  hazardous_kg numeric(8,2) not null default 0 check (hazardous_kg >= 0),
  notes text,
  recorded_by uuid references public.profiles(id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 8. Awareness Articles
create table if not exists public.awareness_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('water_conservation', 'waste_segregation', 'plastic_reduction', 'recycling')),
  summary text not null,
  content text not null,
  reading_time_minutes integer not null check (reading_time_minutes > 0),
  author text not null,
  image_url text,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 9. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null,
  subject text not null check (char_length(trim(subject)) >= 3),
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'new' check (status in ('new', 'reviewed', 'responded')),
  created_at timestamptz not null default now()
);

-- Indexes for frequent queries
create index if not exists idx_reports_status on public.reports(status);
create index if not exists idx_reports_issue_type on public.reports(issue_type);
create index if not exists idx_reports_created_at on public.reports(created_at desc);
create index if not exists idx_reports_reporter_id on public.reports(reporter_id);
create index if not exists idx_reports_public_approved on public.reports(is_public_approved) where is_public_approved = true;
create index if not exists idx_report_images_report_id on public.report_images(report_id);
create index if not exists idx_report_history_report_id on public.report_status_history(report_id, created_at desc);
create index if not exists idx_activities_event_date on public.activities(event_date);
create index if not exists idx_activities_status on public.activities(status);
create index if not exists idx_registrations_activity_id on public.activity_registrations(activity_id);
create index if not exists idx_waste_records_date on public.waste_records(recorded_date desc);
create index if not exists idx_articles_category on public.awareness_articles(category) where is_published = true;

-- Updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_reports_updated_at on public.reports;
create trigger set_reports_updated_at
  before update on public.reports
  for each row execute function public.handle_updated_at();

drop trigger if exists set_activities_updated_at on public.activities;
create trigger set_activities_updated_at
  before update on public.activities
  for each row execute function public.handle_updated_at();

-- Auto-create profile on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    case
      when (new.raw_user_meta_data ->> 'role') in ('citizen', 'volunteer')
        then new.raw_user_meta_data ->> 'role'
      else 'citizen'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Sanitized Public View (strips private reporter contact fields)
create or replace view public.public_reports as
select
  id,
  reference_code,
  issue_type,
  category,
  water_body_type,
  location_name,
  landmark,
  latitude,
  longitude,
  description,
  observed_date,
  status,
  assigned_to,
  is_demo,
  created_at,
  updated_at
from public.reports
where is_public_approved = true;
