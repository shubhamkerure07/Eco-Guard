# ECOGUARD Roadmap (Milestone 2)

## Phase 7: Foundation, Schema Migration 004 & UX Primitives
- Add SQL migration `004_milestone2_expansion.sql` (`projects`, `partners`, `partnership_inquiries`, `news_articles`, `faqs`, `activities` format extension) with RLS
- Extend TypeScript types, formatter helpers, educational/demo datasets, and `dataService.ts`
- Add `ToastContext`, `ConfirmDialog`, `Breadcrumbs`, `Skeleton` UI primitives

## Phase 8: Expanded About, Calculator Centre, Legal Pages & FAQ
- Expand `/about` with all 10 required sections, exact Mission/Vision/Values, and Future Goals
- Build `/calculators` (Waste Impact Calculator + Household Water Usage Calculator + downloadable report)
- Build `/faq` and `/privacy`, `/terms`, `/reporting-guidelines`, `/data-policy`

## Phase 9: Projects, Events, Partners, News & Public Impact Dashboard
- Build `/projects` & `/projects/:slug`
- Build `/events` (upcoming/past, search, category/date/format filters, registration & cancellation)
- Build `/partners` (directory + partnership inquiry form)
- Build `/news` & `/news/:slug`
- Build filterable Advanced Public Environmental Impact Dashboard on `/`

## Phase 10: User Portal (`/profile`, `/my-reports`, `/my-activities`, `/track-report`) & Navigation
- Implement user portal pages with profile editing and registration cancellation
- Update `PublicLayout` navigation & footer cleanly across all public, user, and transparency routes

## Phase 11: Admin CMS & Management Routes
- Build `/admin/projects`, `/admin/events`, `/admin/partners`, `/admin/users`, `/admin/content`
- Update `AdminLayout` sidebar & `App.tsx` routes

## Phase 12: QA Verification & Documentation
- `tsc -b && vite build` check
- Live browser verification across new public, user, legal, and admin routes (desktop & mobile)
- Update `DEVELOPMENT.md`, `README.md`, `.planning/STATE.md`
