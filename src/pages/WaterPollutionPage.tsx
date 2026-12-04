import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Droplets, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { MotionReveal, ScrollExpandBar } from '@/components/common/MotionPrimitives';
import { StatusBadge } from '@/components/common/StatusBadge';
import { WaterReportForm } from '@/features/water/WaterReportForm';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport } from '@/types';
import { formatDate } from '@/utils/formatters';

const POLLUTION_SOURCES = [
  {
    title: 'Untreated Domestic Sewage & Greywater',
    detail:
      'Broken sewer lines or unsewered outfalls introduce organic load and pathogens into urban streams, depleting dissolved oxygen.',
  },
  {
    title: 'Stormwater Runoff & Street Litter',
    detail:
      'Roadside drains carry plastics, vehicle oil residues, and construction silt directly into lakes and rivers without filtration.',
  },
  {
    title: 'Solid Waste Dumping on Embankments',
    detail:
      'Dumping mixed garbage along riverbanks leaches contaminants during rain and obstructs natural floodplain channels.',
  },
  {
    title: 'Suspected Industrial or Chemical Discharge',
    detail:
      'Unusual discoloration, persistent surface sheen, or chemical odor warrants immediate documentation and escalation to testing authorities.',
  },
];

const PREVENTION_PRACTICES = [
  'Never pour cooking oil, paint solvents, or unused medicines down household drains.',
  'Keep plastics, wrappers, and dry leaves clear of roadside storm grates.',
  'Use phosphate-free detergents where feasible and avoid washing vehicles near open streams.',
  'Document recurring outfall anomalies early with date, landmark, and clear photographs.',
];

export function WaterPollutionPage() {
  const [waterReports, setWaterReports] = useState<EnvironmentalReport[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = () => {
    setLoading(true);
    dataService
      .listPublicReports()
      .then((all) => setWaterReports(all.filter((r) => r.issue_type === 'water_pollution')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, []);

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] overflow-hidden pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <MotionReveal variant="slide-left" className="lg:col-span-7">
            <Breadcrumbs inverted items={[{ label: 'Water Pollution' }]} />
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--hero-primary)] mb-3">
              <Droplets className="w-4 h-4" />
              Watershed Stewardship &amp; Reporting
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
              Protecting local rivers, lakes, and urban storm drains
            </h1>
            <p className="text-base text-[var(--hero-muted)] leading-relaxed max-w-2xl mb-6">
              Healthy freshwater ecosystems depend on rapid community observation and upstream prevention. Learn how water contamination enters local catchments and log visual observations for field verification.
            </p>
            <a
              href="#water-report-form"
              className="nav-press-feedback inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 transition-opacity"
            >
              Log a Water Observation
              <ArrowRight className="w-4 h-4" />
            </a>
          </MotionReveal>
          <MotionReveal variant="slide-right" delayMs={120} className="lg:col-span-5">
            <img
              src="/images/water-pollution.jpg"
              alt="Documented plastic waste and runoff foam along an urban canal"
              width={800}
              height={600}
              className="w-full h-64 lg:h-72 object-cover rounded-xl border border-white/15 shadow-xl"
            />
          </MotionReveal>
        </div>
      </section>

      {/* Scientific Verification Disclaimer */}
      <div className="bg-[#72adfb]/10 border-b border-[#72adfb]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-[var(--foreground)]">
          <AlertCircle className="w-4 h-4 text-[var(--hero-primary)] shrink-0 mt-0.5" />
          <p>
            <strong>Scientific Accuracy Notice:</strong> Citizen entries represent visual field observations requiring verification. ECOGUARD never classifies unverified submissions as laboratory-confirmed chemical or biological contamination.
          </p>
        </div>
      </div>

      {/* Sources & Effects Editorial Band */}
      <section className="py-16 bg-[var(--background)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollExpandBar className="mb-10" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              <MotionReveal variant="fade-down">
                <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-1">
                  Contamination Pathways
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
                  Common sources &amp; types of water pollution
                </h2>
              </MotionReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {POLLUTION_SOURCES.map((src, idx) => (
                  <MotionReveal key={src.title} variant="fade-up" delayMs={idx * 80}>
                    <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 h-full">
                      <h3 className="font-serif text-base font-bold text-[var(--foreground)] mb-2">
                        {src.title}
                      </h3>
                      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{src.detail}</p>
                    </div>
                  </MotionReveal>
                ))}
              </div>
            </div>

            <MotionReveal variant="slide-right" delayMs={120} className="lg:col-span-5 space-y-6">
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
                <h3 className="font-serif text-lg font-bold text-[var(--foreground)] mb-3">
                  Ecosystem &amp; Community Effects
                </h3>
                <ul className="space-y-3 text-sm text-[var(--muted-foreground)]">
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[var(--hero-primary)] tabular-nums">01.</span>
                    <span>Oxygen depletion from sewage and organic runoff triggers algal blooms and fish mortality.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[var(--hero-primary)] tabular-nums">02.</span>
                    <span>Blocked culverts and plastic-clogged drains amplify localized monsoon flooding.</span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[var(--hero-primary)] tabular-nums">03.</span>
                    <span>Contaminated surface water threatens peri-urban agriculture and shallow groundwater recharge.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 rounded-xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)] mb-3">
                  <ShieldCheck className="w-4 h-4" />
                  Household Prevention Methods
                </div>
                <ul className="space-y-2 text-sm text-[var(--brand-green-ink)]">
                  {PREVENTION_PRACTICES.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span className="text-[var(--brand-green)] font-bold">&bull;</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* Reported Water Locations + Reporting Form */}
      <section id="water-report-form" className="py-16 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <WaterReportForm onSubmitted={() => loadReports()} />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                  Reported Water Locations
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Publicly approved citizen field observations
                </p>
              </div>
              <Link
                to="/community-map?type=water_pollution"
                className="text-xs font-semibold text-[var(--hero-primary)] underline underline-offset-4"
              >
                View on Map
              </Link>
            </div>

            {loading ? (
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-sm text-[var(--muted-foreground)]">
                Loading reported locations...
              </div>
            ) : waterReports.length === 0 ? (
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-sm text-[var(--muted-foreground)]">
                No public water observations recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {waterReports.map((rep) => (
                  <article
                    key={rep.id}
                    className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--muted-foreground)]">
                        {rep.reference_code}
                      </span>
                      <StatusBadge status={rep.status} />
                    </div>
                    <h3 className="font-serif text-sm font-bold text-[var(--foreground)]">
                      {rep.location_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
                      <span>{rep.water_body_type ?? 'Water Body'}</span>
                      <span>&middot;</span>
                      <span>{rep.category}</span>
                      <span>&middot;</span>
                      <span className="tabular-nums">{formatDate(rep.observed_date)}</span>
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] line-clamp-2">{rep.description}</p>
                    <div className="pt-1 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
                        <MapPin className="w-3 h-3 text-[var(--hero-primary)]" />
                        {rep.latitude && rep.longitude
                          ? `${rep.latitude.toFixed(4)}, ${rep.longitude.toFixed(4)}`
                          : 'Coordinates pending'}
                      </span>
                      <Link
                        to={`/track-report?code=${encodeURIComponent(rep.reference_code)}`}
                        className="font-semibold text-[var(--brand-green)] hover:underline"
                      >
                        Inspect Timeline &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
