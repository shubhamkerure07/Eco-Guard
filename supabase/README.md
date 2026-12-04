# ECOGUARD Supabase Setup Guide

## 1. Create a Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** and run the migrations in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_and_storage.sql`
   3. *(Optional for staging)* `supabase/migrations/003_seed_demo_data.sql`
   4. `supabase/migrations/004_milestone2_expansion.sql`

## 2. Configure Environment Variables
1. Copy `.env.example` to `.env.local` in the project root.
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings → API**.
3. **Never** put `service_role` keys in `.env.local` or any `VITE_*` variable.

## 3. Promote an Administrator Account
By default, new registrations via `/register` are assigned the `citizen` or `volunteer` role (enforced by the `handle_new_user()` trigger). To grant administrator privileges to an account:
```sql
update public.profiles
set role = 'admin'
where email = 'coordinator@example.org';
```

## 4. Storage Security Notes
The `report-evidence` bucket enforces:
- Maximum file size: **5 MB** (`5242880` bytes)
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`
- Private access by default (admins and the uploading owner can read objects; public report views only expose sanitized metadata unless explicitly signed/approved).
