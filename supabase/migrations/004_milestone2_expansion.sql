-- ECOGUARD Community Environmental Management System
-- Migration 004: Milestone 2 Expansion (Projects, Partners, Inquiries, News, FAQs, Event Format & User Self-Cancellation)

-- 1. Extend activities with event_format and past_summary
alter table public.activities
  add column if not exists event_format text not null default 'in_person'
    check (event_format in ('in_person', 'online', 'hybrid')),
  add column if not exists past_summary text;

-- Allow users to update their own profile fields cleanly (already covered) and cancel own activity registration
drop policy if exists "Users can cancel own registration; admins manage all" on public.activity_registrations;
create policy "Users can cancel own registration; admins manage all"
  on public.activity_registrations for update
  using ((auth.uid() is not null and user_id = auth.uid()) or public.is_admin())
  with check (
    public.is_admin()
    or (auth.uid() is not null and user_id = auth.uid() and status in ('registered', 'cancelled'))
  );

-- 2. Community Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(trim(title)) >= 4),
  category text not null check (category in (
    'lake_restoration',
    'river_cleanup',
    'plastic_reduction',
    'waste_segregation',
    'community_composting',
    'water_conservation',
    'environmental_education'
  )),
  status text not null default 'planned' check (status in ('planned', 'ongoing', 'completed')),
  description text not null,
  location text not null,
  timeline text not null,
  organizer text not null,
  objectives jsonb not null default '[]'::jsonb,
  progress_percent integer not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  progress_summary text not null default '',
  participation_info text not null default '',
  image_url text,
  before_image_url text,
  before_caption text,
  after_image_url text,
  after_caption text,
  is_demo boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status on public.projects(status);
create index if not exists idx_projects_category on public.projects(category);

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

alter table public.projects enable row level security;

create policy "Public can read community projects"
  on public.projects for select
  using (true);

create policy "Only admins can manage community projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Partners Directory (Admin approval required before public official listing)
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  category text not null check (category in (
    'educational_institution',
    'nss_unit',
    'environmental_ngo',
    'recycling_organization',
    'community_group',
    'government_municipal'
  )),
  description text not null,
  location text not null,
  contact_reference text,
  status text not null default 'prospective' check (status in ('prospective', 'approved', 'declined')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_partners_updated_at on public.partners;
create trigger set_partners_updated_at
  before update on public.partners
  for each row execute function public.handle_updated_at();

alter table public.partners enable row level security;

create policy "Public can read approved or prospective demo partners"
  on public.partners for select
  using (status in ('approved', 'prospective') or public.is_admin());

create policy "Only admins can manage partners"
  on public.partners for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Partnership Inquiries
create table if not exists public.partnership_inquiries (
  id uuid primary key default gen_random_uuid(),
  organization_name text not null check (char_length(trim(organization_name)) >= 2),
  contact_person text not null check (char_length(trim(contact_person)) >= 2),
  email text not null,
  organization_type text not null check (organization_type in (
    'educational_institution',
    'nss_unit',
    'environmental_ngo',
    'recycling_organization',
    'community_group',
    'government_municipal'
  )),
  proposed_collaboration text not null,
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.partnership_inquiries enable row level security;

create policy "Anyone can submit a partnership inquiry"
  on public.partnership_inquiries for insert
  with check (status = 'pending');

create policy "Only admins can read or review partnership inquiries"
  on public.partnership_inquiries for select
  using (public.is_admin());

create policy "Only admins can update partnership inquiries"
  on public.partnership_inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

-- 5. News & Community Stories
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(trim(title)) >= 5),
  category text not null check (category in (
    'environmental_news',
    'cleanup_stories',
    'project_updates',
    'educational_articles',
    'water_protection_tips',
    'waste_management_guides'
  )),
  summary text not null,
  content jsonb not null default '[]'::jsonb,
  author text not null,
  image_url text,
  is_featured boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft', 'archived')),
  is_demo boolean not null default false,
  published_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_status_category on public.news_articles(status, category);

drop trigger if exists set_news_updated_at on public.news_articles;
create trigger set_news_updated_at
  before update on public.news_articles
  for each row execute function public.handle_updated_at();

alter table public.news_articles enable row level security;

create policy "Public can read published news articles"
  on public.news_articles for select
  using (status = 'published' or public.is_admin());

create policy "Only admins can manage news articles"
  on public.news_articles for all
  using (public.is_admin())
  with check (public.is_admin());

-- 6. FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'general',
    'water_pollution',
    'waste_management',
    'reporting_issues',
    'user_accounts',
    'volunteers',
    'privacy'
  )),
  question text not null check (char_length(trim(question)) >= 5),
  answer text not null check (char_length(trim(answer)) >= 10),
  related_path text,
  related_label text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_faqs_updated_at on public.faqs;
create trigger set_faqs_updated_at
  before update on public.faqs
  for each row execute function public.handle_updated_at();

alter table public.faqs enable row level security;

create policy "Public can read published FAQs"
  on public.faqs for select
  using (is_published = true or public.is_admin());

create policy "Only admins can manage FAQs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());
