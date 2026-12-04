import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Droplets,
  Eye,
  Handshake,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import {
  DepthCarousel,
  MissionVisionRings,
  MotionReveal,
  ScrollWordReveal,
  type CarouselSlide,
} from '@/components/common/MotionPrimitives';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { CommunityProject, EnvironmentalReport, WasteCollectionRecord } from '@/types';
import { PROJECT_CATEGORY_LABELS } from '@/utils/formatters';

const OBJECTIVES = [
  {
    code: 'OBJ-01',
    title: 'Structured Civic Observation Intake',
    detail:
      'Replace fragmented social-media complaints with standardized geolocation, category, date, and photographic documentation.',
  },
  {
    code: 'OBJ-02',
    title: 'Responsible Verification Discipline',
    detail:
      'Separate raw citizen observations from coordinator-verified entries and laboratory testing so public records remain scientifically honest.',
  },
  {
    code: 'OBJ-03',
    title: 'Household Segregation Literacy',
    detail:
      'Equip residents and campus communities with practical rules across wet, dry, plastic, e-waste, and domestic hazardous streams.',
  },
  {
    code: 'OBJ-04',
    title: 'Measurable Volunteer Mobilization',
    detail:
      'Connect cleanup drives and lake restoration awareness campaigns directly to documented waste recovery records and site resolution logs.',
  },
];

const CORE_VALUES_SIX = [
  {
    key: 'integrity',
    title: 'Integrity',
    icon: ShieldCheck,
    tagline: 'Honest separation of observation and laboratory proof',
    detail:
      'Unverified citizen photographs are never labeled as confirmed chemical contamination, and sample demonstration metrics are always visibly disclosed.',
  },
  {
    key: 'responsibility',
    title: 'Environmental Responsibility',
    icon: Recycle,
    tagline: 'Prevention at source before downstream cleanup',
    detail:
      'Every household and campus unit shares responsibility for keeping storm drains free of plastics and separating wet, dry, and hazardous waste safely.',
  },
  {
    key: 'participation',
    title: 'Community Participation',
    icon: Users,
    tagline: 'Accessible civic tools for ordinary citizens',
    detail:
      'Reporting workflows, waste calculators, and neighborhood events are built so students, senior walkers, and residents can take part without technical barriers.',
  },
  {
    key: 'transparency',
    title: 'Transparency',
    icon: Eye,
    tagline: 'Visible reference tracking and clear data policies',
    detail:
      'Every report generates a trackable code with an auditable status timeline while protecting private reporter contact details from public exposure.',
  },
  {
    key: 'accountability',
    title: 'Accountability',
    icon: Scale,
    tagline: 'Documented reasons and verified closures',
    detail:
      'Moderators must log documented reasons when rejecting reports and record assignment details before marking field issues resolved.',
  },
  {
    key: 'collaboration',
    title: 'Collaboration',
    icon: Handshake,
    tagline: 'Connecting NSS students, residents, and recyclers',
    detail:
      'Structured partnerships with academic eco-clubs, authorized dry-waste recyclers, and civic teams turn isolated concern into coordinated action.',
  },
];

const APPROACH_PHASES = [
  {
    step: '01',
    title: 'Observe & Log',
    detail: 'Citizens capture location, date, category, and optional photos via a guided 5-step intake.',
  },
  {
    step: '02',
    title: 'Triage & Verify',
    detail: 'Coordinators inspect evidence, filter duplicates, and assign student field teams without fabricating lab certainty.',
  },
  {
    step: '03',
    title: 'Mobilize & Educate',
    detail: 'Verified waste hotspots connect to local cleanup events, waste segregation selectors, and household calculators.',
  },
  {
    step: '04',
    title: 'Document & Review',
    detail: 'Resolved sites and sorted waste logs update public impact dashboards transparently.',
  },
];

const FUTURE_GOALS = [
  'Support multi-ward NSS unit deployments with live Supabase databases and authenticated coordinator rosters.',
  'Expand localized household waste-audit and water-conservation toolkits for campus hostels and residential societies.',
  'Publish open annual CSV summaries of verified cleanup drives and segregated recovery weights.',
  'Establish formal review workflows with municipal sanitation and authorized e-waste recovery partners.',
];

