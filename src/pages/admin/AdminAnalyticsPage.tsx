import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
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
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport, IssueType, WasteCollectionRecord } from '@/types';

function escapeCsv(val: string | number | null | undefined): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: '10px',
  color: 'var(--foreground)',
  fontSize: '12px',
};

export function AdminAnalyticsPage() {
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [wasteRecords, setWasteRecords] = useState<WasteCollectionRecord[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<IssueType | 'all'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dataService.listAllReportsForAdmin(), dataService.listWasteRecords()])
      .then(([rep, waste]) => {
        setReports(rep);
        setWasteRecords(waste);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (categoryFilter !== 'all' && r.issue_type !== categoryFilter) return false;
      if (startDate && r.observed_date < startDate) return false;
      if (endDate && r.observed_date > endDate) return false;
      return true;
    });
  }, [reports, categoryFilter, startDate, endDate]);

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredReports.forEach((r) => {
      counts[r.category] = (counts[r.category] || 0) + 1;
    });
    return Object.entries(counts).map(([category, count]) => ({ category, count }));
  }, [filteredReports]);

  const wasteStreamTotals = useMemo(() => {
    const totals = {
      Wet: 0,
      Dry: 0,
      Plastic: 0,
      'E-Waste': 0,
      Hazardous: 0,
    };
    wasteRecords
      .filter((w) => (!startDate || w.recorded_date >= startDate) && (!endDate || w.recorded_date <= endDate))
      .forEach((w) => {
        totals.Wet += Number(w.wet_waste_kg);
        totals.Dry += Number(w.dry_waste_kg);
        totals.Plastic += Number(w.plastic_waste_kg);
        totals['E-Waste'] += Number(w.ewaste_kg);
        totals.Hazardous += Number(w.hazardous_kg);
      });
    return Object.entries(totals).map(([stream, kg]) => ({
      stream,
      kg: Math.round(kg * 10) / 10,
    }));
  }, [wasteRecords, startDate, endDate]);

  const handleDownloadCsv = () => {
    const headers = [
      'reference_code',
      'issue_type',
      'category',
      'water_body_type',
      'location_name',
      'latitude',
      'longitude',
      'observed_date',
      'status',
      'assigned_to',
    ];
    const rows = filteredReports.map((r) =>
      [
        r.reference_code,
        r.issue_type,
        r.category,
        r.water_body_type ?? '',
        r.location_name,
        r.latitude ?? '',
        r.longitude ?? '',
        r.observed_date,
        r.status,
        r.assigned_to ?? '',
      ]
        .map(escapeCsv)
        .join(','),
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecoguard-reports-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const STREAM_COLORS = ['#60bc71', '#72adfb', '#38bdf8', '#eab308', '#f87171'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
            Environmental Analytics &amp; Export
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
            Filter documented reports and waste recovery records by date range and category, or download CSV summaries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={filteredReports.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-50 self-start"
        >
          <Download className="w-4 h-4" />
          Download CSV ({filteredReports.length})
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">Issue Type</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as IssueType | 'all')}
            className="w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
          >
            <option value="all">All Categories</option>
            <option value="water_pollution">Water Pollution</option>
            <option value="waste_dumping">Waste Dumping</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--muted-foreground)] mb-1">To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-[var(--muted-foreground)]">Loading analytics...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h2 className="font-serif text-base font-bold text-[var(--foreground)] mb-1">
              Filtered Observations by Sub-Category
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mb-4 tabular-nums">
              {filteredReports.length} matching records
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                  <YAxis type="category" dataKey="category" width={140} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="Reports" fill="#60bc71" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h2 className="font-serif text-base font-bold text-[var(--foreground)] mb-1">
              Documented Waste Cleared by Stream (kg)
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] mb-4">
              Aggregated from verified cleanup waste logs
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wasteStreamTotals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="stream" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="kg" name="Kilograms" radius={[4, 4, 0, 0]}>
                    {wasteStreamTotals.map((_, i) => (
                      <Cell key={i} fill={STREAM_COLORS[i % STREAM_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
