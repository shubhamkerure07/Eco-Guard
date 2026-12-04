import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  FileSearch,
  MapPin,
  Recycle,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  MotionReveal,
  ScrollExpandBar,
  ScrollWordReveal,
} from '@/components/common/MotionPrimitives';
import { RevealSection } from '@/components/common/RevealSection';
import { useAuth } from '@/contexts/AuthContext';
import { AWARENESS_ARTICLES } from '@/data/educationalData';
import { dataService } from '@/services/dataService';
import type { CommunityActivity, EnvironmentalReport, WasteCollectionRecord } from '@/types';
import { ACTIVITY_CATEGORY_LABELS, ARTICLE_CATEGORY_LABELS, formatDate } from '@/utils/formatters';

const PROCESS_STEPS = [
  {
    step: '01',
    key: 'report',
    title: 'Report',
    subtitle: 'Structured citizen field intake',
    icon: ShieldAlert,
    detail:
      'Citizens and student volunteers submit water pollution observations or illegal waste dumping with landmark details, optional GPS coordinates, date observed, and photographic evidence.',
    outcome: 'Generates a unique tracking code (EG-YYYY-XXXX) while keeping reporter contact details private.',
  },
  {
    step: '02',
    key: 'verify',
    title: 'Verify',
    subtitle: 'Coordinator & field review',
    icon: FileSearch,
    detail:
      'Authorized coordinators inspect submitted images and coordinates, check for duplicate entries, and dispatch volunteer teams for on-site verification. Unverified claims are never marked as confirmed contamination.',
    outcome: 'Every status change—verified, in progress, or rejected with reason—is recorded in an audit timeline.',
  },
  {
    step: '03',
    key: 'act',
    title: 'Act',
    subtitle: 'Community drives & civic escalation',
    icon: ClipboardCheck,
    detail:
      'Verified waste accumulations are routed to organized NSS cleanup drives and segregation stations; water outfall anomalies are escalated to municipal or pollution-control channels.',
    outcome: 'Volunteers register directly for scheduled local drives with transparent capacity tracking.',
  },
  {
    step: '04',
    key: 'improve',
    title: 'Improve',
    subtitle: 'Documented waste recovery & literacy',
    icon: TrendingUp,
    detail:
      'Post-activity waste weights are logged across wet, dry, plastic, e-waste, and hazardous streams while educational guides build long-term household segregation habits.',
    outcome: 'Public map markers turn green upon documented resolution, closing the civic feedback loop.',
  },
];

