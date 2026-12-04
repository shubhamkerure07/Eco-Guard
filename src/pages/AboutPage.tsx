import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CoreValuesArc,
  DepthCarousel,
  MissionVisionRings,
  MotionReveal,
  ScrollWordReveal,
  type CarouselSlide,
} from '@/components/common/MotionPrimitives';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { CommunityActivity, EnvironmentalReport, WasteCollectionRecord } from '@/types';
import { ACTIVITY_CATEGORY_LABELS } from '@/utils/formatters';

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
      'Connect cleanup drives and lake restoration campaigns directly to documented waste recovery records and site resolution logs.',
  },
];

const TEAM_ROLES = [
  {
    role: 'NSS Student Engineering & Product Team',
    focus: 'Full-stack platform design, geospatial mapping, and Row Level Security architecture.',
  },
  {
    role: 'Field Verification Volunteers',
    focus: 'Site inspection, photographic confirmation, and volunteer cleanup coordination.',
  },
  {
    role: 'Environmental Literacy Contributors',
    focus: 'Curating accessible citizen guides on stormwater runoff, composting, and polymer sorting.',
  },
];

export function AboutPage() {
  const { isDemoMode } = useAuth();
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [wasteRecords, setWasteRecords] = useState<WasteCollectionRecord[]>([]);

  useEffect(() => {
    Promise.all([
      dataService.listPublicReports(),
      dataService.listActivities(),
      dataService.listWasteRecords(),
    ]).then(([rep, act, waste]) => {
      setReports(rep);
      setActivities(act);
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
      activities.map((act) => ({
        id: act.id,
        title: act.title,
        tag: `${ACTIVITY_CATEGORY_LABELS[act.category]} · ${act.is_demo ? 'Demo Site' : 'Verified Drive'}`,
        caption: act.description,
        imageUrl: act.image_url,
        to: `/community-activities?event=${encodeURIComponent(act.id)}`,
      })),
    [activities],
  );

  return (
    <div>
      {/* SEC 1: Hero Band with gentle floating emblem */}
      <section className="relative overflow-hidden bg-[#173D32] text-[#F6F5EF] border-b border-[#265647]">
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:grid-cols-2">
          <MotionReveal variant="slide-left" className="flex flex-col gap-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A9BFA7]">
              Project Background &amp; NSS Context
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white md:text-5xl leading-[1.12]">
              About ECOGUARD
            </h1>
            <p className="max-w-xl text-base sm:text-lg text-[#D5E0D5] leading-relaxed">
              <span className="font-semibold text-white">ECOGUARD</span> is a civic environmental management platform founded as an NSS student social-impact initiative on the belief that cleaner rivers and neighborhoods require shared, verifiable action.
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

      {/* SEC 2: Narrative + Live Ledger Telemetry Cards */}
      <section className="py-16 md:py-22 bg-white border-b border-[#D5DCD2]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6 lg:px-8">
          <MotionReveal variant="fade-up" className="flex max-w-3xl flex-col gap-4 text-base sm:text-lg text-[#4A554E] leading-relaxed">
            <p>
              As a purpose-driven civic platform, <span className="font-semibold text-[#173D32]">ECOGUARD</span> bridges grassroots citizen observation with disciplined verification. Rather than treating cleanups as isolated photo ops, it establishes a continuous workflow across water observation, source waste segregation, and field drives.
            </p>
            <p>
              At its core, <span className="font-semibold text-[#173D32]">ECOGUARD</span> prioritizes honesty: visual citizen submissions never masquerade as certified chemical lab tests, and demonstration metrics are explicitly labeled until connected to live institutional deployments.
            </p>
          </MotionReveal>

          <div className="grid gap-4 sm:grid-cols-2">
            <MotionReveal variant="fade-up" delayMs={80}>
              <div className="bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm p-6 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#526057]">
                    Documented Waste Cleared
                  </p>
                  <span className="text-[11px] px-2 py-0.5 bg-[#ECEFE8] text-[#526057] rounded-sm">
                    {isDemoMode ? 'Sample Data' : 'Live DB'}
                  </span>
                </div>
                <p className="font-display text-3xl font-bold text-[#173D32] tabular-nums">
                  {totalWasteKg} kg
                </p>
              </div>
            </MotionReveal>

            <MotionReveal variant="fade-up" delayMs={160}>
              <div className="bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm p-6 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#526057]">
                    Logged Public Observations
                  </p>
                  <span className="text-[11px] px-2 py-0.5 bg-[#ECEFE8] text-[#526057] rounded-sm">
                    {isDemoMode ? 'Sample Data' : 'Live DB'}
                  </span>
                </div>
                <p className="font-display text-3xl font-bold text-[#32745A] tabular-nums">
                  {reports.length}
                </p>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* SEC 3: Scroll-Expanding Divider + Rotating Dual-Arc Mission & Vision Medallions */}
      <section className="py-20 bg-[#F6F5EF] border-b border-[#D5DCD2]">
        <MissionVisionRings
          missionTitle="Make local environmental action verifiable"
          missionBody="Provide everyday citizens and student volunteers with practical digital tools to document water and waste hazards accurately, learn source segregation, and coordinate local remediation."
          visionTitle="Cleaner watersheds through civic stewardship"
          visionBody="Foster neighborhoods where storm drains remain clear of plastics, household waste is cleanly separated at source, and community volunteers collaborate with transparent shared data."
        />
      </section>

      {/* SEC 4: Projects & Field Drives Depth Carousel */}
      <section className="py-16 md:py-24 bg-[#ECEFE8] border-b border-[#D5DCD2]">
        <DepthCarousel
          heading="Projects & Civic Field Drives"
          subheading="Hover the active initiative to jump directly to volunteer registration and site details."
          slides={slides}
        />
      </section>

      {/* Sticky Scroll-Scrubbed Narrative Statement */}
      <ScrollWordReveal
        eyebrow="Civic Commitment"
        statement="Clean rivers begin on neighborhood streets—when observations are verified honestly, waste is sorted at source, and students act together."
      />

      {/* SEC 5: Core Values Semicircular Arc with Spin-Pop Nodes */}
      <CoreValuesArc />

      {/* Objectives Ledger */}
      <section className="py-16 bg-[#ECEFE8] border-b border-[#D5DCD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MotionReveal variant="fade-down" className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#32745A] mb-1">
              Platform Design Goals
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
              Core project objectives
            </h2>
          </MotionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OBJECTIVES.map((obj, idx) => (
              <MotionReveal key={obj.code} variant="fade-up" delayMs={idx * 80}>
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
      </section>

      {/* SEC 6: Directional Split — Team Structure & Institutional Transparency */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start overflow-hidden">
          <MotionReveal variant="slide-left" className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A]">
              <Users className="w-4 h-4" />
              Initiative Structure
            </div>
            <h2 className="font-display text-2xl font-bold text-[#173D32]">
              Collaborative working groups
            </h2>
            <div className="divide-y divide-[#D5DCD2] border border-[#D5DCD2] bg-white rounded-sm">
              {TEAM_ROLES.map((item, idx) => (
                <MotionReveal key={item.role} variant="fade-up" delayMs={idx * 100}>
                  <div className="p-5">
                    <h3 className="font-display text-base font-bold text-[#173D32]">{item.role}</h3>
                    <p className="text-sm text-[#4A554E] mt-1">{item.focus}</p>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </MotionReveal>

          <MotionReveal variant="slide-right" delayMs={120} className="lg:col-span-5">
            <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32]">
                  <ShieldCheck className="w-4 h-4 text-[#32745A]" />
                  Institutional Transparency
                </div>
                <h3 className="font-display text-xl font-bold text-[#173D32]">
                  Honest demonstration &amp; deployment scope
                </h3>
                <p className="text-sm text-[#4A554E] leading-relaxed">
                  ECOGUARD is engineered as a student-led NSS environmental civic-tech platform ready for local college or municipal deployment with Supabase authentication and Row Level Security. Sample records displayed prior to live deployment are explicitly marked as demonstration data and do not claim official municipal or government endorsement.
                </p>
              </div>
              <Link
                to="/contact"
                className="nav-press-feedback inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                Contact the Project Desk
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </MotionReveal>
        </div>
      </section>
    </div>
  );
}
