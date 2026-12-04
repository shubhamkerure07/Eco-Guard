import { useEffect, useState, type FormEvent } from 'react';
import { Clock, FileSearch, MapPin } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { StatusBadge } from '@/components/common/StatusBadge';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';

const QUICK_REFERENCE_CODES = ['EG-2026-1041', 'EG-2026-1042', 'EG-2026-1043'];

export function TrackReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('code') ?? '';

  const [code, setCode] = useState(initial);
  const [report, setReport] = useState<EnvironmentalReport | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const performLookup = async (refCode: string) => {
    const trimmed = refCode.trim();
    if (!trimmed) return;
    setLoading(true);
    setSearched(true);
    setSearchParams({ code: trimmed.toUpperCase() });
    try {
      const found = await dataService.findReportByReference(trimmed);
      setReport(found);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initial) {
      performLookup(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    performLookup(code);
  };

  return (
    <div className="bg-[var(--background)] pt-28 pb-16 min-h-[75vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'Track Report' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-2">
            <FileSearch className="w-4 h-4" />
            Verification Ledger Lookup
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
            Track Report Status
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Enter your ECOGUARD reference code (<span className="font-mono">EG-YYYY-XXXX</span>) to inspect review updates, assigned actions, and timestamps.
          </p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-4">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter reference code (e.g., EG-2026-1041)"
              aria-label="Report reference code"
              className="flex-1 h-11 px-4 text-sm font-mono uppercase border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
            />
            <button
              type="submit"
              disabled={loading}
              className="h-11 px-6 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-60"
            >
              {loading ? 'Searching...' : 'Look Up Report'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
            <span>Quick Reference Lookup:</span>
            {QUICK_REFERENCE_CODES.map((refCode) => (
              <button
                key={refCode}
                type="button"
                onClick={() => {
                  setCode(refCode);
                  performLookup(refCode);
                }}
                className="font-mono px-2.5 py-1 bg-[var(--background)] border border-[var(--border)] rounded-md hover:border-[var(--brand-green)] text-[var(--foreground)]"
              >
                {refCode}
              </button>
            ))}
          </div>
        </div>

        {searched && !loading && !report && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-sm text-[var(--muted-foreground)]">
            No observation found with reference code <span className="font-mono font-semibold text-[var(--foreground)]">{code}</span>. Verify the reference or{' '}
            <Link to="/report-issue" className="underline text-[var(--brand-green)] font-medium">
              submit a new report
            </Link>
            .
          </div>
        )}

        {report && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
              <div>
                <div className="font-mono text-xs text-[var(--muted-foreground)]">{report.reference_code}</div>
                <h2 className="font-serif text-2xl font-bold text-[var(--foreground)] mt-0.5">
                  {report.location_name}
                </h2>
              </div>
              <StatusBadge status={report.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-[var(--background)] border border-[var(--border)] rounded-xl p-4">
              <div>
                <div className="text-[var(--muted-foreground)] uppercase">Category</div>
                <div className="font-semibold text-[var(--foreground)] mt-0.5">
                  {report.category}
                  {report.water_body_type ? ` (${report.water_body_type})` : ''}
                </div>
              </div>
              <div>
                <div className="text-[var(--muted-foreground)] uppercase">Date Observed</div>
                <div className="font-semibold text-[var(--foreground)] mt-0.5 tabular-nums">
                  {formatDate(report.observed_date)}
                </div>
              </div>
              <div>
                <div className="text-[var(--muted-foreground)] uppercase">Assigned Team</div>
                <div className="font-semibold text-[var(--foreground)] mt-0.5">
                  {report.assigned_to || 'Pending Coordinator Assignment'}
                </div>
              </div>
            </div>

            <div className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              {report.description}
            </div>

            {report.latitude && report.longitude && (
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--muted-foreground)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--hero-primary)]" />
                {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
              </div>
            )}

            {report.rejection_reason && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
                <strong>Documented Rejection Reason:</strong> {report.rejection_reason}
              </div>
            )}

            <div className="pt-4 border-t border-[var(--border)]">
              <h3 className="font-serif text-sm font-bold text-[var(--foreground)] uppercase tracking-wider mb-4">
                Verification Audit Timeline
              </h3>
              <ol className="space-y-3 border-l-2 border-[var(--border)] pl-4">
                {(report.history ?? []).map((item) => (
                  <li key={item.id} className="relative text-xs space-y-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-green)] border-2 border-[var(--card)] absolute -left-[21px] top-1" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--foreground)] capitalize">
                        {item.new_status.replace('_', ' ')}
                        {item.changed_by_name ? ` — ${item.changed_by_name}` : ''}
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)] inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>
                    {item.note && <p className="text-[var(--muted-foreground)]">{item.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
