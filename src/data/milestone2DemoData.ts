import type {
  CommunityProject,
  FaqItem,
  NewsArticle,
  PartnerEntry,
} from '@/types';

export const DEMO_PROJECTS: CommunityProject[] = [
  {
    id: 'proj-demo-1',
    slug: 'pashan-lake-shoreline-awareness-demo',
    title: 'Pashan Lake Shoreline Buffer & Runoff Awareness (Demo)',
    category: 'lake_restoration',
    status: 'ongoing',
    description:
      'Demonstration watershed stewardship initiative monitoring stormwater entry points along the northern lake trail, clearing windblown plastic wrappers, and educating morning walkers on household runoff prevention.',
    location: 'Pashan Lake North Trail & Viewing Deck (Demo Site)',
    timeline: 'Oct 2026 – Feb 2027 (Demonstration Schedule)',
    organizer: 'ECOGUARD Demo Water Stewardship Circle',
    objectives: [
      'Map 6 primary roadside stormwater culverts entering the northern shore.',
      'Conduct bi-weekly shoreline plastic litter audits with student volunteers.',
      'Install clearly marked citizen observation QR/reference signage (planned).',
    ],
    progress_percent: 62,
    progress_summary:
      'Completed baseline shoreline walk and two weekend litter-clearance rounds; ongoing monitoring of post-rain debris accumulation.',
    participation_info:
      'Open to student volunteers and neighborhood walkers every second Sunday at 7:30 AM. Register via the Events page.',
    image_url: '/images/lake-restoration.jpg',
    before_image_url: '/images/water-pollution.jpg',
    before_caption: 'Sample pre-cleanup culvert accumulation documented during baseline survey (Demo)',
    after_image_url: '/images/lake-restoration.jpg',
    after_caption: 'Sample cleared shoreline buffer with sapling planting observation (Demo)',
    is_demo: true,
    created_at: '2026-10-05T09:00:00Z',
  },
  {
    id: 'proj-demo-2',
    slug: 'sangamwadi-river-plastic-interception-demo',
    title: 'Mula Riverbank Plastic Interception & Sorting Drive (Demo)',
    category: 'river_cleanup',
    status: 'completed',
    description:
      'Demonstration river-edge cleanup campaign removing macro-plastics along a 600-meter urban embankment and routing dry polymers separately from wet organic debris.',
    location: 'Mula Riverbank — Sangamwadi Bridge East (Demo Site)',
    timeline: 'Sep 2026 – Nov 2026 (Completed Demo Cycle)',
    organizer: 'ECOGUARD Demo NSS Unit 04',
    objectives: [
      'Clear stranded single-use bottles and films before monsoon recession.',
      'Weigh and log separated dry recyclables vs. reject streams.',
      'Share storm-drain findings with local volunteer coordinators.',
    ],
    progress_percent: 100,
    progress_summary:
      'Completed three scheduled cleanups across September–November with 136 kg of sorted dry, plastic, and organic material logged in demonstration waste records.',
    participation_info:
      'Cycle completed; follow-up monitoring remains visible on the Community Map.',
    image_url: '/images/plastic-cleanup.jpg',
    before_image_url: '/images/water-pollution.jpg',
    before_caption: 'Before: Floating PET bottles and urban runoff along stone embankment (Demo)',
    after_image_url: '/images/hero-watershed.jpg',
    after_caption: 'After: Cleared embankment with morning volunteer inspection (Demo)',
    is_demo: true,
    created_at: '2026-09-02T08:00:00Z',
  },
  {
    id: 'proj-demo-3',
    slug: 'ward-12-two-bin-segregation-rollout-demo',
    title: 'Ward 12 Household Two-Bin Segregation Campaign (Demo)',
    category: 'waste_segregation',
    status: 'ongoing',
    description:
      'Door-to-door student volunteer outreach and clinic sessions demonstrating wet vs. dry source separation and safe domestic hazardous wrapping.',
    location: 'Ward 12 Residential Lanes & Community Courtyard (Demo Site)',
    timeline: 'Nov 2026 – Mar 2027 (Demonstration Schedule)',
    organizer: 'ECOGUARD Demo Waste Literacy Team',
    objectives: [
      'Distribute visual 5-stream sorting reference sheets to 150 households.',
      'Host monthly interactive segregation clinics with hands-on bin demos.',
      'Track contamination reduction at neighborhood collection kiosks.',
    ],
    progress_percent: 45,
    progress_summary:
      'Two clinics held with demonstration sorting tables; preparing neighborhood e-waste drop-off notice.',
    participation_info:
      'Volunteers interested in household outreach can sign up under Waste Segregation workshops on /events.',
    image_url: '/images/waste-segregation.jpg',
    before_image_url: null,
    after_image_url: null,
    is_demo: true,
    created_at: '2026-11-01T10:00:00Z',
  },
  {
    id: 'proj-demo-4',
    slug: 'campus-aerobic-leaf-composting-demo',
    title: 'Campus Leaf-Litter Aerobic Composting Bays (Demo)',
    category: 'community_composting',
    status: 'planned',
    description:
      'Planned campus demonstration installing slatted timber aerobic compost bays so dry fallen leaves are composted rather than burned outdoors.',
    location: 'Campus Botanical Corner (Planned Demo Site)',
    timeline: 'Jan 2027 – Apr 2027 (Planned)',
    organizer: 'ECOGUARD Demo Campus Green Cell',
    objectives: [
      'Construct three aerated 1m x 1m timber compost bays.',
      'Balance canteen wet vegetable peels with dry campus leaf litter.',
      'Measure compost maturity after 60 days for campus garden beds.',
    ],
    progress_percent: 15,
    progress_summary:
      'Site layout and volunteer roster drafted; timber bay construction scheduled for January.',
    participation_info:
      'Orientation open for NSS student volunteers via the Events calendar.',
    image_url: '/images/composting-workshop.jpg',
    before_image_url: null,
    after_image_url: null,
    is_demo: true,
    created_at: '2026-11-28T11:00:00Z',
  },
];

