# ECOGUARD — Community Environmental Management System

## Vision
ECOGUARD is a civic-tech platform built for an NSS (National Service Scheme) community environmental initiative. It empowers citizens, student volunteers, and municipal/NSS coordinators to document water pollution incidents, practice verified waste segregation, participate in local environmental restoration drives, and track verified remediation outcomes.

## Target Users
- **Citizens**: Report water pollution or illegal waste dumping with geolocation and photo evidence; track report status; learn waste segregation and conservation.
- **Volunteers (NSS & Community)**: Register for cleanup drives, lake restoration campaigns, and workshops; assist in field verification.
- **Administrators / Coordinators**: Verify incoming reports, reject duplicates/unverified claims with documented reasons, assign field actions, maintain audit status histories, manage activities, and export analytics.

## Core Design & Engineering Constraints
- **Visual Identity**: Editorial civic-tech (Deep forest `#173D32`, Primary green `#32745A`, Sage `#A9BFA7`, Warm background `#F6F5EF`, Dark text `#202923`, Water blue `#4B9EB4`, Warning `#D49A42`). Sharp editorial surfaces, tabular numerals, `Manrope` / `Plus Jakarta Sans` headings + `Inter` body, Lucide icons only (no emoji UI icons).
- **Truthfulness & Scientific Integrity**: Never present unverified user submissions as scientifically confirmed contamination. Never fabricate real-world events or official NSS endorsements. Clearly label demonstration mode and sample data whenever Supabase credentials are absent.
- **Strict Multi-Page Architecture**: React Router with dedicated layouts for Public, Auth, and Admin shells.
- **Backend & Security**: Normalized Supabase PostgreSQL schema with strict Row Level Security (RLS), validated file uploads, no frontend service-role keys, and a transparent, clearly labelled Demonstration Mode fallback backed by local persistence when `.env` credentials are not configured.
