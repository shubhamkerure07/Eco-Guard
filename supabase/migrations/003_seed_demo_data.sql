-- ECOGUARD Community Environmental Management System
-- Migration 003: Optional Demonstration Seed Data (marked is_demo = true)

insert into public.activities (
  title, slug, category, description, event_date, location, organizer, capacity, status, is_demo
) values
(
  'Mula Riverbank Shoreline Cleanup (Demo)',
  'mula-riverbank-shoreline-cleanup-demo',
  'cleanup_drive',
  'Demonstration cleanup activity focusing on removing macro-plastics and segregating dry recyclables along a 600-meter urban riparian stretch.',
  now() + interval '10 days',
  'Bund Garden Bridge East Bank (Demonstration Site)',
  'ECOGUARD Demo NSS Coordinator Group',
  45,
  'published',
  true
),
(
  'Pashan Lake Shoreline Restoration & Native Planting (Demo)',
  'pashan-lake-shoreline-restoration-demo',
  'lake_restoration',
  'Demonstration community workshop covering riparian buffer planting, silt observation, and citizen wetland stewardship.',
  now() + interval '17 days',
  'Pashan Lake North Trail (Demonstration Site)',
  'ECOGUARD Demo Water Stewardship Team',
  35,
  'published',
  true
),
(
  'Household Wet & Dry Waste Segregation Clinic (Demo)',
  'household-waste-segregation-clinic-demo',
  'waste_workshop',
  'Demonstration training session for residential volunteers on two-bin segregation, aerobic home composting, and safe e-waste drop-off channels.',
  now() + interval '24 days',
  'Civic Ward Community Hall (Demonstration Site)',
  'ECOGUARD Demo Waste Literacy Team',
  60,
  'published',
  true
)
on conflict (slug) do nothing;