export const DEMO_PARTNERS: PartnerEntry[] = [
  {
    id: 'part-demo-1',
    name: 'Campus NSS Environmental Cell (Sample / Prospective)',
    category: 'nss_unit',
    description:
      'Prospective student volunteer unit mobilizing weekend riverbank audits, campus waste-literacy clinics, and field observation verification.',
    location: 'University Campus Precinct (Demo)',
    contact_reference: 'Pending official coordinator confirmation',
    status: 'prospective',
    is_demo: true,
    created_at: '2026-10-01T09:00:00Z',
  },
  {
    id: 'part-demo-2',
    name: 'Local Engineering & Science College Eco-Club (Sample / Prospective)',
    category: 'educational_institution',
    description:
      'Prospective academic collaborator supporting student awareness seminars, water literacy workshops, and citizen science orientation.',
    location: 'Academic Corridor Ward (Demo)',
    contact_reference: 'Pending faculty advisor sign-off',
    status: 'prospective',
    is_demo: true,
    created_at: '2026-10-10T09:00:00Z',
  },
  {
    id: 'part-demo-3',
    name: 'Authorized Regional Dry-Waste & E-Waste MRF (Sample / Prospective)',
    category: 'recycling_organization',
    description:
      'Prospective formal material recovery collaborator accepting clean segregated PET, HDPE, paperboard, and taped lithium batteries.',
    location: 'Industrial Recovery Zone (Demo)',
    contact_reference: 'Partnership inquiry workflow active',
    status: 'prospective',
    is_demo: true,
    created_at: '2026-10-15T09:00:00Z',
  },
  {
    id: 'part-demo-4',
    name: 'Watershed Citizen Walkers Forum (Sample / Prospective)',
    category: 'community_group',
    description:
      'Prospective neighborhood resident group sharing morning shoreline observations and organizing local clean-drain awareness walks.',
    location: 'Lakeside Neighborhood (Demo)',
    contact_reference: 'Pending admin verification',
    status: 'prospective',
    is_demo: true,
    created_at: '2026-11-01T09:00:00Z',
  },
  {
    id: 'part-demo-5',
    name: 'Civic Stormwater & Sanitation Desk (Sample / Prospective)',
    category: 'government_municipal',
    description:
      'Prospective municipal liaison slot for escalating verified illegal dumping hotspots and blocked stormwater outfalls.',
    location: 'Municipal Ward Office (Demo)',
    contact_reference: 'Not yet an active official integration',
    status: 'prospective',
    is_demo: true,
    created_at: '2026-11-05T09:00:00Z',
  },
  {
    id: 'part-demo-6',
    name: 'Urban Wetland Conservation Trust (Sample / Prospective)',
    category: 'environmental_ngo',
    description:
      'Prospective non-profit partner guiding native riparian reed selection and citizen biodiversity observation training.',
    location: 'City Watershed Network (Demo)',
    contact_reference: 'Prospective demonstration entry',
    status: 'prospective',
    is_demo: true,
    created_at: '2026-11-10T09:00:00Z',
  },
];

