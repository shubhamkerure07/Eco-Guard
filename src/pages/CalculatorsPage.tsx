import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Download,
  Droplets,
  Recycle,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useToast } from '@/contexts/ToastContext';

type WeightUnit = 'kg' | 'g';

interface WasteInputs {
  wet: string;
  dry: string;
  plastic: string;
  ewaste: string;
  other: string;
  unit: WeightUnit;
}

interface WaterInputs {
  members: string;
  bathing: string;
  laundry: string;
  kitchen: string;
  cleaning: string;
  other: string;
}

const DEFAULT_WASTE: WasteInputs = {
  wet: '3.5',
  dry: '1.8',
  plastic: '0.9',
  ewaste: '0.2',
  other: '0.4',
  unit: 'kg',
};

const DEFAULT_WATER: WaterInputs = {
  members: '4',
  bathing: '180',
  laundry: '110',
  kitchen: '75',
  cleaning: '60',
  other: '45',
};

function parseNonNegative(val: string): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

function downloadTextReport(filename: string, body: string) {
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function CalculatorsPage() {
  const { showToast } = useToast();
  const [waste, setWaste] = useState<WasteInputs>(DEFAULT_WASTE);
  const [water, setWater] = useState<WaterInputs>(DEFAULT_WATER);

  const wasteResult = useMemo(() => {
    const multiplierToKg = waste.unit === 'g' ? 0.001 : 1;
    const items = [
      { key: 'wet', label: 'Wet / Organic', raw: parseNonNegative(waste.wet), color: '#60bc71' },
      { key: 'dry', label: 'Dry Recyclables', raw: parseNonNegative(waste.dry), color: '#4b9eb4' },
      { key: 'plastic', label: 'Plastic Packaging', raw: parseNonNegative(waste.plastic), color: '#72adfb' },
      { key: 'ewaste', label: 'E-Waste', raw: parseNonNegative(waste.ewaste), color: '#d49a42' },
      { key: 'other', label: 'Other / Reject', raw: parseNonNegative(waste.other), color: '#7d8a82' },
    ];

    const totalRaw = items.reduce((s, i) => s + i.raw, 0);
    const totalKg = totalRaw * multiplierToKg;

    const breakdown = items.map((i) => ({
      ...i,
      kg: i.raw * multiplierToKg,
      percent: totalRaw > 0 ? Math.round((i.raw / totalRaw) * 1000) / 10 : 0,
    }));

    const recs: string[] = [];
    const wetPct = breakdown[0].percent;
    const plasticPct = breakdown[2].percent;
    const ewasteVal = breakdown[3].raw;
    const otherPct = breakdown[4].percent;

    if (totalRaw === 0) {
      recs.push('Enter non-zero waste quantities above to generate tailored sorting guidance.');
    } else {
      if (wetPct >= 40) {
        recs.push(
          `Wet organic waste accounts for ${wetPct}% of your total. Aerobic home or society composting can divert this fraction away from landfill methane generation.`,
        );
      }
      if (plasticPct >= 15) {
        recs.push(
          `Plastic makes up ${plasticPct}% of your stream. Keep PET/HDPE containers dry and rinsed, and bundle flexible pouches intact before dry-waste collection.`,
        );
      }
      if (ewasteVal > 0) {
        recs.push(
          'E-waste detected: tape battery terminals and store chargers/electronics separately for an authorized e-waste drop-off point—never place in general garbage.',
        );
      }
      if (otherPct >= 20) {
        recs.push(
          `Other/reject waste is ${otherPct}%. Review whether cardboard, glass, or kitchen peels can be separated cleanly to reduce non-recoverable reject volume.`,
        );
      }
      if (recs.length === 0) {
        recs.push('Your entered stream is well balanced. Keep wet, dry, and hazardous items in separate containers until collection.');
      }
    }

    return { totalRaw, totalKg, breakdown, recs };
  }, [waste]);

  const waterResult = useMemo(() => {
    const members = Math.max(1, Math.round(parseNonNegative(water.members) || 1));
    const bathing = parseNonNegative(water.bathing);
    const laundry = parseNonNegative(water.laundry);
    const kitchen = parseNonNegative(water.kitchen);
    const cleaning = parseNonNegative(water.cleaning);
    const other = parseNonNegative(water.other);

    const dailyLiters = bathing + laundry + kitchen + cleaning + other;
    const monthlyLiters = dailyLiters * 30;
    const perPersonDaily = dailyLiters / members;

    const categories = [
      { label: 'Bathing', liters: bathing },
      { label: 'Laundry', liters: laundry },
      { label: 'Kitchen', liters: kitchen },
      { label: 'Cleaning', liters: cleaning },
      { label: 'Other', liters: other },
    ];

    const recs: string[] = [];
    if (dailyLiters === 0) {
      recs.push('Enter daily liter estimates across household activities to view usage ratios.');
    } else {
      if (perPersonDaily > 135) {
        recs.push(
          `Estimated per-person consumption (${perPersonDaily.toFixed(1)} L/day) exceeds the typical urban benchmark of 135 L/person/day. Low-flow tap aerators and shorter showers help lower demand.`,
        );
      } else {
        recs.push(
          `Estimated per-person consumption (${perPersonDaily.toFixed(1)} L/day) is within or below the 135 L/person/day urban domestic benchmark.`,
        );
      }
      if (laundry > dailyLiters * 0.28) {
        recs.push('Laundry is a high share of daily usage—running full machine loads reduces water and detergent discharge into drains.');
      }
      if (cleaning > dailyLiters * 0.2) {
        recs.push('Using a bucket and mop instead of running hoses for floors or vehicles cuts outdoor cleaning runoff.');
      }
      if (kitchen > 0) {
        recs.push('Keep cooking oil and food solids out of sink drains; reuse final vegetable-rinse water for potted plants.');
      }
    }

    return { members, dailyLiters, monthlyLiters, perPersonDaily, categories, recs };
  }, [water]);

  const handleDownloadWaste = () => {
    const lines = [
      'ECOGUARD — WASTE IMPACT CALCULATOR REPORT',
      `Generated: ${new Date().toISOString()}`,
      'Formula: Total = Sum of entered categories; Category % = (Category / Total) * 100',
      '',
      `Total Recorded Waste: ${wasteResult.totalRaw.toFixed(2)} ${waste.unit} (${wasteResult.totalKg.toFixed(3)} kg)`,
      '',
      'Category Breakdown:',
      ...wasteResult.breakdown.map(
        (b) => `- ${b.label}: ${b.raw.toFixed(2)} ${waste.unit} (${b.percent}%)`,
      ),
      '',
      'Segregation Recommendations:',
      ...wasteResult.recs.map((r) => `* ${r}`),
      '',
      'Disclaimer: Estimation tool only; does not replace physical waste audits or scientific certification.',
    ];
    downloadTextReport(`ecoguard-waste-estimate-${new Date().toISOString().slice(0, 10)}.txt`, lines.join('\n'));
    showToast('Waste breakdown report downloaded.', 'success');
  };

  const handleDownloadWater = () => {
    const lines = [
      'ECOGUARD — HOUSEHOLD WATER USAGE ESTIMATE',
      `Generated: ${new Date().toISOString()}`,
      'Formulas: Daily = Sum of activity liters; Monthly = Daily * 30; Per-Person = Daily / Household Members',
      '',
      `Household Members: ${waterResult.members}`,
      `Estimated Daily Consumption: ${waterResult.dailyLiters.toFixed(1)} L/day`,
      `Estimated Monthly Consumption (30 days): ${waterResult.monthlyLiters.toFixed(1)} L/month`,
      `Estimated Per-Person Daily Usage: ${waterResult.perPersonDaily.toFixed(1)} L/person/day`,
      '',
      'Activity Breakdown:',
      ...waterResult.categories.map((c) => `- ${c.label}: ${c.liters.toFixed(1)} L/day`),
      '',
      'Water Conservation Recommendations:',
      ...waterResult.recs.map((r) => `* ${r}`),
      '',
      'Disclaimer: Estimation model based on user inputs; does not measure water quality or contamination.',
    ];
    downloadTextReport(`ecoguard-water-estimate-${new Date().toISOString().slice(0, 10)}.txt`, lines.join('\n'));
    showToast('Water usage estimate downloaded.', 'success');
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto">
          <div className="flex justify-center">
            <Breadcrumbs items={[{ label: 'Environmental Calculators' }]} />
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-green)] mb-2">
            <Calculator className="w-4 h-4" />
            Transparent Household Estimation Tools
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[var(--foreground)]">
            Environmental Calculator Centre
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
            Evaluate household waste composition and daily domestic water demand using open arithmetic formulas. Edit inputs anytime, reset defaults, or download your summary report.
          </p>
        </div>

        <div className="p-4 bg-[#d49a42]/15 border border-[#d49a42]/40 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-[#e8be74] dark:text-[#e8be74] text-[#7a5214]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#d49a42]" />
          <span className="text-[var(--foreground)]/90">
            <strong>Methodology Disclosure:</strong> Calculations rely strictly on your entered estimates and transparent arithmetic (<code className="font-mono">Monthly = Daily × 30</code>, <code className="font-mono">Per-Person = Daily ÷ Members</code>). They do not measure physical water pollution or provide certified environmental audits.
          </span>
        </div>

        {/* CALCULATOR 1: WASTE IMPACT CALCULATOR */}
        <section className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xl">
          <div className="px-6 py-4 bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Recycle className="w-5 h-5" />
              <div>
                <h2 className="font-serif text-xl font-bold">
                  Calculator 1: Waste Impact &amp; Segregation Breakdown
                </h2>
                <p className="text-xs opacity-85">
                  Formula: Total = Σ(Streams) · Share % = (Stream ÷ Total) × 100
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWaste(DEFAULT_WASTE)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-current/25 rounded-lg hover:bg-black/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleDownloadWaste}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-lg hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                Download Report
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                  Measurement Unit
                </label>
                <select
                  value={waste.unit}
                  onChange={(e) => setWaste((w) => ({ ...w, unit: e.target.value as WeightUnit }))}
                  className="w-full px-3 py-2 text-sm border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-lg"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="g">Grams (g)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { field: 'wet' as const, label: `Wet Waste (${waste.unit})` },
                  { field: 'dry' as const, label: `Dry Waste (${waste.unit})` },
                  { field: 'plastic' as const, label: `Plastic Waste (${waste.unit})` },
                  { field: 'ewaste' as const, label: `E-Waste (${waste.unit})` },
                  { field: 'other' as const, label: `Other Waste (${waste.unit})` },
                ].map((item) => (
                  <div key={item.field}>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      {item.label}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={waste[item.field]}
                      onChange={(e) => setWaste((w) => ({ ...w, [item.field]: e.target.value }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
                    Total Recorded Waste
                  </div>
                  <div className="font-serif text-3xl font-bold text-[var(--foreground)] tabular-nums mt-1">
                    {wasteResult.totalRaw.toFixed(2)} {waste.unit}
                  </div>
                  {waste.unit === 'g' && (
                    <div className="text-xs text-[var(--muted-foreground)] tabular-nums">
                      Equivalent to {wasteResult.totalKg.toFixed(3)} kg
                    </div>
                  )}
                </div>

                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs uppercase tracking-wider text-[var(--muted-foreground)] mb-1.5">
                    Percentage Distribution
                  </div>
                  <div className="space-y-1 text-xs">
                    {wasteResult.breakdown.map((b) => (
                      <div key={b.key} className="flex items-center justify-between">
                        <span className="text-[var(--muted-foreground)]">{b.label}</span>
                        <span className="font-mono font-semibold tabular-nums">
                          {b.raw.toFixed(1)} {waste.unit} ({b.percent}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="h-44 border border-[var(--border)] bg-[var(--background)] rounded-xl p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={wasteResult.breakdown} layout="vertical" margin={{ left: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis type="number" unit="%" domain={[0, 100]} tick={{ fill: '#a3aea3', fontSize: 11 }} />
                    <YAxis type="category" dataKey="label" width={110} tick={{ fill: '#a3aea3', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        borderColor: 'var(--border)',
                        color: 'var(--foreground)',
                        borderRadius: '8px',
                      }}
                      formatter={(val: number) => [`${val}%`, 'Share']}
                    />
                    <Bar dataKey="percent" radius={[0, 4, 4, 0]}>
                      {wasteResult.breakdown.map((b) => (
                        <Cell key={b.key} fill={b.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                  Segregation Recommendations
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--foreground)]/90">
                  {wasteResult.recs.map((rec) => (
                    <li key={rec} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CALCULATOR 2: HOUSEHOLD WATER USAGE CALCULATOR */}
        <section className="bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xl">
          <div className="px-6 py-4 bg-[#102933] text-white border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Droplets className="w-5 h-5 text-[#72adfb]" />
              <div>
                <h2 className="font-serif text-xl font-bold">
                  Calculator 2: Household Water Usage Estimator
                </h2>
                <p className="text-xs text-[#cbe9f0]">
                  Formulas: Monthly = Daily × 30 · Per-Person = Daily ÷ Members
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWater(DEFAULT_WATER)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-white/25 rounded-lg hover:bg-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleDownloadWater}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-lg hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                Download Report
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                  Number of Household Members
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={water.members}
                  onChange={(e) => setWater((w) => ({ ...w, members: e.target.value }))}
                  className="w-full px-3 py-2 text-sm font-mono border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-lg"
                />
              </div>

              {[
                { field: 'bathing' as const, label: 'Bathing (L/day)' },
                { field: 'laundry' as const, label: 'Laundry (L/day)' },
                { field: 'kitchen' as const, label: 'Kitchen & Drinking (L/day)' },
                { field: 'cleaning' as const, label: 'Cleaning & Mopping (L/day)' },
                { field: 'other' as const, label: 'Other Daily Usage (L/day)' },
              ].map((item) => (
                <div key={item.field}>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    {item.label}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={water[item.field]}
                    onChange={(e) => setWater((w) => ({ ...w, [item.field]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm font-mono border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-lg"
                  />
                </div>
              ))}
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
                    Daily Estimate
                  </div>
                  <div className="font-serif text-2xl font-bold text-[#72adfb] tabular-nums mt-1">
                    {waterResult.dailyLiters.toFixed(0)} L
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">per household / day</div>
                </div>
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
                    Monthly Estimate
                  </div>
                  <div className="font-serif text-2xl font-bold text-[var(--foreground)] tabular-nums mt-1">
                    {waterResult.monthlyLiters.toFixed(0)} L
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">30-day projection</div>
                </div>
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
                    Per-Person Usage
                  </div>
                  <div className="font-serif text-2xl font-bold text-[var(--brand-green)] tabular-nums mt-1">
                    {waterResult.perPersonDaily.toFixed(1)} L
                  </div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    across {waterResult.members} member(s)
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#4b9eb4]">
                  Water Conservation Recommendations
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--foreground)]/90">
                  {waterResult.recs.map((rec) => (
                    <li key={rec} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#4b9eb4] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
