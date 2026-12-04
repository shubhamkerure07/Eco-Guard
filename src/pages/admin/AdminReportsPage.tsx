import { useEffect, useMemo, useState } from 'react';
import { Clock, Eye, MapPin, Search, X } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport, IssueType, ReportStatus } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';

export function AdminReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<IssueType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  const [selected, setSelected] = useState<EnvironmentalReport | null>(null);
  const [assignedTo, setAssignedTo] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadReports = () => {
    setLoading(true);
    dataService
      .listAllReportsForAdmin()
      .then((list) => {
        setReports(list);
        if (selected) {
          const refreshed = list.find((r) => r.id === selected.id) ?? null;
          setSelected(refreshed);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = reports.filter((r) => {
      if (typeFilter !== 'all' && r.issue_type !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.reference_code.toLowerCase().includes(q) ||
        r.location_name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) =>
      sortBy === 'newest'
        ? b.created_at.localeCompare(a.created_at)
        : a.created_at.localeCompare(b.created_at),
    );
  }, [reports, search, typeFilter, statusFilter, sortBy]);

  const openInspector = (rep: EnvironmentalReport) => {
    setSelected(rep);
    setAssignedTo(rep.assigned_to ?? '');
    setActionNote('');
    setRejectionReason(rep.rejection_reason ?? '');
    setActionError(null);
  };

  const handleTransition = async (newStatus: ReportStatus) => {
    if (!selected) return;
    setActionError(null);
    if (newStatus === 'rejected' && !rejectionReason.trim()) {
      setActionError('A clear rejection reason is mandatory before rejecting a report.');
      return;
    }
    setActionBusy(true);
    try {
      const updated = await dataService.updateReportStatus({
        reportId: selected.id,
        newStatus,
        assignedTo: assignedTo.trim() || undefined,
        rejectionReason: newStatus === 'rejected' ? rejectionReason.trim() : undefined,
        note: actionNote.trim() || undefined,
        actorId: user?.id ?? null,
        actorName: user?.full_name ?? 'Coordinator',
      });
      setSelected(updated);
      setActionNote('');
      loadReports();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update report.');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
          Reports Verification &amp; Triage
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
          Inspect submitted evidence, verify observations, assign field teams, or reject invalid submissions with documented reasons.
        </p>
      </div>

      {/* Filters & Sorting */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative flex items-center">
          <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference code, location, or description..."
            className="w-full h-10 pl-9 pr-3 text-sm border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px]"
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as IssueType | 'all')}
            className="w-full h-10 px-3 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)]"
          >
            <option value="all">All Types</option>
            <option value="water_pollution">Water Pollution</option>
            <option value="waste_dumping">Waste Dumping</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'all')}
            className="w-full h-10 px-3 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Verification</option>
            <option value="verified">Verified</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
            className="w-full h-10 px-3 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] whitespace-nowrap"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--background)]/60 border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Observed</th>
                <th className="px-4 py-3">Assigned To</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[var(--muted-foreground)]">
                    Loading report records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[var(--muted-foreground)]">
                    No reports match your filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((rep) => (
                  <tr key={rep.id} className="hover:bg-[var(--muted)]/40">
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--brand-green)]">
                      {rep.reference_code}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--foreground)]">
                        {rep.issue_type === 'water_pollution' ? 'Water' : 'Waste'}
                      </div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">{rep.category}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--foreground)]">{rep.location_name}</div>
                      {rep.latitude && rep.longitude && (
                        <div className="font-mono text-[11px] text-[var(--muted-foreground)]">
                          {rep.latitude.toFixed(4)}, {rep.longitude.toFixed(4)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--muted-foreground)]">
                      {formatDate(rep.observed_date)}
                    </td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{rep.assigned_to || 'Unassigned'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={rep.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openInspector(rep)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold border border-[var(--brand-green)] text-[var(--brand-green)] rounded-md hover:bg-[var(--brand-green)] hover:text-[#09120c] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Inspection & Verification Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-inspect-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl max-w-3xl w-full overflow-hidden my-8 shadow-2xl">
            <div className="px-6 py-4 bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] flex items-center justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-[var(--brand-green)]">{selected.reference_code}</div>
                <h2 id="report-inspect-title" className="font-serif text-lg font-bold text-white">
                  {selected.location_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close report inspector"
                className="p-1.5 text-[var(--hero-muted)] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge status={selected.status} />
                <div className="text-xs text-[var(--muted-foreground)] tabular-nums">
                  Observed: <strong className="text-[var(--foreground)]">{formatDate(selected.observed_date)}</strong> &middot; Logged:{' '}
                  {formatDateTime(selected.created_at)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[var(--muted-foreground)] uppercase">Category:</span>{' '}
                    <strong className="text-[var(--foreground)]">{selected.category}</strong>
                    {selected.water_body_type && ` (${selected.water_body_type})`}
                  </div>
                  {selected.landmark && (
                    <div>
                      <span className="text-[var(--muted-foreground)] uppercase">Landmark:</span>{' '}
                      <span className="text-[var(--foreground)]">{selected.landmark}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 font-mono text-[var(--foreground)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--hero-primary)]" />
                    {selected.latitude && selected.longitude
                      ? `${selected.latitude.toFixed(5)}, ${selected.longitude.toFixed(5)}`
                      : 'No GPS coordinates provided'}
                  </div>
                  <div className="p-3 bg-[var(--background)] border border-[var(--border)] rounded-xl text-sm text-[var(--foreground)] leading-relaxed">
                    {selected.description}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">
                    Submitted Photograph Evidence
                  </div>
                  {selected.images && selected.images.length > 0 ? (
                    <img
                      src={selected.images[0].public_url}
                      alt={selected.location_name}
                      className="w-full h-48 object-cover border border-[var(--border)] rounded-xl"
                    />
                  ) : (
                    <div className="h-48 border border-dashed border-[var(--border)] bg-[var(--background)]/50 rounded-xl flex items-center justify-center text-xs text-[var(--muted-foreground)]">
                      No photograph attached to this observation.
                    </div>
                  )}
                </div>
              </div>

              {/* Action Controls */}
              <div className="pt-4 border-t border-[var(--border)] space-y-4">
                <h3 className="font-serif text-sm font-bold text-[var(--foreground)] uppercase tracking-wider">
                  Verification &amp; Status Transition
                </h3>

                {actionError && (
                  <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg">
                    {actionError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      Assign Action / Team
                    </label>
                    <input
                      type="text"
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                      placeholder="e.g., NSS Field Verification Team A"
                      className="w-full px-3 py-2 text-xs border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-[10px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      Audit Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={actionNote}
                      onChange={(e) => setActionNote(e.target.value)}
                      placeholder="Document verification or cleanup note..."
                      className="w-full px-3 py-2 text-xs border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-[10px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Rejection Reason (Required only if rejecting)
                  </label>
                  <input
                    type="text"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="e.g., Duplicate of EG-2026-1041 or non-environmental photo"
                    className="w-full px-3 py-2 text-xs border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-[10px]"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleTransition('verified')}
                    className="px-3.5 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
                  >
                    Verify Observation
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleTransition('in_progress')}
                    className="px-3.5 py-2 text-xs font-semibold bg-[var(--brand-green)] text-[#09120c] rounded-[10px] hover:opacity-90"
                  >
                    Mark In Progress
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleTransition('resolved')}
                    className="px-3.5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-[10px] hover:opacity-90"
                  >
                    Mark Resolved
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => handleTransition('rejected')}
                    className="px-3.5 py-2 text-xs font-semibold border border-red-500/40 text-red-400 rounded-[10px] hover:bg-red-500/10"
                  >
                    Reject with Reason
                  </button>
                </div>
              </div>

              {/* Status History Timeline */}
              <div className="pt-4 border-t border-[var(--border)]">
                <h3 className="font-serif text-sm font-bold text-[var(--foreground)] uppercase tracking-wider mb-3">
                  Status History Log
                </h3>
                <ol className="space-y-2.5 border-l-2 border-[var(--border)] pl-4">
                  {(selected.history ?? []).map((h) => (
                    <li key={h.id} className="relative text-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--brand-green)] border-2 border-[var(--card)] absolute -left-[21px] top-1" />
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--foreground)] capitalize">
                          {h.new_status.replace('_', ' ')}{' '}
                          {h.changed_by_name ? `— ${h.changed_by_name}` : ''}
                        </span>
                        <span className="text-[11px] text-[var(--muted-foreground)] inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(h.created_at)}
                        </span>
                      </div>
                      {h.note && <p className="text-[var(--muted-foreground)] mt-0.5">{h.note}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