export const DEMO_NEWS: NewsArticle[] = [
  {
    id: 'news-demo-1',
    slug: 'why-storm-drain-observations-matter-before-monsoon',
    title: 'Why Mapping Blocked Storm Drains Early Protects Urban Lakes (Demo Brief)',
    category: 'water_protection_tips',
    summary:
      'Roadside storm grates carry street plastic and detergent wash-water directly into freshwater lakes. Early citizen mapping allows targeted clearance before rain flushes debris downstream.',
    content: [
      'During dry months, discarded wrappers, dry leaves, and street silt accumulate quietly inside roadside stormwater inlets. Unlike sanitary sewer lines, stormwater channels in most wards discharge directly into local streams, canals, or lakes.',
      'By logging photographic observations with accurate landmark descriptions on ECOGUARD, resident walkers and NSS student volunteers can highlight high-accumulation drains before seasonal showers sweep plastics into open water.',
      'Note: This is a demonstration educational brief authored by the ECOGUARD project team to illustrate how community updates appear once published.',
    ],
    author: 'ECOGUARD Editorial Team (Demo)',
    image_url: '/images/water-pollution.jpg',
    is_featured: true,
    status: 'published',
    is_demo: true,
    published_at: '2026-11-28',
  },
  {
    id: 'news-demo-2',
    slug: 'sample-cleanup-summary-lake-access-lane',
    title: 'Sample Cleanup Story: Clearing 42 kg of Dry Recyclables Near Lake Access Lane (Demo)',
    category: 'cleanup_stories',
    summary:
      'Demonstration post-action story illustrating how verified report EG-2026-1042 transitioned from citizen submission to sorted cleanup resolution.',
    content: [
      'Following a sample citizen report documenting unsegregated packaging near the northern lake access trench, student volunteers conducted a demonstration weekend audit.',
      'Instead of bagging mixed garbage together, volunteers sorted dry PET bottles and flattened cardboard separately from wet organic trimmings, preventing contamination of recoverable polymers.',
      'Once cleared, the report status was updated to Resolved with a documented status timeline entry visible to the community.',
    ],
    author: 'ECOGUARD NSS Documentation Desk (Demo)',
    image_url: '/images/plastic-cleanup.jpg',
    is_featured: false,
    status: 'published',
    is_demo: true,
    published_at: '2026-11-30',
  },
  {
    id: 'news-demo-3',
    slug: 'two-bin-household-segregation-checklist',
    title: 'A Practical 5-Minute Household Waste Segregation Checklist (Demo Guide)',
    category: 'waste_management_guides',
    summary:
      'Simple habits—draining kitchen scraps, rinsing milk pouches along one seam, and boxing e-waste separately—dramatically improve material recovery.',
    content: [
      'Effective waste management does not require five expensive bins in a small apartment. Start with two clearly marked containers: one ventilated bin for wet kitchen waste and one dry bag or crate for clean paper, metal, glass, and rigid plastics.',
      'Keep a small cardboard shoebox on a shelf for dead AA cells, old phone chargers, and broken cables so lithium batteries never enter regular compactor trucks.',
      'Wrap sanitary waste securely in newspaper marked with a clear red dot to protect municipal collection staff.',
    ],
    author: 'ECOGUARD Waste Literacy Team (Demo)',
    image_url: '/images/waste-segregation.jpg',
    is_featured: false,
    status: 'published',
    is_demo: true,
    published_at: '2026-11-20',
  },
  {
    id: 'news-demo-4',
    slug: 'project-update-pashan-shoreline-survey',
    title: 'Project Update: Baseline Culvert Walk Completed for Shoreline Buffer Initiative (Demo)',
    category: 'project_updates',
    summary:
      'Demonstration update summarizing initial culvert mapping and volunteer scheduling for the lake shoreline awareness project.',
    content: [
      'The demonstration water stewardship group walked the 1.2 km northern trail to note six stormwater inflow points and existing waste bin placement.',
      'Findings are used purely as demonstration planning context and are open for student volunteers to review on the Community Projects page.',
    ],
    author: 'ECOGUARD Water Circle (Demo)',
    image_url: '/images/lake-restoration.jpg',
    is_featured: false,
    status: 'published',
    is_demo: true,
    published_at: '2026-11-15',
  },
  {
    id: 'news-demo-5',
    slug: 'understanding-citizen-science-vs-lab-testing',
    title: 'Understanding Citizen Observation vs. Certified Water Quality Testing',
    category: 'environmental_news',
    summary:
      'Why civic platforms separate visual pollution observations from laboratory chemical or microbial verification.',
    content: [
      'A photograph of river foam or discolored drainage provides valuable geographic evidence of an anomaly, helping teams respond faster.',
      'However, determining biological oxygen demand (BOD), heavy metals, or fecal coliform counts requires calibrated laboratory instruments and accredited sampling protocols.',
      'ECOGUARD strictly labels user entries as citizen observations pending coordinator review—never as confirmed lab diagnoses.',
    ],
    author: 'ECOGUARD Hydrology Review Panel',
    image_url: '/images/hero-watershed.jpg',
    is_featured: false,
    status: 'published',
    is_demo: true,
    published_at: '2026-11-08',
  },
];

