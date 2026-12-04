# ECOGUARD Development Roadmap

## Phase 1: Architecture, Design System & Route Shell
- Initialize Vite + React + TypeScript + Tailwind CSS + core libraries
- Establish design tokens (`#173D32`, `#32745A`, `#A9BFA7`, `#F6F5EF`, `#202923`, `#4B9EB4`, `#D49A42`), typography (`Manrope`, `Inter`), tabular numerals
- Build PublicLayout (sticky civic navbar, mobile drawer, footer) and AdminLayout (sidebar application shell)
- Configure React Router with lazy-loaded route pages and ErrorBoundary
- Create Supabase SQL migrations (`supabase/migrations/`) and `.env.example`

## Phase 2: Public Website & Editorial Pages
- Home page with 7 varied editorial sections & scroll reveal behavior
- Water Pollution page (educational breakdown + inline water reporting form + reported locations)
- Waste Management page (5-stream guide, composting, recycling reality check)
- About & Contact pages (NSS context, validated contact submission)

## Phase 3: Reporting Wizard, Waste Widget, Map, Activities & Awareness
- 5-step Report Issue wizard with Zod validation, geolocation permission, image preview/validation, reference tracking
- Interactive Waste Segregation Selector (search, category filter, disposal/recycling/safety panel)
- Community Map using Leaflet + OpenStreetMap with blue/orange/green markers, filters, search, detail panel
- Community Activities with detail modal and live registration persistence
- Environmental Awareness Centre with searchable library and interactive scored Quiz

## Phase 4: Supabase Integration, Auth & Security Policies
- Typed Supabase client, auth context, session persistence, login/register/password-reset UI
- Repository/service layer seamlessly bridging Supabase live mode and clearly-labelled Demonstration Mode (backed by IndexedDB/localStorage)
- Role-based route guards (`citizen`, `volunteer`, `admin`)
- Full SQL schema, RLS policies, Storage validation policies, and setup guide

## Phase 5: Admin Dashboard, Charts & Operations
- `/admin` overview with computed metrics & 4 Recharts charts
- `/admin/reports` full triage table, photo/coordinate inspection, verify/reject-with-reason, status history timeline
- `/admin/activities` create/edit/publish/cancel & registrations modal
- `/admin/volunteers` volunteer roster & activity participation
- `/admin/analytics` date/category filters, visualizations, CSV export
- `/admin/settings` environment diagnostics, demo mode controls, documentation links

## Phase 6: QA, Verification & Documentation
- TypeScript check & production Vite build verification
- Live browser verification across desktop & mobile viewports on all routes
- Interactive testing of forms, filters, map, quiz, auth, and admin workflows
- Finalize `README.md`, `DEVELOPMENT.md`, `.planning/STATE.md`
