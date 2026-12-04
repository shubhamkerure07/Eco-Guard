import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { ArrowRight, Layers, MapPin, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { StatusBadge } from '@/components/common/StatusBadge';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport, IssueType, ReportStatus } from '@/types';
import { formatDate } from '@/utils/formatters';

function getMarkerColor(report: EnvironmentalReport): string {
  if (report.status === 'resolved') return '#60bc71'; // Brand green: resolved
  if (report.issue_type === 'water_pollution') return '#72adfb'; // Water blue: water-related
  return '#eab308'; // Amber: waste-related
}

export function CommunityMapPage() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') as IssueType | null;

  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<IssueType | 'all'>(initialType ?? 'all');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    dataService
      .listPublicReports()
      .then((data) => {
        setReports(data);
        if (data.length > 0) setSelectedReportId(data[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (typeFilter !== 'all' && r.issue_type !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.location_name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.reference_code.toLowerCase().includes(q) ||
        (r.landmark ?? '').toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery, typeFilter, statusFilter]);

  const mappableReports = useMemo(
    () =>
      filteredReports.filter(
        (r) => typeof r.latitude === 'number' && typeof r.longitude === 'number',
      ),
    [filteredReports],
  );

  const selectedReport =
    filteredReports.find((r) => r.id === selectedReportId) ?? filteredReports[0] ?? null;

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [18.5204, 73.8567],
      zoom: 12,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Update markers whenever filtered mappable reports change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mappableReports.length === 0) return;

    const bounds: [number, number][] = [];

    mappableReports.forEach((rep) => {
      const lat = rep.latitude!;
      const lng = rep.longitude!;
      bounds.push([lat, lng]);

      const color = getMarkerColor(rep);
      const isSelected = rep.id === selectedReport?.id;

      const marker = L.circleMarker([lat, lng], {
        radius: isSelected ? 11 : 8,
        fillColor: color,
        color: '#09120c',
        weight: isSelected ? 2.5 : 1.5,
        opacity: 1,
        fillOpacity: 0.92,
      });

      marker.bindTooltip(`${rep.reference_code} · ${rep.location_name}`, {
        direction: 'top',
        offset: [0, -8],
      });

      marker.on('click', () => {
        setSelectedReportId(rep.id);
      });

      marker.addTo(group);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 14);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [mappableReports, selectedReport?.id]);

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header & CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Breadcrumbs items={[{ label: 'Community Map' }]} />
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-1">
              Geospatial Ledger
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
              Community Environmental Map
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] mt-1 max-w-2xl">
              Explore citizen observations plotted by database coordinates. Click any marker to inspect its verification status and timeline.
            </p>
          </div>
          <Link
            to="/report-issue"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 self-start"
          >
            Report Issue Here
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area, landmark, or reference code..."
              aria-label="Search map reports"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as IssueType | 'all')}
              aria-label="Filter by issue category"
              className="w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
            >
              <option value="all">All Categories</option>
              <option value="water_pollution">Water Pollution</option>
              <option value="waste_dumping">Waste Dumping</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'all')}
              aria-label="Filter by report status"
              className="w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="md:col-span-2 text-xs text-right font-medium text-[var(--muted-foreground)] tabular-nums">
            {loading ? 'Loading...' : `${mappableReports.length} plotted pins`}
          </div>
        </div>

        {/* Map + Selected Marker Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col">
            <div ref={mapContainerRef} className="w-full h-[460px] lg:h-[540px] z-10" />
            <div className="px-4 py-3 bg-[var(--background)]/80 border-t border-[var(--border)] flex flex-wrap items-center gap-5 text-xs text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--foreground)]">
                <Layers className="w-3.5 h-3.5 text-[var(--muted-foreground)]" /> Legend:
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#72adfb] border border-[#09120c]" />
                Water Observation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#eab308] border border-[#09120c]" />
                Waste Dumping
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#60bc71] border border-[#09120c]" />
                Resolved Site
              </span>
            </div>
          </div>

          {/* Detail Panel + Quick List */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
              {selectedReport ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--muted-foreground)]">
                      {selectedReport.reference_code}
                    </span>
                    <StatusBadge status={selectedReport.status} />
                  </div>
                  <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">
                    {selectedReport.location_name}
                  </h2>
                  <div className="text-xs text-[var(--muted-foreground)] space-y-1">
                    <div>
                      <strong className="text-[var(--foreground)]">Category:</strong> {selectedReport.category}
                      {selectedReport.water_body_type ? ` (${selectedReport.water_body_type})` : ''}
                    </div>
                    <div className="tabular-nums">
                      <strong className="text-[var(--foreground)]">Observed:</strong> {formatDate(selectedReport.observed_date)}
                    </div>
                    {selectedReport.latitude && selectedReport.longitude && (
                      <div className="font-mono">
                        <strong className="text-[var(--foreground)] font-sans">Coords:</strong> {selectedReport.latitude.toFixed(4)},{' '}
                        {selectedReport.longitude.toFixed(4)}
                      </div>
                    )}
                  </div>
                  {selectedReport.images && selectedReport.images[0] && (
                    <img
                      src={selectedReport.images[0].public_url}
                      alt={selectedReport.location_name}
                      className="w-full h-36 object-cover border border-[var(--border)] rounded-lg"
                    />
                  )}
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                    {selectedReport.description}
                  </p>
                  <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
                    <Link
                      to={`/track-report?code=${encodeURIComponent(selectedReport.reference_code)}`}
                      className="text-xs font-semibold text-[var(--brand-green)] hover:underline"
                    >
                      Inspect Full Status History &rarr;
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-[var(--muted-foreground)]">
                  No reports match your active filter criteria.
                </div>
              )}
            </div>

            {/* Filtered List */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--background)]/60 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Matching Observations ({filteredReports.length})
              </div>
              <div className="max-h-[260px] overflow-y-auto divide-y divide-[var(--border)]">
                {filteredReports.map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => {
                      setSelectedReportId(rep.id);
                      if (rep.latitude && rep.longitude && mapRef.current) {
                        mapRef.current.setView([rep.latitude, rep.longitude], 14);
                      }
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      selectedReport?.id === rep.id ? 'bg-[var(--brand-green-soft)]' : 'hover:bg-[var(--muted)]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[var(--muted-foreground)]">{rep.reference_code}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                        <MapPin className="w-3 h-3" />
                        {rep.issue_type === 'water_pollution' ? 'Water' : 'Waste'}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[var(--foreground)] truncate mt-0.5">
                      {rep.location_name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
