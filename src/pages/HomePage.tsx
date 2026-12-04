import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Calendar,
  Droplets,
  MapPin,
  Recycle,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  MotionReveal,
  ScrollWordReveal,
} from '@/components/common/MotionPrimitives';
import { PublicImpactDashboard } from '@/features/dashboard/PublicImpactDashboard';
import { dataService } from '@/services/dataService';
import type {
  CommunityActivity,
  EnvironmentalReport,
  NewsArticle,
  PartnerEntry,
  WasteCollectionRecord,
} from '@/types';
import {
  ACTIVITY_CATEGORY_LABELS,
  formatDate,
  NEWS_CATEGORY_LABELS,
  PARTNER_CATEGORY_LABELS,
} from '@/utils/formatters';

const WHAT_IS_ECOGUARD_ITEMS = [
  {
    title: 'Community-First, Purpose-Driven Ledger',
    detail:
      'Built for NSS student units and neighborhood residents to replace scattered complaints with structured water and waste observations.',
  },
  {
    title: 'Verified Coordinator Triage',
    detail:
      'Every submission receives a trackable reference code and undergoes coordinator review—never conflating visual observations with lab water tests.',
  },
  {
    title: 'Citizen Empowerment & Tools',
    detail:
      'Interactive 5-stream waste segregation selectors, household calculators, and localized cleanup events make daily action practical.',
  },
  {
    title: 'Alignment & Civic Values',
    detail:
      'Guided by integrity, transparency, accountability, and collaboration across campuses, residential wards, and recovery networks.',
  },
];

