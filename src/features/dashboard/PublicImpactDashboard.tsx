import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import type {
  CommunityActivity,
  EnvironmentalReport,
  IssueType,
  ReportStatus,
  WasteCollectionRecord,
} from '@/types';

interface PublicImpactDashboardProps {
  reports: EnvironmentalReport[];
  activities: CommunityActivity[];
  wasteRecords: WasteCollectionRecord[];
  loading: boolean;
}

export function PublicImpactDashboard({
  reports,
  activities,
  wasteRecords,
  loading,
}: PublicImpactDashboardProps) {
  const { isDemoMode } = useAuth();
  const [issueFilter, setIssueFilter] = useState<IssueType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [fromDate, setFromDate] = useState('');

  const filteredReports = useMemo(() => {
    const loc = locationFilter.trim().toLowerCase();
    return reports.filter((r) => {
      if (issueFilter !== 'all' && r.issue_type !== issueFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (fromDate && r.observed_date < fromDate) return false;
      if (loc && !r.location_name.toLowerCase().includes(loc)) return false;
      return true;
    });
  }, [reports, issueFilter, statusFilter, locationFilter, fromDate]);

  const filteredWaste = useMemo(() => {
    const loc = locationFilter.trim().toLowerCase();
    return wasteRecords.filter((w) => {
      if (fromDate && w.recorded_date < fromDate) return false;
      if (loc && !w.location.toLowerCase().includes(loc)) return false;
      return true;
    });
  }, [wasteRecords, locationFilter, fromDate]);

  const stats = useMemo(() => {
    const submitted = filteredReports.length;
    const verified = filteredReports.filter((r) =>
      ['verified', 'in_progress', 'resolved'].includes(r.status),
    ).length;
    const resolved = filteredReports.filter((r) => r.status === 'resolved').length;
    const ongoingActivities = activities.filter((a) => a.status === 'published').length;
    const wasteKg = Math.round(
      filteredWaste.reduce(
        (sum, rec) =>
          sum +
          Number(rec.wet_waste_kg) +
          Number(rec.dry_waste_kg) +
          Number(rec.plastic_waste_kg) +
          Number(rec.ewaste_kg) +
          Number(rec.hazardous_kg),
        0,
      ),
    );
    const volunteers = activities.reduce((sum, a) => sum + a.registered_count, 0);
    return { submitted, verified, resolved, ongoingActivities, wasteKg, volunteers };
  }, [filteredReports, activities, filteredWaste]);

  const monthlyTrendData = useMemo(() => {
    const buckets: Record<string, { month: string; reports: number; wasteKg: number }> = {};
    filteredReports.forEach((r) => {
      const m = r.observed_date.slice(0, 7);
      if (!buckets[m]) buckets[m] = { month: m, reports: 0, wasteKg: 0 };
      buckets[m].reports += 1;
    });
    filteredWaste.forEach((w) => {
      const m = w.recorded_date.slice(0, 7);
      if (!buckets[m]) buckets[m] = { month: m, reports: 0, wasteKg: 0 };
      buckets[m].wasteKg += Math.round(
        Number(w.wet_waste_kg) +
          Number(w.dry_waste_kg) +
          Number(w.plastic_waste_kg) +
          Number(w.ewaste_kg) +
          Number(w.hazardous_kg),
      );
    });
    return Object.values(buckets).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredReports, filteredWaste]);

  return (
    <section className="py-16 lg:py-20 border-b border-[#D5DCD2] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
              Documented Activity Ledger
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
              Public Environmental Impact Dashboard
            </h2>
          </div>
          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold border rounded-sm self-start sm:self-auto ${
              isDemoMode
                ? 'bg-[#D49A42]/12 text-[#845714] border-[#D49A42]/40'
                : 'bg-[#32745A]/12 text-[#173D32] border-[#32745A]/30'
            }`}
          >
            {isDemoMode
              ? 'Sample Demonstration Data (Not Live Municipal Records)'
              : 'Calculated Live from Supabase Database'}
          </span>
        </div>

        {/* Filter Bar */}
        <div className="bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="search"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by location or ward..."
            aria-label="Filter impact metrics by location"
            className="h-9 px-3 text-xs border border-[#C6D0C3] bg-white rounded-sm"
          />
          <select
            value={issueFilter}
            onChange={(e) => setIssueFilter(e.target.value as IssueType | 'all')}
            aria-label="Filter impact metrics by category"
            className="h-9 px-3 text-xs border border-[#C6D0C3] bg-white rounded-sm"
          >
            <option value="all">All Categories</option>
            <option value="water_pollution">Water Pollution</option>
            <option value="waste_dumping">Waste Dumping</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'all')}
            aria-label="Filter impact metrics by status"
            className="h-9 px-3 text-xs border border-[#C6D0C3] bg-white rounded-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="Filter from observed date"
            className="h-9 px-3 text-xs border border-[#C6D0C3] bg-white rounded-sm"
          />
        </div>

        {/* 6 Computed KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border border-[#D5DCD2] divide-y md:divide-y-0 md:divide-x divide-[#D5DCD2] bg-[#FBFBF8]">
          {[
            { label: 'Reports Submitted', value: loading ? '—' : stats.submitted, color: 'text-[#173D32]' },
            { label: 'Reports Verified', value: loading ? '—' : stats.verified, color: 'text-[#4B9EB4]' },
            { label: 'Reports Resolved', value: loading ? '—' : stats.resolved, color: 'text-[#32745A]' },
            { label: 'Ongoing Activities', value: loading ? '—' : stats.ongoingActivities, color: 'text-[#173D32]' },
            { label: 'Waste Collected', value: loading ? '—' : `${stats.wasteKg} kg`, color: 'text-[#32745A]' },
            { label: 'Community Volunteers', value: loading ? '—' : stats.volunteers, color: 'text-[#4B9EB4]' },
          ].map((kpi) => (
            <div key={kpi.label} className="p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526057]">
                {kpi.label}
              </div>
              <div className={`font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1.5 ${kpi.color}`}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Monthly Trends Chart */}
        <div className="bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-display text-sm font-bold text-[#173D32]">
                Monthly Observation &amp; Waste Recovery Trend
              </h3>
              <p className="text-xs text-[#526057]">
                Computed across filtered observation dates and cleanup logs
              </p>
            </div>
          </div>
          <div className="h-52">
            {monthlyTrendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#526057]">
                No trend records match the active filter combination.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="reports" name="Reports" fill="#4B9EB4" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="wasteKg" name="Waste Cleared (kg)" fill="#32745A" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
