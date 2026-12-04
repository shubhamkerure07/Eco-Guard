import { ArrowRight, Check, Leaf, Recycle, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { MotionReveal, ScrollExpandBar } from '@/components/common/MotionPrimitives';
import { WASTE_STREAM_META } from '@/data/educationalData';
import { WasteSegregationWidget } from '@/features/waste/WasteSegregationWidget';
import type { WasteStream } from '@/types';

const STREAM_ORDER: WasteStream[] = [
  'wet_waste',
  'dry_waste',
  'plastic_waste',
  'e_waste',
  'hazardous_waste',
];

export function WasteManagementPage() {
  return (
    <div>
      {/* Editorial Header */}
      <section className="bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] overflow-hidden pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <MotionReveal variant="slide-left" className="lg:col-span-7">
            <Breadcrumbs inverted items={[{ label: 'Waste Management' }]} />
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-3">
              <Recycle className="w-4 h-4" />
              Source Segregation &amp; Material Recovery
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
              Practical waste management begins before the bin leaves home
            </h1>
            <p className="text-base text-[var(--hero-muted)] leading-relaxed max-w-2xl mb-6">
              Effective recycling and composting depend on keeping wet organics, dry recyclables, plastics, electronics, and hazardous materials separate at the point of generation. Use the interactive segregation guide below to check proper handling.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#segregation-tool"
                className="nav-press-feedback px-5 py-3 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
              >
                Use Segregation Selector
              </a>
              <Link
                to="/report-issue?type=waste_dumping"
                className="nav-press-feedback inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-white/25 text-white rounded-[10px] hover:bg-white/10"
              >
                Report Illegal Dumping
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal variant="slide-right" delayMs={120} className="lg:col-span-5">
            <img
              src="/images/waste-segregation.jpg"
              alt="Clean community waste segregation point with separated bins"
              width={800}
              height={600}
              className="w-full h-64 lg:h-72 object-cover rounded-xl border border-white/15 shadow-xl"
            />
          </MotionReveal>
        </div>
      </section>

      {/* 5-Stream Overview Table */}
      <section className="py-16 bg-[var(--background)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollExpandBar className="mb-10" />
          <MotionReveal variant="fade-down" className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-1">
              Five-Stream Framework
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
              Waste segregation categories at a glance
            </h2>
          </MotionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {STREAM_ORDER.map((stream, idx) => {
              const meta = WASTE_STREAM_META[stream];
              return (
                <MotionReveal key={stream} variant="fade-up" delayMs={idx * 70}>
                  <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-between h-full">
                    <div>
                      <div
                        className="w-full h-1.5 rounded-full mb-4"
                        style={{ backgroundColor: meta.accentColor }}
                      />
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">
                        {meta.binName}
                      </div>
                      <h3 className="font-serif text-base font-bold text-[var(--foreground)] mb-2">
                        {meta.label}
                      </h3>
                      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{meta.summary}</p>
                    </div>
                  </div>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Waste Segregation Selector Widget */}
      <section id="segregation-tool" className="py-16 bg-[var(--muted)] border-b border-[var(--border)]">
        <MotionReveal variant="zoom-in" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WasteSegregationWidget />
        </MotionReveal>
      </section>

      {/* Realistic Recycling + Composting Split */}
      <section className="py-16 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--hero-primary)]">
              <Recycle className="w-4 h-4" />
              Realistic Recycling Expectations
            </div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              What recycling systems actually accept—and why items get rejected
            </h2>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              Placing an item in a dry bin does not guarantee recycling if it is food-soiled or composed of fused multi-material layers. Cleanliness and polymer separation determine real recovery rates.
            </p>
            <ul className="space-y-3 text-sm text-[var(--muted-foreground)] pt-2">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--foreground)]">High recovery value:</strong> Clean PET (#1) bottles, rigid HDPE (#2) containers, aluminum cans, intact glass jars, and dry flattened cardboard.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--foreground)]">Conditional / specialized:</strong> Multi-layer chip packets and laminated pouches require specialized co-processing rather than standard mechanical recycling.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--foreground)]">Common contaminants:</strong> Greasy food boxes, wet organic residue, and broken ceramics mixed with glass bottles downgrade entire dry bales.
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6 bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col">
            <img
              src="/images/composting-workshop.jpg"
              alt="Volunteers inspecting dark organic compost beside wooden aerated bins"
              width={800}
              height={500}
              loading="lazy"
              className="w-full h-52 object-cover border-b border-[var(--border)]"
            />
            <div className="p-6 sm:p-8 space-y-3 flex-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                <Leaf className="w-4 h-4" />
                Community &amp; Home Composting Guide
              </div>
              <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
                Aerobic composting in 4 practical rules
              </h2>
              <ol className="space-y-2 text-sm text-[var(--muted-foreground)] list-decimal pl-5">
                <li>Use perforated terracotta pots or slatted wooden bins to maintain continuous airflow.</li>
                <li>Layer 1 part moist kitchen peels (&ldquo;greens&rdquo;) with 1.5 parts dry leaves or coco-peat (&ldquo;browns&rdquo;).</li>
                <li>Keep moisture like a wrung sponge—if odor develops, mix in more dry leaves and turn weekly.</li>
                <li>Avoid dumping meat, dairy, or plastic-lined wrappers into open backyard compost pits.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
