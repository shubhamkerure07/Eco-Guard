import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Recycle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type {
  CommunityActivity,
  EnvironmentalReport,
  Profile,
  WasteCollectionRecord,
} from '@/types';
import { formatDate } from '@/utils/formatters';

const STATUS_COLORS: Record<string, string> = {
  pending: '#D49A42',
  verified: '#4B9EB4',
  in_progress: '#32745A',
  resolved: '#173D32',
  rejected: '#A64B3C',
};

export function AdminOverviewPage() {
  const { isDemoMode } = useAuth();
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [wasteRecords, setWasteRecords] = useState<WasteCollectionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dataService.listAllReportsForAdmin(),
      dataService.listActivities(true),
      dataService.listVolunteersAndProfiles(),
      dataService.listWasteRecords(),
    ])
      .then(([rep, act, prof, waste]) => {
        setReports(rep);
        setActivities(act);
        setProfiles(prof);
        setWasteRecords(waste);
      })
      .finally(() => setLoading(false));
  }, []);

  const kpis = useMemo(() => {
    const total = reports.length;
    const pending = reports.filter((r) => r.status === 'pending').length;
    const verified = reports.filter((r) => r.status === 'verified').length;
    const resolved = reports.filter((r) => r.status === 'resolved').length;
    const volunteersCount = profiles.filter(
      (p) => p.role === 'volunteer' || p.role === 'admin',
    ).length;
    const activityRegistrations = activities.reduce((sum, a) => sum + a.registered_count, 0);
    const wasteTotalKg = wasteRecords.reduce(
      (sum, rec) =>
        sum +
        Number(rec.wet_waste_kg) +
        Number(rec.dry_waste_kg) +
        Number(rec.plastic_waste_kg) +
        Number(rec.ewaste_kg) +
        Number(rec.hazardous_kg),
      0,
    );

    return {
      total,
      pending,
      verified,
      resolved,
      volunteers: Math.max(volunteersCount, activityRegistrations),
      wasteTotalKg: Math.round(wasteTotalKg * 10) / 10,
    };
  }, [reports, profiles, activities, wasteRecords]);

  // Chart 1: Reports over time (grouped by observed month/date)
  const reportsTimelineData = useMemo(() => {
    const buckets: Record<string, { date: string; count: number }> = {};
    reports.forEach((r) => {
      const key = r.observed_date.slice(0, 7); // YYYY-MM
      if (!buckets[key]) buckets[key] = { date: key, count: 0 };
      buckets[key].count += 1;
    });
    return Object.values(buckets).sort((a, b) => a.date.localeCompare(b.date));
  }, [reports]);

  // Chart 2: Water vs Waste reports
  const typeComparisonData = useMemo(() => {
    return [
      {
        type: 'Water Pollution',
        count: reports.filter((r) => r.issue_type === 'water_pollution').length,
      },
      {
        type: 'Waste Dumping',
        count: reports.filter((r) => r.issue_type === 'waste_dumping').length,
      },
    ];
  }, [reports]);

  // Chart 3: Status distribution
  const statusDistributionData = useMemo(() => {
    const statuses = ['pending', 'verified', 'in_progress', 'resolved', 'rejected'] as const;
    return statuses
      .map((s) => ({
        name: s.replace('_', ' '),
        key: s,
        value: reports.filter((r) => r.status === s).length,
      }))
      .filter((d) => d.value > 0);
  }, [reports]);

  // Chart 4: Monthly activity participation & waste collected
  const monthlyParticipationData = useMemo(() => {
    const map: Record<string, { month: string; participants: number; wasteKg: number }> = {};
    activities.forEach((a) => {
      const m = a.event_date.slice(0, 7);
      if (!map[m]) map[m] = { month: m, participants: 0, wasteKg: 0 };
      map[m].participants += a.registered_count;
    });
    wasteRecords.forEach((w) => {
      const m = w.recorded_date.slice(0, 7);
      if (!map[m]) map[m] = { month: m, participants: 0, wasteKg: 0 };
      map[m].wasteKg += Math.round(
        Number(w.wet_waste_kg) +
          Number(w.dry_waste_kg) +
          Number(w.plastic_waste_kg) +
          Number(w.ewaste_kg) +
          Number(w.hazardous_kg),
      );
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [activities, wasteRecords]);

  if (loading) {
    return <div className="text-sm text-[#526057] p-6">Loading coordinator metrics...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
            Coordinator Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#526057] mt-1">
            All metrics and visualizations below are calculated dynamically from stored records.
          </p>
        </div>

        {isDemoMode && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-[#D49A42]/15 text-[#845714] border border-[#D49A42]/40 rounded-sm">
            <AlertCircle className="w-4 h-4" />
            Demonstration Dataset Active
          </div>
        )}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Reports', value: kpis.total, icon: ClipboardList, accent: 'text-[#173D32]' },
          { label: 'Pending Review', value: kpis.pending, icon: Clock, accent: 'text-[#D49A42]' },
          { label: 'Verified', value: kpis.verified, icon: ShieldCheck, accent: 'text-[#4B9EB4]' },
          { label: 'Resolved', value: kpis.resolved, icon: CheckCircle2, accent: 'text-[#32745A]' },
          { label: 'Volunteers', value: kpis.volunteers, icon: Users, accent: 'text-[#173D32]' },
          { label: 'Waste Cleared', value: `${kpis.wasteTotalKg} kg`, icon: Recycle, accent: 'text-[#32745A]' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white border border-[#D5DCD2] rounded-sm p-4">
              <div className="flex items-center justify-between text-xs text-[#526057] mb-2">
                <span>{card.label}</span>
                <Icon className={`w-4 h-4 ${card.accent}`} />
              </div>
              <div className={`font-display text-2xl font-bold tabular-nums ${card.accent}`}>
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D5DCD2] rounded-sm p-5">
          <h2 className="font-display text-base font-bold text-[#173D32] mb-1">
            Reports Over Time
          </h2>
          <p className="text-xs text-[#526057] mb-4">Monthly observation intake volume</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reportsTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Reports"
                  stroke="#173D32"
                  fill="#A9BFA7"
                  fillOpacity={0.45}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#D5DCD2] rounded-sm p-5">
          <h2 className="font-display text-base font-bold text-[#173D32] mb-1">
            Water vs. Waste Reports
          </h2>
          <p className="text-xs text-[#526057] mb-4">Distribution by environmental category</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" />
                <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Reports" radius={[2, 2, 0, 0]}>
                  <Cell fill="#4B9EB4" />
                  <Cell fill="#D49A42" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#D5DCD2] rounded-sm p-5">
          <h2 className="font-display text-base font-bold text-[#173D32] mb-1">
            Report Status Distribution
          </h2>
          <p className="text-xs text-[#526057] mb-4">Verification and resolution funnel</p>
          <div className="h-60 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistributionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {statusDistributionData.map((entry) => (
                    <Cell key={entry.key} fill={STATUS_COLORS[entry.key] || '#32745A'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-40 space-y-1.5 text-xs pr-2">
              {statusDistributionData.map((d) => (
                <div key={d.key} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 capitalize text-[#3D4A42]">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: STATUS_COLORS[d.key] }}
                    />
                    {d.name}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#D5DCD2] rounded-sm p-5">
          <h2 className="font-display text-base font-bold text-[#173D32] mb-1">
            Monthly Activity Participation &amp; Waste Recovery
          </h2>
          <p className="text-xs text-[#526057] mb-4">Volunteer registrations &amp; documented kg</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyParticipationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="participants" name="Volunteers" fill="#32745A" radius={[2, 2, 0, 0]} />
                <Bar dataKey="wasteKg" name="Waste (kg)" fill="#173D32" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Reports Quick Triage */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D5DCD2] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#173D32]">
            Recent Citizen Observations
          </h2>
          <Link
            to="/admin/reports"
            className="text-xs font-semibold text-[#173D32] hover:text-[#32745A]"
          >
            Open Full Reports Triage &rarr;
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBFBF8] border-b border-[#D5DCD2] text-[#526057] uppercase">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Observed</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {reports.slice(0, 6).map((r) => (
                <tr key={r.id} className="hover:bg-[#F6F5EF]">
                  <td className="px-4 py-3 font-mono font-semibold text-[#173D32]">
                    {r.reference_code}
                  </td>
                  <td className="px-4 py-3">
                    {r.issue_type === 'water_pollution' ? 'Water' : 'Waste'} · {r.category}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#202923]">{r.location_name}</td>
                  <td className="px-4 py-3 tabular-nums text-[#526057]">
                    {formatDate(r.observed_date)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