export function HomePage() {
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [wasteRecords, setWasteRecords] = useState<WasteCollectionRecord[]>([]);
  const [partners, setPartners] = useState<PartnerEntry[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      dataService.listPublicReports(),
      dataService.listActivities(),
      dataService.listWasteRecords(),
      dataService.listPartners(false),
      dataService.listNewsArticles(false),
    ])
      .then(([repData, actData, wasteData, partData, newsData]) => {
        if (!active) return;
        setReports(repData);
        setActivities(actData);
        setWasteRecords(wasteData);
        setPartners(partData);
        setNews(newsData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroStats = useMemo(() => {
    const totalReports = reports.length;
    const totalWasteKg = Math.round(
      wasteRecords.reduce(
        (sum, rec) =>
          sum +
          Number(rec.wet_waste_kg) +
          Number(rec.dry_waste_kg) +
          Number(rec.plastic_waste_kg) +
          Number(rec.ewaste_kg) +
          Number(rec.hazardous_kg),
        0,
      ),
    );
    const activeVolunteers = activities.reduce((sum, a) => sum + a.registered_count, 0);
    return { totalReports, totalWasteKg, activeVolunteers };
  }, [reports, wasteRecords, activities]);

  const upcomingEvents = useMemo(
    () => activities.filter((a) => a.status === 'published').slice(0, 3),
    [activities],
  );

  const marqueePartners = useMemo(() => [...partners, ...partners], [partners]);

  return (
    <div>
      {/* SECTION 1: FULL-VIEWPORT HERO + OVERLAPPING STICKY "WHAT IS ECOGUARD?" */}
      <section className="relative bg-[var(--hero-bg)] text-[var(--hero-fg)]">
        <div className="relative min-h-screen flex flex-col justify-between pt-24 pb-10 overflow-hidden">
          {/* Atmospheric full-bleed forest/river background */}
          <div className="absolute inset-0">
            <img
              src="/images/hero-watershed.jpg"
              alt="Volunteers conducting morning riverfront cleanup and water quality observation"
              width={1440}
              height={900}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-center opacity-55"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#020a04]/85 via-[#020a04]/60 to-[#020a04]"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center py-10">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#a9e2b0]">
                <span className="w-6 h-[1px] bg-[#60bc71]" />
                NSS Civic Environmental Platform
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.06]">
                Protect Water. Preserve Land. Act Together.
              </h1>
              <p className="text-base sm:text-lg text-[#eef4ed]/85 leading-relaxed max-w-2xl">
                ECOGUARD is an all-in-one community environmental platform built to help citizens document water pollution, calculate waste &amp; water footprints, and mobilize local cleanup drives.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/calculators"
                  className="nav-press-feedback h-12 px-8 inline-flex items-center justify-center gap-2 text-base font-medium rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90 shadow-lg"
                >
                  Try the Calculators now!
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/report-issue"
                  className="nav-press-feedback h-12 px-6 inline-flex items-center justify-center gap-2 text-sm font-medium rounded-[10px] border border-white/25 bg-white/5 text-white hover:bg-white/15 backdrop-blur-sm"
                >
                  Report an Issue
                </Link>
              </div>
            </div>
          </div>

          {/* Floating Translucent Glass Pill Bar (matching EcoSaver bottom stats bar) */}
          <div className="relative z-10 max-w-4xl mx-auto w-full px-4 sm:px-6">
            <div className="bg-[#020a04]/65 backdrop-blur-md border border-white/15 rounded-2xl sm:rounded-full px-6 py-4 shadow-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/15 text-center">
              <div className="py-2 sm:py-0 sm:px-4">
                <div className="text-xs uppercase tracking-wider text-[#aebcae]">
                  Observations Logged
                </div>
                <div className="font-serif text-2xl sm:text-3xl font-bold text-white tabular-nums mt-0.5">
                  {loading ? '—' : heroStats.totalReports}
                </div>
              </div>
              <div className="py-2 sm:py-0 sm:px-4">
                <div className="text-xs uppercase tracking-wider text-[#aebcae]">
                  Waste Documented
                </div>
                <div className="font-serif text-2xl sm:text-3xl font-bold text-[#a9e2b0] tabular-nums mt-0.5">
                  {loading ? '—' : `${heroStats.totalWasteKg} kg`}
                </div>
              </div>
              <div className="py-2 sm:py-0 sm:px-4">
                <div className="text-xs uppercase tracking-wider text-[#aebcae]">
                  Active Volunteers
                </div>
                <div className="font-serif text-2xl sm:text-3xl font-bold text-[#72adfb] tabular-nums mt-0.5">
                  {loading ? '—' : heroStats.activeVolunteers}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Overlapping "What is ECOGUARD?" Card */}
        <div className="relative z-20 bg-[#020a04] rounded-t-3xl border-t border-[#26342b]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-start">
            <MotionReveal variant="slide-left" className="md:col-span-5 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#60bc71]">
                Civic Sustainability Architecture
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight">
                What is ECOGUARD?
              </h2>
              <p className="text-sm text-[#aebcae] leading-relaxed">
                A transparent civic-tech platform uniting water protection, source waste segregation, and campus volunteer mobilization under one operational ledger.
              </p>
              <Link
                to="/about"
                className="nav-press-feedback h-10 px-6 inline-flex items-center gap-2 text-sm font-medium rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90"
              >
                Learn More
                <ArrowRight className="w-4 h-4" />
              </Link>
            </MotionReveal>

            <div className="md:col-span-7 divide-y divide-[#26342b]">
              {WHAT_IS_ECOGUARD_ITEMS.map((item, idx) => (
                <MotionReveal key={item.title} variant="fade-up" delayMs={idx * 70}>
                  <div className={idx === 0 ? 'pb-6' : 'py-6'}>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#aebcae] leading-relaxed">{item.detail}</p>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 3 FULL-VIEWPORT STICKY FEATURE CARDS (alternating --brand-green-soft & --card) */}
      <section aria-label="Core Platform Features" className="relative">
        {/* Sticky Card 1 — Calculators & Segregation */}
        <div className="min-h-[85vh] lg:h-screen lg:sticky lg:top-0 bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] border-t border-[var(--border)] flex items-center py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] opacity-85">
                <Calculator className="w-4 h-4" />
                01 · Measurement &amp; Segregation
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-tight">
                Waste &amp; Water Impact Calculators
              </h2>
              <p className="text-sm sm:text-base opacity-90 leading-relaxed max-w-xl">
                Quantify household wet, dry, plastic, and e-waste streams alongside daily domestic water usage using transparent calculation formulas—plus interactive 5-stream sorting guidance.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/calculators"
                  className="nav-press-feedback h-11 px-6 inline-flex items-center gap-2 text-sm font-semibold rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)]"
                >
                  Launch Calculators
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/waste"
                  className="h-11 px-5 inline-flex items-center text-sm font-medium rounded-[10px] border border-current/25 hover:bg-black/10"
                >
                  Waste Selector
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/images/waste-segregation.jpg"
                  alt="Organized community waste segregation station"
                  width={800}
                  height={520}
                  loading="lazy"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="p-5 grid grid-cols-3 gap-3 text-center text-xs border-t border-[var(--border)]">
                  <div>
                    <div className="text-[var(--muted-foreground)]">Streams</div>
                    <div className="font-bold text-base mt-0.5">5 Bins</div>
                  </div>
                  <div>
                    <div className="text-[var(--muted-foreground)]">Formulas</div>
                    <div className="font-bold text-base mt-0.5 text-[var(--brand-green)]">Open</div>
                  </div>
                  <div>
                    <div className="text-[var(--muted-foreground)]">Export</div>
                    <div className="font-bold text-base mt-0.5">TXT Report</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Card 2 — Water Pollution & Community Map */}
        <div className="min-h-[85vh] lg:h-screen lg:sticky lg:top-0 bg-[var(--card)] text-[var(--foreground)] border-t border-[var(--border)] flex items-center py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4b9eb4]">
                <Droplets className="w-4 h-4" />
                02 · Geospatial Monitoring
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-tight">
                Water Pollution Hub &amp; Live Map
              </h2>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed max-w-xl">
                Log river, lake, pond, canal, and storm-drain observations with coordinates and photo evidence. Inspect status transitions on our interactive Leaflet OpenStreetMap ledger.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/community-map"
                  className="nav-press-feedback h-11 px-6 inline-flex items-center gap-2 text-sm font-semibold rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)]"
                >
                  Open Community Map
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/water"
                  className="h-11 px-5 inline-flex items-center text-sm font-medium rounded-[10px] border border-[var(--border)] hover:bg-[var(--muted)]"
                >
                  Water Pollution Hub
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-[var(--background)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/images/water-pollution.jpg"
                  alt="Urban canal pollution observation"
                  width={800}
                  height={520}
                  loading="lazy"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="p-5 flex items-center justify-between text-xs border-t border-[var(--border)]">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4b9eb4]" /> Water Pin
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#d49a42]" /> Waste Pin
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#60bc71]" /> Resolved
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Card 3 — Community Projects & Field Events */}
        <div className="min-h-[85vh] lg:h-screen lg:sticky lg:top-0 bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] border-t border-[var(--border)] flex items-center py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] opacity-85">
                <Recycle className="w-4 h-4" />
                03 · Collective Restoration
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-tight">
                Projects, Cleanup Drives &amp; Field Action
              </h2>
              <p className="text-sm sm:text-base opacity-90 leading-relaxed max-w-xl">
                Join scheduled lake restoration walks, riverbank cleanups, and household segregation clinics—or inspect planned, ongoing, and completed community projects with documented evidence.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/projects"
                  className="nav-press-feedback h-11 px-6 inline-flex items-center gap-2 text-sm font-semibold rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)]"
                >
                  Explore Projects
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/events"
                  className="h-11 px-5 inline-flex items-center text-sm font-medium rounded-[10px] border border-current/25 hover:bg-black/10"
                >
                  Upcoming Events
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/images/lake-restoration.jpg"
                  alt="Community lake restoration volunteers"
                  width={800}
                  height={520}
                  loading="lazy"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="p-5 flex items-center justify-between text-xs border-t border-[var(--border)]">
                  <span>{activities.length} Community Events</span>
                  <span className="font-semibold text-[var(--brand-green)]">
                    Before &amp; After Logs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: ADVANCED PUBLIC ENVIRONMENTAL IMPACT DASHBOARD */}
      <PublicImpactDashboard
        reports={reports}
        activities={activities}
        wasteRecords={wasteRecords}
        loading={loading}
      />

      {/* SECTION 4: "OUR PARTNERS & NETWORK" INFINITE LOGO MARQUEE (EcoSaver style) */}
      <section className="py-20 bg-[var(--hero-bg)] text-white overflow-hidden border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Our Collaborators &amp; Network
          </h2>
        </div>

        <div className="relative w-full overflow-hidden py-2">
          <div className="eco-marquee-track gap-6 px-3">
            {marqueePartners.map((partner, idx) => (
              <Link
                key={`${partner.id}-${idx}`}
                to="/partners"
                className="w-72 shrink-0 bg-white text-[#132018] rounded-xl px-6 py-5 shadow-lg hover:scale-[1.02] transition-transform flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#236436]">
                    {PARTNER_CATEGORY_LABELS[partner.category]}
                  </span>
                  <div className="font-serif text-lg font-bold text-[#132018] mt-1 leading-snug">
                    {partner.name}
                  </div>
                </div>
                <div className="text-xs text-[#505f55] mt-3 flex items-center justify-between">
                  <span className="truncate">{partner.location}</span>
                  <span className="font-semibold text-[#1952af] shrink-0">View &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-[#aebcae] mt-10 px-4">
          Working together toward cleaner watersheds and zero-waste neighborhoods
        </p>
      </section>

      {/* SECTION 5: "WHY COLLABORATE WITH US?" SCROLL-ILLUMINATED NARRATIVE */}
      <ScrollWordReveal
        eyebrow="WHY COLLABORATE WITH ECOGUARD?"
        statement="We build more than a complaint portal: we connect neighborhood observation, scientific honesty, household calculators, and student action into measurable environmental care."
      />

      {/* SECTION 6: FEATURED EVENTS & LATEST FIELD STORIES */}
      <section className="py-16 lg:py-20 bg-[var(--background)] border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)] mb-1.5">
                  Community Action
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[var(--foreground)]">
                  Upcoming Volunteer Drives
                </h2>
              </div>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
              >
                Explore all events
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {upcomingEvents.map((act) => (
                <article
                  key={act.id}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="h-44 overflow-hidden bg-[var(--muted)]">
                    <img
                      src={act.image_url}
                      alt={act.title}
                      width={600}
                      height={400}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                        {ACTIVITY_CATEGORY_LABELS[act.category]}
                      </span>
                      <h3 className="text-base font-bold text-[var(--foreground)] mt-1 mb-2 leading-snug">
                        {act.title}
                      </h3>
                      <div className="space-y-1 text-xs text-[var(--muted-foreground)]">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-[var(--brand-green)]" />
                          <span className="tabular-nums">{formatDate(act.event_date)}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0 mt-0.5" />
                          <span>{act.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-[var(--brand-green)]" />
                          <span className="tabular-nums">
                            {act.registered_count} / {act.capacity} registered
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/events?event=${encodeURIComponent(act.id)}`}
                      className="nav-press-feedback h-9 px-4 inline-flex items-center justify-center text-xs font-semibold rounded-lg bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90"
                    >
                      Event Details &amp; Register
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {news.length > 0 && (
            <div className="pt-10 border-t border-[var(--border)]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)] mb-1.5">
                    News &amp; Dispatches
                  </p>
                  <h2 className="font-serif text-3xl font-semibold text-[var(--foreground)]">
                    Latest Field Stories
                  </h2>
                </div>
                <Link
                  to="/news"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
                >
                  All stories &amp; guides
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {news.slice(0, 3).map((story) => (
                  <Link
                    key={story.id}
                    to={`/news/${story.slug}`}
                    className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--brand-green)] transition-colors flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                        {NEWS_CATEGORY_LABELS[story.category]}
                      </span>
                      <h3 className="text-base font-bold text-[var(--foreground)] mt-1 mb-2 leading-snug">
                        {story.title}
                      </h3>
                      <p className="text-xs text-[var(--muted-foreground)] line-clamp-3 leading-relaxed">
                        {story.summary}
                      </p>
                    </div>
                    <div className="text-xs text-[var(--muted-foreground)] tabular-nums pt-2 border-t border-[var(--border)]">
                      {formatDate(story.published_at)} &middot; {story.author}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
