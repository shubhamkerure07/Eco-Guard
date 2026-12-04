import { useEffect, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { TableSkeleton } from '@/components/common/Skeleton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport } from '@/types';
import { formatDate } from '@/utils/formatters';

export function MyReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    dataService
      .listUserReports(user.id)
      .then(setReports)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Breadcrumbs items={[{ label: 'Profile', to: '/profile' }, { label: 'My Reports' }]} />
            <h1 className="font-serif text-3xl font-bold text-[var(--foreground)]">
              My Submitted Reports
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">
              Observations submitted under your account ({user?.email}).
            </p>
          </div>
          <Link
            to="/report-issue"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 self-start"
          >
            + New Report
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : reports.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 space-y-3">
            <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">
              No Reports Submitted Yet
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Any water pollution or waste dumping observations you submit while signed in appear here automatically.
            </p>
            <Link
              to="/report-issue"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-green)] underline"
            >
              Submit an Observation <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((rep) => (
              <article
                key={rep.id}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--muted-foreground)]">
                    {rep.reference_code}
                  </span>
                  <StatusBadge status={rep.status} />
                </div>
                <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">
                  {rep.location_name}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
                  <span>{rep.issue_type === 'water_pollution' ? 'Water Pollution' : 'Waste Dumping'}</span>
                  <span>&middot;</span>
                  <span>{rep.category}</span>
                  <span>&middot;</span>
                  <span className="tabular-nums">Observed {formatDate(rep.observed_date)}</span>
                </div>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{rep.description}</p>
                <div className="pt-2 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--brand-green)]" />
                    {rep.latitude && rep.longitude
                      ? `${rep.latitude.toFixed(4)}, ${rep.longitude.toFixed(4)}`
                      : 'Landmark only'}
                  </span>
                  <Link
                    to={`/track-report?code=${encodeURIComponent(rep.reference_code)}`}
                    className="font-semibold text-[var(--brand-green)] hover:underline"
                  >
                    View Status History &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
