-- ECOGUARD Community Environmental Management System
-- Migration 002: Row Level Security (RLS), Role Helpers, and Storage Bucket Policies

-- Helper function: verify current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Helper function: verify current authenticated user is organizer or admin
create or replace function public.is_volunteer_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('volunteer', 'admin')
  );
$$;

-- Enable RLS across all tables
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.report_images enable row level security;
alter table public.report_status_history enable row level security;
alter table public.activities enable row level security;
alter table public.activity_registrations enable row level security;
alter table public.waste_records enable row level security;
alter table public.awareness_articles enable row level security;
alter table public.contact_messages enable row level security;

-- PROFILES POLICIES
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update their own non-role profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin());

-- REPORTS POLICIES
-- Anyone (authenticated or anonymous citizen) can submit a new pending report
create policy "Anyone can submit a pending report"
  on public.reports for insert
  with check (
    status = 'pending'
    and is_public_approved = false
    and (reporter_id is null or reporter_id = auth.uid())
  );

-- Reporters can view their own reports; public sees approved reports; admins see all
create policy "Read approved, own, or admin reports"
  on public.reports for select
  using (
    is_public_approved = true
    or (auth.uid() is not null and reporter_id = auth.uid())
    or public.is_admin()
  );

-- Only admins can verify, reject, assign, or update report statuses
create policy "Only admins can update reports"
  on public.reports for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete reports"
  on public.reports for delete
  using (public.is_admin());

-- REPORT IMAGES POLICIES
create policy "Read images for accessible reports"
  on public.report_images for select
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_id
        and (r.is_public_approved = true or r.reporter_id = auth.uid() or public.is_admin())
    )
  );

create policy "Reporters or admins can attach report images"
  on public.report_images for insert
  with check (
    uploaded_by is null or uploaded_by = auth.uid() or public.is_admin()
  );

-- REPORT STATUS HISTORY POLICIES
create policy "Read status history for accessible reports"
  on public.report_status_history for select
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_id
        and (r.is_public_approved = true or r.reporter_id = auth.uid() or public.is_admin())
    )
  );

create policy "Only admins can insert status history"
  on public.report_status_history for insert
  with check (public.is_admin());

-- ACTIVITIES POLICIES
create policy "Public can view published activities"
  on public.activities for select
  using (status in ('published', 'completed') or public.is_admin());

create policy "Only admins can manage activities"
  on public.activities for all
  using (public.is_admin())
  with check (public.is_admin());

-- ACTIVITY REGISTRATIONS POLICIES
create policy "Anyone can register for published activities"
  on public.activity_registrations for insert
  with check (
    exists (
      select 1 from public.activities a
      where a.id = activity_id and a.status = 'published'
    )
    and (user_id is null or user_id = auth.uid())
  );

create policy "Users view own registrations; admins view all"
  on public.activity_registrations for select
  using (
    (auth.uid() is not null and user_id = auth.uid())
    or public.is_admin()
  );

create policy "Users can cancel own registration; admins manage all"
  on public.activity_registrations for update
  using ((auth.uid() is not null and user_id = auth.uid()) or public.is_admin());

-- WASTE RECORDS POLICIES
create policy "Public can read documented waste records"
  on public.waste_records for select
  using (true);

create policy "Only admins can record or edit waste logs"
  on public.waste_records for all
  using (public.is_admin())
  with check (public.is_admin());

-- AWARENESS ARTICLES POLICIES
create policy "Public can read published awareness articles"
  on public.awareness_articles for select
  using (is_published = true or public.is_admin());

create policy "Only admins can manage awareness articles"
  on public.awareness_articles for all
  using (public.is_admin())
  with check (public.is_admin());

-- CONTACT MESSAGES POLICIES
create policy "Anyone can submit a contact message"
  on public.contact_messages for insert
  with check (status = 'new');

create policy "Only admins can read or update contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Only admins can update contact messages"
  on public.contact_messages for update
  using (public.is_admin());

-- STORAGE BUCKET FOR REPORT EVIDENCE
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-evidence',
  'report-evidence',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS Policies
create policy "Authenticated or anon upload validated evidence"
  on storage.objects for insert
  with check (
    bucket_id = 'report-evidence'
    and (storage.extension(name) in ('jpg', 'jpeg', 'png', 'webp'))
  );

create policy "Admins and owners can view evidence objects"
  on storage.objects for select
  using (
    bucket_id = 'report-evidence'
    and (
      public.is_admin()
      or (auth.uid() is not null and owner = auth.uid())
    )
  );
