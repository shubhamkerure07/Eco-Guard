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
    <div className="py-10 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Breadcrumbs items={[{ label: 'Profile', to: '/profile' }, { label: 'My Reports' }]} />
            <h1 className="font-display text-3xl font-bold text-[#173D32]">
              My Submitted Reports
            </h1>
            <p className="text-sm text-[#526057] mt-1">
              Observations submitted under your account ({user?.email}).
            </p>
          </div>
          <Link
            to="/report-issue"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] self-start"
          >
            + New Report
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : reports.length === 0 ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#173D32]">
              No Reports Submitted Yet
            </h2>
            <p className="text-sm text-[#526057]">
              Any water pollution or waste dumping observations you submit while signed in appear here automatically.
            </p>
            <Link
              to="/report-issue"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] underline"
            >
              Submit an Observation <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((rep) => (
              <article
                key={rep.id}
                className="bg-white border border-[#D5DCD2] rounded-sm p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#526057]">
                    {rep.reference_code}
                  </span>
                  <StatusBadge status={rep.status} />
                </div>
                <h2 className="font-display text-lg font-bold text-[#173D32]">
                  {rep.location_name}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#526057]">
                  <span>{rep.issue_type === 'water_pollution' ? 'Water Pollution' : 'Waste Dumping'}</span>
                  <span>&middot;</span>
                  <span>{rep.category}</span>
                  <span>&middot;</span>
                  <span className="tabular-nums">Observed {formatDate(rep.observed_date)}</span>
                </div>
                <p className="text-sm text-[#4A554E] leading-relaxed">{rep.description}</p>
                <div className="pt-2 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-[#526057]">
                    <MapPin className="w-3.5 h-3.5 text-[#32745A]" />
                    {rep.latitude && rep.longitude
                      ? `${rep.latitude.toFixed(4)}, ${rep.longitude.toFixed(4)}`
                      : 'Landmark only'}
                  </span>
                  <Link
                    to={`/track-report?code=${encodeURIComponent(rep.reference_code)}`}
                    className="font-semibold text-[#173D32] hover:text-[#32745A]"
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
