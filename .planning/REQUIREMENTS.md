# ECOGUARD Requirements (Milestones 1 & 2)

- **REQ-01..12**: Milestone 1 core reporting wizard, Leaflet map, segregation selector, Supabase schema, auth, and admin triage (Complete).
- **REQ-13 (Expanded Navigation & UX Primitives)**: Persistent navigation with logical groupings, breadcrumbs, toast notifications, confirmation dialogs, loading skeletons, empty/error states.
- **REQ-14 (Comprehensive About Experience)**: All 10 editorial sections + exact Mission, Vision, and 6 Core Values (`Integrity`, `Environmental Responsibility`, `Community Participation`, `Transparency`, `Accountability`, `Collaboration`) with no unverified institutional claims.
- **REQ-15 (Environmental Calculator Centre `/calculators`)**: Waste Impact Calculator + Household Water Usage Calculator with transparent formulas, reset/edit, and downloadable summary report.
- **REQ-16 (Community Projects `/projects`, `/projects/:slug`)**: 7 categories, Planned/Ongoing/Completed status tracking, timeline, objectives, progress %, participation details, and before-and-after evidence.
- **REQ-17 (Events Platform `/events`)**: Upcoming & past events, search, category/date/format filters, event detail modal/view, volunteer registration, confirmation, and user cancellation.
- **REQ-18 (Partners & Collaboration `/partners`)**: 6 partner categories, prospective/sample labeling, partnership inquiry submission, admin approval gate.
- **REQ-19 (News & Community Stories `/news`, `/news/:slug`)**: Featured story, category filters, search, detail view with author & publication date, related articles, admin publish/edit/archive.
- **REQ-20 (FAQ & Legal Pages `/faq`, `/privacy`, `/terms`, `/reporting-guidelines`, `/data-policy`)**: Searchable accordion FAQ across 7 categories + original Indian civic-tech policies.
- **REQ-21 (Advanced Public Impact Dashboard)**: Filterable by date, issue category, location, and status with monthly trends and transparent data labelling.
- **REQ-22 (User Portal & Standalone Tracking)**: `/profile`, `/my-reports`, `/my-activities`, `/track-report`.
- **REQ-23 (Admin CMS & Expansion)**: `/admin/projects`, `/admin/events`, `/admin/partners`, `/admin/users`, `/admin/content` backed by SQL migration `004_milestone2_expansion.sql` and RLS policies.