export function HomePage() {
  const { isDemoMode } = useAuth();
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [wasteRecords, setWasteRecords] = useState<WasteCollectionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      dataService.listPublicReports(),
      dataService.listActivities(),
      dataService.listWasteRecords(),
    ])
      .then(([repData, actData, wasteData]) => {
        if (!active) return;
        setReports(repData);
        setActivities(actData);
        setWasteRecords(wasteData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const impactStats = useMemo(() => {
    const totalReports = reports.length;
    const resolvedReports = reports.filter((r) => r.status === 'resolved').length;
    const waterReports = reports.filter((r) => r.issue_type === 'water_pollution').length;
    const totalWasteKg = wasteRecords.reduce(
      (sum, rec) =>
        sum +
        Number(rec.wet_waste_kg) +
        Number(rec.dry_waste_kg) +
        Number(rec.plastic_waste_kg) +
        Number(rec.ewaste_kg) +
        Number(rec.hazardous_kg),
      0,
    );
    const activeVolunteers = activities.reduce((sum, a) => sum + a.registered_count, 0);

    return {
      totalReports,
      resolvedReports,
      waterReports,
      totalWasteKg: Math.round(totalWasteKg),
      activeVolunteers,
    };
  }, [reports, activities, wasteRecords]);

  const activeProcess = PROCESS_STEPS[activeProcessIdx];
  const featuredArticles = AWARENESS_ARTICLES.slice(0, 3);
  const featuredActivities = activities.slice(0, 3);

  return (
    <div>
      {/* SECTION 1: HERO */}
      <section className="relative bg-[#173D32] text-[#F6F5EF] overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          <MotionReveal
            variant="slide-left"
            className="lg:col-span-6 px-4 sm:px-6 lg:px-8 py-14 lg:py-20 flex flex-col justify-center relative z-10"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#A9BFA7] mb-5">
              <span className="w-6 h-[1px] bg-[#A9BFA7]" />
              NSS Community Environmental Platform
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.12] text-white mb-5">
              A cleaner environment starts with collective action.
            </h1>
            <p className="text-base sm:text-lg text-[#D5E0D5] leading-relaxed max-w-xl mb-8">
              ECOGUARD connects citizens, student volunteers, and civic coordinators to document local water pollution, practice accurate waste segregation, and verify measurable community cleanups.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to="/report-issue"
                className="nav-press-feedback inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#F6F5EF] text-[#173D32] rounded-sm hover:bg-white"
              >
                Report an Issue
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/community-map"
                className="nav-press-feedback inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-[#6E8F7B] text-[#F6F5EF] rounded-sm hover:bg-[#235243]"
              >
                Explore Community Map
              </Link>
            </div>
            <div className="mt-10 pt-6 border-t border-[#2A5B4B] grid grid-cols-3 gap-4 max-w-md text-xs">
              <div>
                <div className="text-[#A9BFA7] uppercase tracking-wider">Intake</div>
                <div className="font-semibold text-white mt-0.5">Geo + Photo</div>
              </div>
              <div>
                <div className="text-[#A9BFA7] uppercase tracking-wider">Review</div>
                <div className="font-semibold text-white mt-0.5">Verified Triage</div>
              </div>
              <div>
                <div className="text-[#A9BFA7] uppercase tracking-wider">Fieldwork</div>
                <div className="font-semibold text-white mt-0.5">NSS Drives</div>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal variant="zoom-in" delayMs={120} className="lg:col-span-6 relative min-h-[300px] lg:min-h-full">
            <img
              src="/images/hero-watershed.jpg"
              alt="Community volunteers conducting morning riverfront cleanup and water quality observation"
              width={1200}
              height={675}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#173D32]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#173D32] lg:via-[#173D32]/20 lg:to-transparent"
            />
          </MotionReveal>
        </div>
      </section>

      {/* SECTION 2: ENVIRONMENTAL CHALLENGES */}
      <section className="py-16 lg:py-22 border-b border-[#D5DCD2] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollExpandBar className="mb-10" />
          <MotionReveal variant="fade-down" className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
              Core Civic Priorities
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
              Three interconnected local environmental challenges
            </h2>
            <p className="mt-3 text-[#4A554E] leading-relaxed">
              Urban streams, roadside storm drains, and neighborhood waste points share the same watershed. Addressing one requires structured reporting and source-level discipline across all three.
            </p>
          </MotionReveal>

          <div className="space-y-10">
            {/* Challenge 1 — Water Pollution (Horizontal Split) */}
            <MotionReveal variant="zoom-in">
              <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
                <div className="lg:col-span-5 h-64 lg:h-auto overflow-hidden">
                  <img
                    src="/images/water-pollution.jpg"
                    alt="Urban river canal edge showing floating bottles and runoff foam"
                    width={800}
                    height={600}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E5666] bg-[#4B9EB4]/15 px-2.5 py-1 rounded-sm mb-4">
                      <Droplets className="w-3.5 h-3.5" />
                      01 · Urban &amp; Rural Water Bodies
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#173D32] mb-3">
                      Water Pollution &amp; Stormwater Contamination
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed mb-4">
                      Untreated sewage inflows, detergent wash-water, solid waste dumping, and suspected industrial discharges rapidly degrade dissolved oxygen in rivers, lakes, ponds, and canals. Citizen observation flags early anomalies for formal verification.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-[#526057]">
                      Covers rivers, lakes, ponds, canals &amp; open drains
                    </span>
                    <Link
                      to="/water-pollution"
                      className="nav-press-feedback inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
                    >
                      Explore Water Hub
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </MotionReveal>

            {/* Challenge 2 & 3 — Directional Split Entrance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <MotionReveal variant="slide-left">
                <article className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden flex flex-col h-full">
                  <div className="h-56 overflow-hidden">
                    <img
                      src="/images/waste-segregation.jpg"
                      alt="Organized neighborhood waste segregation station with color-coded bins"
                      width={800}
                      height={600}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32] bg-[#32745A]/12 px-2.5 py-1 rounded-sm mb-3">
                        <Recycle className="w-3.5 h-3.5" />
                        02 · Improper Waste Disposal
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#173D32] mb-2.5">
                        Mixed Dumping &amp; Lost Material Recovery
                      </h3>
                      <p className="text-sm text-[#4A554E] leading-relaxed mb-5">
                        When wet organic kitchen scraps mix with clean paper and glass, recyclable fibers spoil and hazardous items endanger sanitation workers. Accurate source segregation unlocks composting and safe recovery.
                      </p>
                    </div>
                    <Link
                      to="/waste-management"
                      className="nav-press-feedback inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
                    >
                      Open Segregation Selector
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              </MotionReveal>

              <MotionReveal variant="slide-right" delayMs={100}>
                <article className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden flex flex-col h-full">
                  <div className="h-56 overflow-hidden">
                    <img
                      src="/images/plastic-cleanup.jpg"
                      alt="Volunteers collecting plastic litter along shaded stream bank"
                      width={800}
                      height={600}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#845714] bg-[#D49A42]/15 px-2.5 py-1 rounded-sm mb-3">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        03 · Plastic Pollution
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#173D32] mb-2.5">
                        Single-Use Packaging &amp; Riparian Plastic Leakage
                      </h3>
                      <p className="text-sm text-[#4A554E] leading-relaxed mb-5">
                        Lightweight wrappers, PET bottles, and multi-layer pouches migrate from street corners into culverts and riverbanks, fragmenting into persistent microplastics. Mapping hotspots directs focused volunteer drives.
                      </p>
                    </div>
                    <Link
                      to="/awareness"
                      className="nav-press-feedback inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
                    >
                      Read Plastic Reduction Guides
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              </MotionReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Scroll-scrubbed narrative statement */}
      <ScrollWordReveal
        eyebrow="Watershed Stewardship"
        statement="Every roadside drain connects neighborhood habits directly to rivers and lakes — turning local observation into verified collective action."
      />

      {/* SECTION 3: HOW ECOGUARD WORKS */}
      <RevealSection>
        <section className="py-16 lg:py-20 bg-[#ECEFE8] border-b border-[#D5DCD2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
                  Operational Workflow
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                  How ECOGUARD works from observation to resolution
                </h2>
              </div>
              <p className="text-sm text-[#4A554E] max-w-md">
                Select any stage below to inspect how reports are validated without presenting unverified submissions as confirmed lab findings.
              </p>
            </div>

            {/* Connected Interactive Step Timeline */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {PROCESS_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === activeProcessIdx;
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveProcessIdx(idx)}
                    className={`nav-press-feedback text-left p-5 border rounded-sm ${
                      isSelected
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#202923] border-[#D5DCD2] hover:border-[#32745A]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums ${
                          isSelected ? 'text-[#A9BFA7]' : 'text-[#32745A]'
                        }`}
                      >
                        STAGE {item.step}
                      </span>
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-[#A9BFA7]' : 'text-[#526057]'}`} />
                    </div>
                    <div
                      className={`font-display text-lg font-bold ${
                        isSelected ? 'text-white' : 'text-[#173D32]'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className={`text-xs mt-1 ${isSelected ? 'text-[#C9D6CA]' : 'text-[#526057]'}`}>
                      {item.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Detail Panel */}
            <div
              key={activeProcess.key}
              className="eco-panel-swap bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
            >
              <div className="lg:col-span-8">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#32745A] mb-1">
                  Stage {activeProcess.step} · {activeProcess.title}
                </div>
                <h3 className="font-display text-xl font-bold text-[#173D32] mb-2">
                  {activeProcess.subtitle}
                </h3>
                <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed">
                  {activeProcess.detail}
                </p>
              </div>
              <div className="lg:col-span-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32] mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#32745A]" />
                  Accountability Outcome
                </div>
                <p className="text-xs sm:text-sm text-[#4A554E] leading-relaxed">
                  {activeProcess.outcome}
                </p>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECTION 4: COMMUNITY IMPACT DASHBOARD */}
      <RevealSection>
        <section className="py-16 lg:py-20 border-b border-[#D5DCD2] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
                  Documented Activity Ledger
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                  Community impact &amp; recorded telemetry
                </h2>
              </div>
              <span
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold border rounded-sm self-start sm:self-auto ${
                  isDemoMode
                    ? 'bg-[#D49A42]/12 text-[#845714] border-[#D49A42]/40'
                    : 'bg-[#32745A]/12 text-[#173D32] border-[#32745A]/30'
                }`}
              >
                {isDemoMode
                  ? 'Sample Demonstration Data (Not Live Municipal Records)'
                  : 'Calculated Live from Supabase Database'}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#D5DCD2] divide-y lg:divide-y-0 lg:divide-x divide-[#D5DCD2] bg-[#FBFBF8]">
              <div className="p-6">
                <div className="text-xs font-medium uppercase tracking-wider text-[#526057]">
                  Logged Observations
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#173D32] tabular-nums mt-2">
                  {loading ? '—' : impactStats.totalReports}
                </div>
                <div className="text-xs text-[#526057] mt-1 tabular-nums">
                  {impactStats.waterReports} water-related observations
                </div>
              </div>

              <div className="p-6">
                <div className="text-xs font-medium uppercase tracking-wider text-[#526057]">
                  Resolved Sites
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#32745A] tabular-nums mt-2">
                  {loading ? '—' : impactStats.resolvedReports}
                </div>
                <div className="text-xs text-[#526057] mt-1">
                  Verified &amp; closed in ledger
                </div>
              </div>

              <div className="p-6">
                <div className="text-xs font-medium uppercase tracking-wider text-[#526057]">
                  Documented Waste Cleared
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#173D32] tabular-nums mt-2">
                  {loading ? '—' : `${impactStats.totalWasteKg} kg`}
                </div>
                <div className="text-xs text-[#526057] mt-1">
                  Sorted across 5 recovery streams
                </div>
              </div>

              <div className="p-6">
                <div className="text-xs font-medium uppercase tracking-wider text-[#526057]">
                  Event Registrations
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#4B9EB4] tabular-nums mt-2">
                  {loading ? '—' : impactStats.activeVolunteers}
                </div>
                <div className="text-xs text-[#526057] mt-1">
                  Across {activities.length} scheduled drives
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECTION 5: FEATURED ENVIRONMENTAL ACTIVITIES */}
      <RevealSection>
        <section className="py-16 lg:py-20 border-b border-[#D5DCD2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
                  Field Participation
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                  Upcoming community activities
                </h2>
              </div>
              <Link
                to="/community-activities"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
              >
                View all activities
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {featuredActivities.length === 0 ? (
              <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 text-sm text-[#526057]">
                No upcoming community activities are currently published.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredActivities.map((act, idx) => {
                  const spotsLeft = Math.max(0, act.capacity - act.registered_count);
                  return (
                    <MotionReveal key={act.id} variant="card-pop" delayMs={idx * 90}>
                      <article className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden flex flex-col h-full">
                        <div className="h-48 overflow-hidden bg-[#ECEFE8]">
                          <img
                            src={act.image_url}
                            alt={act.title}
                            width={600}
                            height={400}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs mb-2">
                              <span className="font-semibold text-[#32745A] uppercase tracking-wider">
                                {ACTIVITY_CATEGORY_LABELS[act.category]}
                              </span>
                              {act.is_demo && (
                                <span className="text-[11px] px-1.5 py-0.5 bg-[#F6F5EF] border border-[#D5DCD2] text-[#526057] rounded-sm">
                                  Demo Event
                                </span>
                              )}
                            </div>
                            <h3 className="font-display text-lg font-bold text-[#173D32] leading-snug mb-3">
                              {act.title}
                            </h3>
                            <div className="space-y-1.5 text-xs text-[#4A554E] mb-4">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                                <span className="tabular-nums">{formatDate(act.event_date)}</span>
                              </div>
                              <div className="flex items-start gap-2">
                                <MapPin className="w-3.5 h-3.5 text-[#32745A] shrink-0 mt-0.5" />
                                <span>{act.location}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                                <span className="tabular-nums">
                                  {act.registered_count} / {act.capacity} registered ({spotsLeft} spots left)
                                </span>
                              </div>
                            </div>
                          </div>

                          <Link
                            to={`/community-activities?event=${encodeURIComponent(act.id)}`}
                            className="nav-press-feedback inline-flex items-center justify-center gap-1.5 w-full px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
                          >
                            View &amp; Register
                          </Link>
                        </div>
                      </article>
                    </MotionReveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </RevealSection>

      {/* SECTION 6: ENVIRONMENTAL KNOWLEDGE */}
      <RevealSection>
        <section className="py-16 lg:py-20 bg-white border-b border-[#D5DCD2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
                  Environmental Knowledge
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                  Field guides on conservation, segregation &amp; recycling
                </h2>
              </div>
              <Link
                to="/awareness"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
              >
                Open Awareness Centre
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="divide-y divide-[#D5DCD2] border-y border-[#D5DCD2]">
              {featuredArticles.map((article) => (
                <article
                  key={article.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
                >
                  <div className="md:col-span-3 text-xs space-y-1">
                    <div className="font-semibold uppercase tracking-wider text-[#32745A]">
                      {ARTICLE_CATEGORY_LABELS[article.category]}
                    </div>
                    <div className="text-[#526057] tabular-nums">
                      {article.reading_time_minutes} min read
                    </div>
                  </div>
                  <div className="md:col-span-7">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#173D32] mb-1.5">
                      {article.title}
                    </h3>
                    <p className="text-sm text-[#4A554E] leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <Link
                      to={`/awareness?article=${encodeURIComponent(article.slug)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
                    >
                      Read guide
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* SECTION 7: COMMUNITY CALL TO ACTION */}
      <section className="py-16 lg:py-20 bg-[#ECEFE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#173D32] text-[#F6F5EF] rounded-sm p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#A9BFA7] mb-2">
                Participate Locally
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
                Document a local issue or join an upcoming NSS environmental drive
              </h2>
              <p className="text-sm sm:text-base text-[#C9D6CA] leading-relaxed max-w-2xl">
                Whether you are reporting floating debris in a neighborhood canal, sorting household waste accurately, or volunteering for a weekend lake cleanup, every documented step strengthens community accountability.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                to="/report-issue"
                className="text-center px-5 py-3 text-sm font-semibold bg-[#F6F5EF] text-[#173D32] rounded-sm hover:bg-white transition-colors"
              >
                Submit Environmental Report
              </Link>
              <Link
                to="/community-activities"
                className="text-center px-5 py-3 text-sm font-medium border border-[#6E8F7B] text-white rounded-sm hover:bg-[#235243] transition-colors"
              >
                Register as Volunteer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