export const DEMO_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'general',
    question: 'What is ECOGUARD and who operates it?',
    answer:
      'ECOGUARD is a community environmental management web platform built as an NSS (National Service Scheme) student civic-technology project. It supports citizen environmental reporting, waste segregation education, volunteer event coordination, and transparent impact tracking. It is not an official government agency unless formally deployed by an institutional authority.',
    related_path: '/about',
    related_label: 'Read About ECOGUARD',
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'faq-2',
    category: 'general',
    question: 'Why do some numbers and events say "Demonstration Mode" or "(Demo)"?',
    answer:
      'When Supabase environment credentials are not connected, ECOGUARD runs in Demonstration Mode using clearly labeled sample records persisted locally in your browser. This ensures visitors and evaluators can test every feature honestly without presenting sample metrics as real-world municipal data.',
    related_path: '/data-policy',
    related_label: 'Read Data Policy',
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'faq-3',
    category: 'water_pollution',
    question: 'Does submitting a water pollution report count as a scientific water quality test?',
    answer:
      'No. Citizen submissions document visual observations (such as floating plastics, foam, or suspected discharge pipes) to prioritize field inspection. Confirming chemical or microbiological contamination requires formal laboratory sampling by authorized agencies.',
    related_path: '/water',
    related_label: 'Explore Water Hub',
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'faq-4',
    category: 'waste_management',
    question: 'How do I know which bin an everyday item belongs in?',
    answer:
      'Use the interactive Waste Segregation Selector on our Waste Management page or calculate your household waste breakdown in the Calculator Centre. You can search specific items like lithium batteries, greasy cardboard, or milk pouches to check bin color, recycling suitability, and safety rules.',
    related_path: '/waste',
    related_label: 'Open Segregation Selector',
    sort_order: 4,
    is_published: true,
  },
  {
    id: 'faq-5',
    category: 'reporting_issues',
    question: 'How can I track an issue after submitting it?',
    answer:
      'After finishing Step 5 of the reporting wizard, you receive a unique reference code such as EG-2026-1041. Enter that code on /track-report or on the right panel of /report-issue, or sign in and open /my-reports to see your complete verification timeline.',
    related_path: '/track-report',
    related_label: 'Track a Report',
    sort_order: 5,
    is_published: true,
  },
  {
    id: 'faq-6',
    category: 'reporting_issues',
    question: 'What safety rules should I follow when photographing a site?',
    answer:
      'Never trespass onto private or restricted property, never step into unstable riverbanks or polluted water, avoid photographing identifiable faces or license plates without permission, and never touch suspected chemical drums, medical waste, or sharp hazards.',
    related_path: '/reporting-guidelines',
    related_label: 'Read Reporting Guidelines',
    sort_order: 6,
    is_published: true,
  },
  {
    id: 'faq-7',
    category: 'user_accounts',
    question: 'Do I need an account to report an environmental issue?',
    answer:
      'No—citizens can submit observations directly without signing in. Creating an account lets you manage your profile, view all reports you submitted under My Reports, and track or cancel your volunteer event registrations under My Activities.',
    related_path: '/register',
    related_label: 'Create an Account',
    sort_order: 7,
    is_published: true,
  },
  {
    id: 'faq-8',
    category: 'volunteers',
    question: 'How can I join or cancel a volunteer event registration?',
    answer:
      'Browse upcoming drives and workshops on /events, open any event detail modal, and submit your registration. Signed-in users can also view and cancel their active registrations cleanly from /my-activities.',
    related_path: '/events',
    related_label: 'Browse Upcoming Events',
    sort_order: 8,
    is_published: true,
  },
  {
    id: 'faq-9',
    category: 'privacy',
    question: 'Is my name, email, or phone number shown publicly on the Community Map?',
    answer:
      'No. Public views read only sanitized report attributes (location, coordinates, category, description, and verification status). Optional contact information is visible only to authorized coordinators reviewing reports.',
    related_path: '/privacy',
    related_label: 'Read Privacy Policy',
    sort_order: 9,
    is_published: true,
  },
];
