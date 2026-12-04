import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  Eye,
  HeartHandshake,
  MousePointerClick,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export type MotionVariant =
  | 'fade-up'
  | 'fade-down'
  | 'slide-left'
  | 'slide-right'
  | 'zoom-in'
  | 'card-pop'
  | 'spin-pop';

interface MotionRevealProps {
  children: ReactNode;
  variant?: MotionVariant;
  delayMs?: number;
  className?: string;
}

/**
 * Scroll-triggered entrance wrapper replicating EcoSaver's directional,
 * zoom, spin-pop, and card-spring motion states while respecting reduced motion.
 */
export function MotionReveal({
  children,
  variant = 'fade-up',
  delayMs = 0,
  className = '',
}: MotionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-variant={variant}
      data-visible={visible ? 'true' : 'false'}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`motion-reveal ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Scroll-expanding horizontal accent bar (40px -> 840px) triggered by viewport scroll progress.
 */
export function ScrollExpandBar({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // 0 when bottom enters viewport, 1 when element reaches upper third
      const raw = (vh - rect.top) / (vh * 0.65);
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const widthPx = Math.round(40 + progress * 800);

  return (
    <div ref={ref} className={`flex w-full justify-center ${className}`}>
      <div
        className="mx-auto h-1 rounded-full transition-[width] duration-150 ease-out"
        style={{
          width: `${widthPx}px`,
          maxWidth: '100%',
          background: 'linear-gradient(90deg, #32745A 0%, #4B9EB4 100%)',
        }}
      />
    </div>
  );
}

/**
 * Sticky scroll-illuminated word-by-word narrative statement (native CSS sticky, no scroll-jacking).
 */
export function ScrollWordReveal({
  eyebrow,
  statement,
}: {
  eyebrow: string;
  statement: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = el.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) {
        setProgress(1);
        return;
      }
      const raw = -rect.top / totalScrollable;
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const words = statement.split(' ');

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[var(--hero-bg)] text-[var(--hero-fg)] h-[180vh] sm:h-[210vh]"
    >
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center px-4 sm:px-6 text-center overflow-hidden">
        <div className="text-xs sm:text-sm uppercase tracking-[0.25em] text-[var(--hero-muted)] font-medium mb-6">
          {eyebrow}
        </div>
        <p className="max-w-4xl flex flex-wrap justify-center gap-x-[0.3em] gap-y-1.5 font-serif text-2xl sm:text-3xl md:text-4xl font-semibold leading-[1.35]">
          {words.map((word, idx) => {
            const start = idx / words.length;
            const end = (idx + 1) / words.length;
            const wordOpacity = Math.max(
              0.12,
              Math.min(1, (progress - start * 0.85) / Math.max(0.08, end - start * 0.85)),
            );

            return (
              <span key={`${word}-${idx}`} className="relative inline-flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none opacity-20 blur-[0.5px]"
                >
                  {word}
                </span>
                <span
                  className="absolute inset-0 text-white transition-opacity duration-150"
                  style={{ opacity: wordOpacity }}
                >
                  {word}
                </span>
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}

/**
 * Dual rotating-arc Mission & Vision medallions inspired by EcoSaver's /aboutus medallions.
 */
export function MissionVisionRings({
  missionTitle,
  missionBody,
  visionTitle,
  visionBody,
}: {
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [angle, setAngle] = useState(315);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const ratio = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      setAngle(225 + ratio * 180);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const medallions = [
    {
      label: 'Our Mission',
      title: missionTitle,
      body: missionBody,
      icon: Compass,
      rotation: angle,
      gradient: 'linear-gradient(90deg, #32745A 0%, #4B9EB4 100%)',
    },
    {
      label: 'Our Vision',
      title: visionTitle,
      body: visionBody,
      icon: Target,
      rotation: 540 - angle,
      gradient: 'linear-gradient(90deg, #4B9EB4 0%, #A9BFA7 100%)',
    },
  ];

  return (
    <div ref={sectionRef} className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollExpandBar className="mb-12" />

      <div className="flex flex-col md:flex-row items-center justify-center gap-10 lg:gap-16">
        {medallions.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="group relative flex-shrink-0 w-[min(350px,88vw)] h-[min(350px,88vw)] sm:w-[380px] sm:h-[380px] lg:w-[420px] lg:h-[420px]"
            >
              {/* Rotating gradient arc */}
              <div className="absolute inset-0 overflow-hidden rounded-full">
                <div
                  className="absolute inset-0 transition-transform duration-300 ease-out group-hover:scale-105"
                  style={{
                    background: item.gradient,
                    clipPath: 'polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)',
                    transform: `rotate(${item.rotation}deg)`,
                  }}
                />
              </div>

              {/* Gap ring */}
              <div className="absolute inset-[10%] rounded-full bg-[var(--background)]" />

              {/* Inner medallion */}
              <div className="absolute inset-[14%] rounded-full bg-[var(--hero-bg)] border border-[var(--border)] text-[var(--hero-fg)] flex flex-col items-center justify-center text-center p-6 sm:p-8 shadow-md">
                <div className="w-11 h-11 rounded-full bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110">
                  <Icon className="w-5 h-5 text-[var(--brand-green-ink)]" />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)] mb-1">
                  {item.label}
                </span>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug mb-2">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-[13px] text-[var(--hero-muted)] leading-relaxed line-clamp-4">
                  {item.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface CarouselSlide {
  id: string;
  title: string;
  tag: string;
  caption: string;
  imageUrl: string;
  to: string;
}

/**
 * Depth-scaled interactive showcase carousel matching EcoSaver's "Project and Events" carousel:
 * active slide scale-100 opacity-100, adjacent slides scale-90 opacity-35, hover pulse pointer cue.
 */
export function DepthCarousel({
  heading,
  subheading,
  slides,
}: {
  heading: string;
  subheading?: string;
  slides: CarouselSlide[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setActiveIndex((i) => (i + 1) % slides.length);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6 lg:px-8">
      <MotionReveal variant="fade-down">
        <div className="flex max-w-2xl flex-col gap-2 mx-auto items-center text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--brand-green)]">
            Field Initiatives
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--foreground)]">
            {heading}
          </h2>
          {subheading && <p className="text-sm text-[var(--muted-foreground)]">{subheading}</p>}
        </div>
      </MotionReveal>

      <MotionReveal variant="zoom-in" delayMs={100}>
        <div
          className="relative w-full"
          role="region"
          aria-roledescription="carousel"
          aria-label={heading}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Previous preview (desktop) */}
            <div className="hidden lg:block lg:col-span-2">
              {slides.length > 1 && (() => {
                const prevIdx = (activeIndex - 1 + slides.length) % slides.length;
                const s = slides[prevIdx];
                return (
                  <button
                    type="button"
                    onClick={prev}
                    aria-label={`Previous slide: ${s.title}`}
                    className="w-full text-left transition-all duration-500 scale-90 opacity-35 hover:opacity-60 overflow-hidden rounded-xl border border-[var(--border)]"
                  >
                    <img
                      src={s.imageUrl}
                      alt={s.title}
                      className="w-full h-48 object-cover"
                    />
                  </button>
                );
              })()}
            </div>

            {/* Active focal slide */}
            <div className="lg:col-span-8">
              {(() => {
                const current = slides[activeIndex];
                return (
                  <div className="group relative bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden transition-all duration-500 scale-100 opacity-100 shadow-lg">
                    <div className="relative h-64 sm:h-80 md:h-96 overflow-hidden bg-[var(--hero-bg)]">
                      <img
                        src={current.imageUrl}
                        alt={current.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                      {/* EcoSaver-style pulsing concentric pointer cue on hover */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      >
                        <div className="relative flex items-center justify-center">
                          <div className="eco-pointer-ring absolute h-20 w-20 rounded-full border-2 border-white/80" />
                          <div className="eco-pointer-ring eco-pointer-ring-delay-1 absolute h-20 w-20 rounded-full border-2 border-[#60bc71]" />
                          <div className="eco-pointer-ring eco-pointer-ring-delay-2 absolute h-20 w-20 rounded-full border-2 border-[#72adfb]" />
                          <Link
                            to={current.to}
                            className="pointer-events-auto relative z-10 rounded-full bg-[var(--hero-primary)] p-3.5 text-[var(--hero-primary-foreground)] shadow-lg hover:opacity-90 nav-press-feedback"
                            aria-label={`Open ${current.title}`}
                          >
                            <MousePointerClick className="w-6 h-6" />
                          </Link>
                        </div>
                      </div>

                      <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 text-white">
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#a9e2b0] mb-1">
                          {current.tag}
                        </span>
                        <h3 className="font-serif text-lg sm:text-2xl font-bold text-white">
                          {current.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/80 mt-1 line-clamp-2 max-w-2xl">
                          {current.caption}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Next preview (desktop) */}
            <div className="hidden lg:block lg:col-span-2">
              {slides.length > 1 && (() => {
                const nextIdx = (activeIndex + 1) % slides.length;
                const s = slides[nextIdx];
                return (
                  <button
                    type="button"
                    onClick={next}
                    aria-label={`Next slide: ${s.title}`}
                    className="w-full text-left transition-all duration-500 scale-90 opacity-35 hover:opacity-60 overflow-hidden rounded-xl border border-[var(--border)]"
                  >
                    <img
                      src={s.imageUrl}
                      alt={s.title}
                      className="w-full h-48 object-cover"
                    />
                  </button>
                );
              })()}
            </div>
          </div>

          {/* Controls & indicators */}
          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="p-2 border border-[var(--border)] bg-[var(--card)] rounded-[10px] text-[var(--foreground)] hover:border-[var(--brand-green)] nav-press-feedback"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select slide ${idx + 1}: ${s.title}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? 'w-7 bg-[var(--brand-green)]' : 'w-2 bg-[var(--border)]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="p-2 border border-[var(--border)] bg-[var(--card)] rounded-[10px] text-[var(--foreground)] hover:border-[var(--brand-green)] nav-press-feedback"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </MotionReveal>
    </div>
  );
}

const CORE_VALUES = [
  {
    id: 'equity',
    title: 'Community Equity',
    tagline: 'Shared responsibility across campuses and neighborhoods',
    description:
      'Clean water and safe waste collection should not depend on ward boundaries. ECOGUARD welcomes citizens, sanitation staff feedback, and student volunteers equally.',
    icon: HeartHandshake,
  },
  {
    id: 'stewardship',
    title: 'Watershed Stewardship',
    tagline: 'Upstream prevention before downstream cleanup',
    description:
      'Every roadside storm drain feeds local streams and lakes. We prioritize keeping single-use plastics and runoff pollutants out of urban catchments.',
    icon: Droplets,
  },
  {
    id: 'integrity',
    title: 'Scientific Honesty',
    tagline: 'Never conflating visual reports with lab certainty',
    description:
      'Citizen photos flag locations rapidly, while authorized verification and formal testing confirm facts. Unverified entries are never presented as certified contamination.',
    icon: ShieldCheck,
  },
  {
    id: 'transparency',
    title: 'Ledger Transparency',
    tagline: 'Auditable status histories and honest metrics',
    description:
      'Every report transition—verified, in progress, resolved, or rejected with reason—lives in an immutable timeline backed by structured field verification.',
    icon: Eye,
  },
  {
    id: 'participation',
    title: 'Collective Action',
    tagline: 'Turning reports into organized field drives',
    description:
      'Verified waste accumulations connect directly to NSS volunteer drives, documented weighing logs, and practical household segregation clinics.',
    icon: Users,
  },
];

// Semicircular coordinates matching EcoSaver's 5-node Core Values arc on desktop
const ARC_POSITIONS = [
  { left: '14%', top: '86%' },
  { left: '28%', top: '34%' },
  { left: '50%', top: '16%' },
  { left: '72%', top: '34%' },
  { left: '86%', top: '86%' },
];

/**
 * Interactive Core Values Semicircular Arc (desktop) & tab bar (mobile)
 * replicating EcoSaver's spin-pop buttons (-180deg -> 0) and central spring detail card.
 */
export function CoreValuesArc() {
  const [selectedIdx, setSelectedIdx] = useState(2);
  const active = CORE_VALUES[selectedIdx];

  return (
    <section className="bg-[var(--hero-bg)] text-[var(--hero-fg)] py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-5xl mx-auto">
        <MotionReveal variant="fade-down" className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#a9e2b0] mb-2">
            Civic Principles
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Core Values Guiding ECOGUARD
          </h2>
          <p className="text-sm text-[var(--hero-muted)] mt-2">
            Select any value node along the arc to inspect how it governs our reporting, mapping, and field drives.
          </p>
        </MotionReveal>

        {/* Desktop Semicircular Arc */}
        <div className="hidden md:block relative mx-auto mb-10" style={{ width: '760px', maxWidth: '100%', height: '320px' }}>
          {/* Subtle connecting arc line */}
          <svg
            viewBox="0 0 760 320"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 106 275 A 280 245 0 0 1 654 275"
              fill="none"
              stroke="#60bc71"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          </svg>

          {CORE_VALUES.map((val, idx) => {
            const Icon = val.icon;
            const pos = ARC_POSITIONS[idx];
            const isSelected = idx === selectedIdx;
            return (
              <div
                key={val.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: pos.left, top: pos.top }}
              >
                <MotionReveal variant="spin-pop" delayMs={idx * 90}>
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-label={val.title}
                    aria-pressed={isSelected}
                    className={`relative flex flex-col items-center justify-center rounded-full shadow-md nav-press-feedback cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? 'w-24 h-24 bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] ring-4 ring-[#60bc71]/60 scale-110'
                        : 'w-20 h-20 bg-[#101b14] text-[#ebf0ea] border border-[#26342b] hover:border-[#60bc71] hover:scale-105'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isSelected ? 'text-[var(--hero-primary-foreground)]' : 'text-[#60bc71]'}`} />
                    <span className="text-[10px] font-semibold mt-1 px-1 text-center leading-tight">
                      {val.title.split(' ')[0]}
                    </span>
                  </button>
                </MotionReveal>
              </div>
            );
          })}
        </div>

        {/* Mobile Pill Selector */}
        <div className="flex md:hidden flex-wrap justify-center gap-2 mb-8">
          {CORE_VALUES.map((val, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={val.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-2 text-xs font-semibold rounded-[10px] border nav-press-feedback ${
                  isSelected
                    ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                    : 'bg-[#101b14] text-[#a3aea3] border-[#26342b]'
                }`}
              >
                {val.title}
              </button>
            );
          })}
        </div>

        {/* Central Elevated Detail Card with swap animation */}
        <MotionReveal variant="card-pop" delayMs={180}>
          <div
            key={active.id}
            className="eco-panel-swap bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] rounded-xl mx-auto max-w-xl p-7 sm:p-9 text-center shadow-lg"
          >
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--brand-green-soft)] text-[var(--brand-green)] mb-3">
              <active.icon className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
              {active.title}
            </h3>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)] mt-1 mb-3">
              {active.tagline}
            </div>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              {active.description}
            </p>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
