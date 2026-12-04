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
      'is_demo',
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
        r.is_demo ? 'true' : 'false',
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

  const STREAM_COLORS = ['#32745A', '#4B9EB4', '#2B6E82', '#D49A42', '#A64B3C'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
            Environmental Analytics &amp; Export
          </h1>
          <p className="text-xs sm:text-sm text-[#526057] mt-1">
            Filter documented reports and waste recovery records by date range and category, or download CSV summaries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={filteredReports.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-50 self-start"
        >
          <Download className="w-4 h-4" />
          Download CSV ({filteredReports.length})
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#526057] mb-1">Issue Type</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as IssueType | 'all')}
            className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
          >
            <option value="all">All Categories</option>
            <option value="water_pollution">Water Pollution</option>
            <option value="waste_dumping">Waste Dumping</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#526057] mb-1">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#526057] mb-1">To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-[#526057]">Loading analytics...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-5">
            <h2 className="font-display text-base font-bold text-[#173D32] mb-1">
              Filtered Observations by Sub-Category
            </h2>
            <p className="text-xs text-[#526057] mb-4 tabular-nums">
              {filteredReports.length} matching records
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="category" width={140} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Reports" fill="#32745A" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#D5DCD2] rounded-sm p-5">
            <h2 className="font-display text-base font-bold text-[#173D32] mb-1">
              Documented Waste Cleared by Stream (kg)
            </h2>
            <p className="text-xs text-[#526057] mb-4">
              Aggregated from verified cleanup waste logs
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wasteStreamTotals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE2" />
                  <XAxis dataKey="stream" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="kg" name="Kilograms" radius={[2, 2, 0, 0]}>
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
