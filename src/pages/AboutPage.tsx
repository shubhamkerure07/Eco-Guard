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
      'Unverified citizen photographs are never labeled as confirmed chemical contamination, and platform metrics always reflect recorded logs.',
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
      {/* HERO matching EcoSaver /aboutus split layout */}
      <section className="relative overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] pt-20">
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:grid-cols-2">
          <MotionReveal variant="slide-left" className="flex flex-col gap-4">
            <Breadcrumbs inverted items={[{ label: 'About ECOGUARD' }]} />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#a9e2b0]">
              NSS Civic Environmental Initiative
            </p>
            <h1 className="font-serif text-4xl font-bold tracking-tight text-white md:text-5xl leading-[1.1]">
              About ECOGUARD
            </h1>
            <p className="max-w-xl text-base sm:text-lg text-[var(--hero-muted)] leading-relaxed">
              <strong className="text-white">ECOGUARD</strong> is a community environmental management platform created as an NSS (National Service Scheme) social-impact project to connect neighborhood observation, source waste discipline, and student-led fieldwork.
            </p>
          </MotionReveal>

          <MotionReveal variant="zoom-in" delayMs={120} className="flex justify-center">
            <div className="eco-gentle-float relative w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#60bc71]/40 bg-[#1a3520]/60" />
              <div className="absolute inset-4 rounded-full border border-[#72adfb]/40" />
              <img
                src="/images/lake-restoration.jpg"
                alt="Community volunteers planting native saplings along a lake shoreline"
                width={340}
                height={340}
                className="relative z-10 w-44 h-44 sm:w-52 sm:h-52 lg:w-56 lg:h-56 object-cover rounded-full border-2 border-[#60bc71] shadow-xl"
              />
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 1. OUR STORY & 2. WHY ECOGUARD EXISTS */}
      <section className="py-16 md:py-20 bg-[var(--background)] border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <MotionReveal variant="fade-up" className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)]">
              01 · Our Story
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
              Moving beyond one-day campus cleanups to sustained civic records
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              Student volunteers participating in weekend riverbank cleanups repeatedly noticed the same pattern: bags of debris were cleared on Sunday morning, yet roadside storm drains refilled with single-use wrappers and unsegregated waste by Wednesday because there was no shared local ledger connecting observation, education, and follow-up.
            </p>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              ECOGUARD began as an engineering-meets-NSS effort to give students and neighbors one structured civic workspace to document issues responsibly, learn accurate 5-stream sorting, and track real remediation.
            </p>
          </MotionReveal>

          <MotionReveal variant="fade-up" delayMs={100} className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)]">
              02 · Why ECOGUARD Exists
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
              Bridging the gap between citizen concern and verified action
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              Fragmented chat messages rarely record coordinates, dates, or follow-up accountability. At the same time, informal environmental posts sometimes overstate unverified contamination claims. ECOGUARD introduces verification discipline without adding bureaucracy.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
                <div className="text-xs uppercase font-medium text-[var(--muted-foreground)]">
                  Documented Waste
                </div>
                <p className="font-serif text-2xl font-bold text-[var(--foreground)] tabular-nums mt-1">
                  {totalWasteKg} kg
                </p>
              </div>
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
                <div className="text-xs uppercase font-medium text-[var(--muted-foreground)]">
                  Logged Observations
                </div>
                <p className="font-serif text-2xl font-bold text-[var(--brand-green)] tabular-nums mt-1">
                  {reports.length}
                </p>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 3. MISSION & 4. VISION */}
      <section className="py-20 bg-[var(--background)] border-b border-[var(--border)]">
        <MissionVisionRings
          missionTitle="Empower communities through accessible technology"
          missionBody="To empower communities to identify environmental issues and participate in sustainable water and waste management through accessible technology."
          visionTitle="Environmental protection as shared responsibility"
          visionBody="A cleaner, healthier and more responsible community where environmental protection becomes everyone's responsibility."
        />
      </section>

      {/* 5. OBJECTIVES & 6. ENVIRONMENTAL CHALLENGES */}
      <section className="py-16 bg-[var(--card)] border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <MotionReveal variant="fade-down" className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)] mb-1">
                05 · Our Objectives
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
                Core operational objectives
              </h2>
            </MotionReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {OBJECTIVES.map((obj, idx) => (
                <MotionReveal key={obj.code} variant="fade-up" delayMs={idx * 70}>
                  <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-6 h-full">
                    <span className="font-mono text-xs font-semibold text-[var(--brand-green)]">
                      {obj.code}
                    </span>
                    <h3 className="text-lg font-bold text-[var(--foreground)] mt-1 mb-2">
                      {obj.title}
                    </h3>
                    <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                      {obj.detail}
                    </p>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--border)]">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)] mb-1">
                06 · Environmental Challenges Addressed
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
                Interconnected urban watershed pressures
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-6 space-y-2">
                <Droplets className="w-5 h-5 text-[#4b9eb4]" />
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Surface Water &amp; Drain Pollution
                </h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                  Unmonitored stormwater culverts, detergent runoff, and embankment dumping degrade dissolved oxygen and urban lake ecosystems.
                </p>
              </div>
              <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-6 space-y-2">
                <Recycle className="w-5 h-5 text-[var(--brand-green)]" />
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Unsegregated Mixed Waste
                </h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                  Mixing wet food waste with paper and plastic destroys recycling value and exposes collection workers to broken glass and hazardous items.
                </p>
              </div>
              <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-6 space-y-2">
                <Compass className="w-5 h-5 text-[#d49a42]" />
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  Low Visibility of Local Follow-Up
                </h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                  Residents rarely know whether reported waste spots were cleared or still need volunteer attention.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR APPROACH + PROJECTS CAROUSEL */}
      <section className="py-16 md:py-20 bg-[var(--background)] border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)] mb-1">
              07 · Our Approach
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)] mb-8">
              Four-stage civic workflow from intake to verified impact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {APPROACH_PHASES.map((phase) => (
                <div
                  key={phase.step}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-2"
                >
                  <div className="font-mono text-xs font-bold text-[var(--brand-green)]">
                    PHASE {phase.step}
                  </div>
                  <h3 className="text-lg font-bold text-[var(--foreground)]">{phase.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
                    {phase.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <DepthCarousel
            heading="Community Projects & Field Initiatives"
            subheading="Inspect active, planned, and completed watershed and segregation initiatives."
            slides={slides}
          />
        </div>
      </section>

      <ScrollWordReveal
        eyebrow="SHARED RESPONSIBILITY"
        statement="Clean rivers begin on neighborhood streets—when observations are verified honestly, waste is sorted at source, and communities act together."
      />

      {/* 8. CORE VALUES (INTERACTIVE 6-PANEL) */}
      <section className="py-16 md:py-20 bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] opacity-85 mb-2">
              08 · Core Values
            </p>
            <h2 className="font-serif text-3xl font-bold">Six principles governing ECOGUARD</h2>
            <p className="text-sm opacity-90 mt-2">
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
                    className={`text-left p-4 border rounded-xl nav-press-feedback ${
                      active
                        ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-transparent shadow-md'
                        : 'bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:border-[var(--brand-green)]'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-2" />
                    <div className="text-sm font-bold">{val.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] rounded-xl p-7 sm:p-9 space-y-3 shadow-lg">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                <activeValue.icon className="w-4 h-4" />
                Core Value
              </div>
              <h3 className="font-serif text-2xl font-bold text-[var(--foreground)]">
                {activeValue.title}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                {activeValue.tagline}
              </p>
              <p className="text-sm sm:text-base text-[var(--foreground)]/90 leading-relaxed pt-1">
                {activeValue.detail}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. NSS INITIATIVE & 10. FUTURE GOALS */}
      <section className="py-16 bg-[var(--background)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-[var(--card)] border border-[var(--border)] rounded-xl p-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
              <ShieldCheck className="w-4 h-4" />
              09 · NSS Initiative &amp; Institutional Honesty
            </div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              Student civic engineering with transparent boundaries
            </h2>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              ECOGUARD is developed in the spirit of the National Service Scheme (NSS) motto—<em>Not Me But You</em>—as an academic and community-service software platform.
            </p>
            <p className="text-sm text-[var(--foreground)]/90 leading-relaxed bg-[var(--muted)] border border-[var(--border)] rounded-lg p-4">
              <strong>Disclosure:</strong> ECOGUARD does not claim to be a registered NGO, statutory body, or officially endorsed institutional portal unless documented confirmation is provided by a deploying college unit or civic authority.
            </p>
          </div>

          <div className="lg:col-span-6 bg-[var(--card)] border border-[var(--border)] rounded-xl p-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
              <Sparkles className="w-4 h-4" />
              10 · Future Goals
            </div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              Roadmap for sustained campus &amp; ward adoption
            </h2>
            <ul className="space-y-2.5 text-sm text-[var(--muted-foreground)]">
              {FUTURE_GOALS.map((goal) => (
                <li key={goal} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/partners"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[var(--border)] rounded-[10px] hover:bg-[var(--muted)]"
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
