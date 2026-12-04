# ECOGUARD — Community Environmental Management System

ECOGUARD is a multi-page civic environmental technology platform built as an NSS (National Service Scheme) social-impact project focused on water pollution observation, source waste segregation, community mapping, and volunteer coordination.

## Key Features
- **Public Multi-Page Platform**:
  - `/` — Editorial homepage with live-computed impact ledger, interactive 4-stage workflow, featured activities, and knowledge highlights
  - `/water-pollution` — Contamination pathway guide, scientific observation disclaimer, reported locations, and dedicated water report intake
  - `/waste-management` — 5-stream segregation guide, realistic recycling expectations, composting guide, and interactive Waste Segregation Selector
  - `/report-issue` — 5-step reporting wizard (issue type, location/geolocation, details, validated image upload, review) + reference tracking timeline
  - `/community-map` — Leaflet + OpenStreetMap geospatial map with color-coded markers (blue water, orange waste, green resolved), filters, and detail panel
  - `/community-activities` — Filterable volunteer drives with capacity bars and modal registration
  - `/awareness` — Searchable environmental library + 7-question interactive quiz with score & explanations
  - `/about` & `/contact` — NSS initiative context and validated contact form
- **Authentication & RBAC (`/login`, `/register`)**:
  - Supabase Auth integration with Citizen, Volunteer, and Administrator roles
  - Transparent **Demonstration Mode** when Supabase credentials are not configured
- **Admin Operations Shell (`/admin/*`)**:
  - `/admin` — Live computed KPIs and 4 Recharts visualizations
  - `/admin/reports` — Search, filter, inspect photos/coordinates, verify, reject with mandatory reason, assign teams, and view status history
  - `/admin/activities` — Create, edit, publish, cancel drives and view volunteer rosters
  - `/admin/volunteers` — Directory of profiles and contact desk inquiries
  - `/admin/analytics` — Date & category filtering, visualizations, and CSV export
  - `/admin/settings` — Backend connection diagnostics and demo reset controls

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Demonstration Mode vs. Live Supabase Mode
- **Demonstration Mode (Default out of the box)**: When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not configured, ECOGUARD runs in an explicitly labelled Demonstration Mode backed by `localStorage` and clearly tagged `(Demo)` sample records so every workflow—reporting, map plotting, activity registration, and admin verification—works end-to-end without fabricating live municipal claims.
- **Live Supabase Mode**:
  1. Create a Supabase project and run the SQL scripts in `supabase/migrations/` (`001_initial_schema.sql`, `002_rls_and_storage.sql`, and optionally `003_seed_demo_data.sql`).
  2. Copy `.env.example` to `.env.local` and configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
  3. Never place a `service_role` key in frontend environment files.
  4. Promote an admin account in SQL Editor:
     ```sql
     update public.profiles set role = 'admin' where email = 'your-admin@example.org';
     ```

## Deployment
Deploy the `dist/` output from `npm run build` to Vercel, Netlify, or Cloudflare Pages with SPA fallback routing (`/* -> /index.html`) and your `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` environment variables configured.

## Testing Checklist
- [ ] All public routes (`/`, `/water-pollution`, `/waste-management`, `/report-issue`, `/community-map`, `/community-activities`, `/awareness`, `/about`, `/contact`) load cleanly on desktop & mobile viewports without horizontal overflow
- [ ] Multi-step reporting wizard validates inputs, previews/validates image size & type, generates `EG-YYYY-XXXX`, and persists to tracker
- [ ] Waste segregation selector searches and filters all 5 streams
- [ ] Leaflet map plots coordinates accurately and filters by category and status
- [ ] Awareness quiz scores answers, displays explanations, and restarts cleanly
- [ ] Admin routes require `admin` role and enforce rejection-reason validation, status history logging, activity CRUD, and CSV export