export function AboutPage() {
  const { isDemoMode } = useAuth();
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [projects, setProjects] = useState<CommunityProject[]>([]);
  const [wasteRecords, setWasteRecords] = useState<WasteCollectionRecord[]>([]);
  const [selectedValueKey, setSelectedValueKey] = useState<string>('integrity');

  useEffect(() => {
    Promise.all([
      dataService.listPublicReports(),
      dataService.listProjects(),
      dataService.listWasteRecords(),
    ]).then(([rep, proj, waste]) => {
      setReports(rep);
      setProjects(proj);
      setWasteRecords(waste);
    });
  }, []);

  const totalWasteKg = useMemo(
    () =>
      Math.round(
        wasteRecords.reduce(
          (sum, w) =>
            sum +
            Number(w.wet_waste_kg) +
            Number(w.dry_waste_kg) +
            Number(w.plastic_waste_kg) +
            Number(w.ewaste_kg) +
            Number(w.hazardous_kg),
          0,
        ),
      ),
    [wasteRecords],
  );

  const slides: CarouselSlide[] = useMemo(
    () =>
      projects.map((proj) => ({
        id: proj.id,
        title: proj.title,
        tag: `${PROJECT_CATEGORY_LABELS[proj.category]} · ${proj.status.toUpperCase()}`,
        caption: proj.description,
        imageUrl: proj.image_url,
        to: `/projects/${proj.slug}`,
      })),
    [projects],
  );

  const activeValue =
    CORE_VALUES_SIX.find((v) => v.key === selectedValueKey) ?? CORE_VALUES_SIX[0];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#173D32] text-[#F6F5EF] border-b border-[#265647]">
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:px-8 py-14 md:py-20 lg:grid-cols-2">
          <MotionReveal variant="slide-left" className="flex flex-col gap-4">
            <div>
              <Breadcrumbs inverted items={[{ label: 'About ECOGUARD' }]} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A9BFA7]">
              NSS Civic Environmental Initiative
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white md:text-5xl leading-[1.12]">
              About ECOGUARD
            </h1>
            <p className="max-w-xl text-base sm:text-lg text-[#D5E0D5] leading-relaxed">
              <strong className="text-white">ECOGUARD</strong> is a community environmental management platform created as an NSS (National Service Scheme) social-impact project to connect neighborhood observation, source waste discipline, and student-led fieldwork.
            </p>
          </MotionReveal>

          <MotionReveal variant="zoom-in" delayMs={120} className="flex justify-center">
            <div className="eco-gentle-float relative w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#32745A] bg-[#235243]/60" />
              <div className="absolute inset-4 rounded-full border border-[#4B9EB4]/45" />
              <img
                src="/images/lake-restoration.jpg"
                alt="Community volunteers planting native saplings along a lake shoreline"
                width={340}
                height={340}
                className="relative z-10 w-44 h-44 sm:w-52 sm:h-52 lg:w-56 lg:h-56 object-cover rounded-full border-2 border-[#A9BFA7] shadow-lg"
              />
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 1. OUR STORY & 2. WHY ECOGUARD EXISTS */}
      <section className="py-16 md:py-20 bg-white border-b border-[#D5DCD2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <MotionReveal variant="fade-up" className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A]">
              01 · Our Story
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
              Moving beyond one-day campus cleanups to sustained civic records
            </h2>
            <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed">
              Student volunteers participating in weekend riverbank cleanups repeatedly noticed the same pattern: bags of debris were cleared on Sunday morning, yet roadside storm drains refilled with single-use wrappers and unsegregated waste by Wednesday because there was no shared local ledger connecting observation, education, and follow-up.
            </p>
            <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed">
              ECOGUARD began as an engineering-meets-NSS effort to give students and neighbors one structured civic workspace to document issues responsibly, learn accurate 5-stream sorting, and track real remediation.
            </p>
          </MotionReveal>

          <MotionReveal variant="fade-up" delayMs={100} className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A]">
              02 · Why ECOGUARD Exists
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
              Bridging the gap between citizen concern and verified action
            </h2>
            <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed">
              Fragmented chat messages rarely record coordinates, dates, or follow-up accountability. At the same time, informal environmental posts sometimes overstate unverified contamination claims. ECOGUARD introduces verification discipline without adding bureaucracy.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#526057]">
                  <span className="uppercase font-medium">Documented Waste</span>
                  <span className="px-2 py-0.5 bg-[#ECEFE8] rounded-sm">
                    {isDemoMode ? 'Sample Data' : 'Live DB'}
                  </span>
                </div>
                <p className="font-display text-2xl font-bold text-[#173D32] tabular-nums mt-1">
                  {totalWasteKg} kg
                </p>
              </div>
              <div className="bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#526057]">
                  <span className="uppercase font-medium">Logged Observations</span>
                  <span className="px-2 py-0.5 bg-[#ECEFE8] rounded-sm">
                    {isDemoMode ? 'Sample Data' : 'Live DB'}
                  </span>
                </div>
                <p className="font-display text-2xl font-bold text-[#32745A] tabular-nums mt-1">
                  {reports.length}
                </p>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 3. MISSION & 4. VISION */}
      <section className="py-20 bg-[#F6F5EF] border-b border-[#D5DCD2]">
        <MissionVisionRings
          missionTitle="Empower communities through accessible technology"
          missionBody="To empower communities to identify environmental issues and participate in sustainable water and waste management through accessible technology."
          visionTitle="Environmental protection as shared responsibility"
          visionBody="A cleaner, healthier and more responsible community where environmental protection becomes everyone's responsibility."
        />
      </section>

      {/* 5. OBJECTIVES & 6. ENVIRONMENTAL CHALLENGES */}
      <section className="py-16 bg-[#ECEFE8] border-b border-[#D5DCD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <MotionReveal variant="fade-down" className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#32745A] mb-1">
                05 · Our Objectives
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                Core operational objectives
              </h2>
            </MotionReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {OBJECTIVES.map((obj, idx) => (
                <MotionReveal key={obj.code} variant="fade-up" delayMs={idx * 70}>
                  <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 h-full">
                    <span className="font-mono text-xs font-semibold text-[#32745A]">
                      {obj.code}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#173D32] mt-1 mb-2">
                      {obj.title}
                    </h3>
                    <p className="text-sm text-[#4A554E] leading-relaxed">{obj.detail}</p>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-[#D5DCD2]">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#32745A] mb-1">
                06 · Environmental Challenges Addressed
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                Interconnected urban watershed pressures
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-2">
                <Droplets className="w-5 h-5 text-[#4B9EB4]" />
                <h3 className="font-display text-lg font-bold text-[#173D32]">
                  Surface Water &amp; Drain Pollution
                </h3>
                <p className="text-sm text-[#4A554E] leading-relaxed">
                  Unmonitored stormwater culverts, detergent runoff, and embankment dumping degrade dissolved oxygen and urban lake ecosystems.
                </p>
              </div>
              <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-2">
                <Recycle className="w-5 h-5 text-[#32745A]" />
                <h3 className="font-display text-lg font-bold text-[#173D32]">
                  Unsegregated Mixed Waste
                </h3>
                <p className="text-sm text-[#4A554E] leading-relaxed">
                  Mixing wet food waste with paper and plastic destroys recycling value and exposes collection workers to broken glass and hazardous items.
                </p>
              </div>
              <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-2">
                <Compass className="w-5 h-5 text-[#D49A42]" />
                <h3 className="font-display text-lg font-bold text-[#173D32]">
                  Low Visibility of Local Follow-Up
                </h3>
                <p className="text-sm text-[#4A554E] leading-relaxed">
                  Residents rarely know whether reported waste spots were cleared or still need volunteer attention.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR APPROACH + PROJECTS CAROUSEL */}
      <section className="py-16 md:py-20 bg-white border-b border-[#D5DCD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#32745A] mb-1">
              07 · Our Approach
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32] mb-8">
              Four-stage civic workflow from intake to verified impact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#D5DCD2] divide-y sm:divide-y-0 sm:divide-x divide-[#D5DCD2] bg-[#FBFBF8]">
              {APPROACH_PHASES.map((phase) => (
                <div key={phase.step} className="p-6 space-y-2">
                  <div className="font-mono text-xs font-bold text-[#32745A]">
                    PHASE {phase.step}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#173D32]">
                    {phase.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A554E] leading-relaxed">
                    {phase.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <DepthCarousel
            heading="Community Projects & Field Initiatives"
            subheading="Inspect active, planned, and completed demonstration initiatives."
            slides={slides}
          />
        </div>
      </section>

      <ScrollWordReveal
        eyebrow="Shared Responsibility"
        statement="Clean rivers begin on neighborhood streets—when observations are verified honestly, waste is sorted at source, and communities act together."
      />

      {/* 8. CORE VALUES (INTERACTIVE 6-PANEL) */}
      <section className="py-16 md:py-20 bg-[#173D32] text-[#F6F5EF] border-b border-[#265647]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#A9BFA7] mb-2">
              08 · Core Values
            </p>
            <h2 className="font-display text-3xl font-bold text-white">
              Six principles governing ECOGUARD
            </h2>
            <p className="text-sm text-[#C9D6CA] mt-2">
              Select a value below to review how it shapes our platform rules, moderation, and volunteer partnerships.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
              {CORE_VALUES_SIX.map((val) => {
                const Icon = val.icon;
                const active = val.key === activeValue.key;
                return (
                  <button
                    key={val.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedValueKey(val.key)}
                    className={`text-left p-4 border rounded-sm nav-press-feedback ${
                      active
                        ? 'bg-white text-[#173D32] border-white'
                        : 'bg-[#235243] text-[#F6F5EF] border-[#32745A] hover:bg-[#2B6452]'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mb-2 ${active ? 'text-[#32745A]' : 'text-[#A9BFA7]'}`}
                    />
                    <div
                      className={`font-display text-sm font-bold ${
                        active ? 'text-[#173D32]' : 'text-white'
                      }`}
                    >
                      {val.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white text-[#202923] border border-[#D5DCD2] rounded-sm p-7 sm:p-9 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A]">
                <activeValue.icon className="w-4 h-4" />
                Core Value
              </div>
              <h3 className="font-display text-2xl font-bold text-[#173D32]">
                {activeValue.title}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#526057]">
                {activeValue.tagline}
              </p>
              <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed pt-1">
                {activeValue.detail}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. NSS INITIATIVE & 10. FUTURE GOALS */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 bg-white border border-[#D5DCD2] rounded-sm p-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A]">
              <ShieldCheck className="w-4 h-4" />
              09 · NSS Initiative &amp; Institutional Honesty
            </div>
            <h2 className="font-display text-2xl font-bold text-[#173D32]">
              Student civic engineering with transparent boundaries
            </h2>
            <p className="text-sm text-[#4A554E] leading-relaxed">
              ECOGUARD is developed in the spirit of the National Service Scheme (NSS) motto—<em>Not Me But You</em>—as an academic and community-service software platform.
            </p>
            <p className="text-sm text-[#4A554E] leading-relaxed bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm p-4">
              <strong>Disclosure:</strong> ECOGUARD does not claim to be a registered NGO, statutory body, or officially endorsed institutional portal unless documented confirmation is provided by a deploying college unit or civic authority.
            </p>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#D5DCD2] rounded-sm p-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A]">
              <Sparkles className="w-4 h-4" />
              10 · Future Goals
            </div>
            <h2 className="font-display text-2xl font-bold text-[#173D32]">
              Roadmap for sustained campus &amp; ward adoption
            </h2>
            <ul className="space-y-2.5 text-sm text-[#4A554E]">
              {FUTURE_GOALS.map((goal) => (
                <li key={goal} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#32745A] shrink-0 mt-0.5" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/partners"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[#C6D0C3] rounded-sm hover:border-[#173D32]"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
