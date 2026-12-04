import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { CardSkeletonGrid } from '@/components/common/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type {
  ActivityCategory,
  ActivityRegistration,
  CommunityActivity,
  EventFormat,
} from '@/types';
import {
  ACTIVITY_CATEGORY_LABELS,
  EVENT_FORMAT_LABELS,
  formatDateTime,
} from '@/utils/formatters';

const CATEGORY_FILTER_OPTIONS: Array<{ value: ActivityCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Categories' },
  { value: 'cleanup_drive', label: 'Cleanup' },
  { value: 'waste_workshop', label: 'Workshop' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'awareness_campaign', label: 'Awareness Campaign' },
  { value: 'water_conservation', label: 'Water Conservation' },
  { value: 'waste_segregation', label: 'Waste Segregation' },
  { value: 'community_activity', label: 'Community Activity' },
  { value: 'lake_restoration', label: 'Lake Restoration' },
];

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--brand-green)]';

export function EventsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [userRegistrations, setUserRegistrations] = useState<ActivityRegistration[]>([]);
  const [loading, setLoading] = useState(true);

  const [timeView, setTimeView] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [categoryFilter, setCategoryFilter] = useState<ActivityCategory | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<EventFormat | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');

  const [selectedEvent, setSelectedEvent] = useState<CommunityActivity | null>(null);
  const [regName, setRegName] = useState(user?.full_name ?? '');
  const [regEmail, setRegEmail] = useState(user?.email ?? '');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState('Field Cleanup Volunteer');
  const [regBusy, setRegBusy] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState(false);

  const [cancelTargetReg, setCancelTargetReg] = useState<ActivityRegistration | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const list = await dataService.listActivities(false);
      setActivities(list);

      if (user) {
        const regs = await dataService.listUserRegistrations(user.id, user.email);
        setUserRegistrations(regs.filter((r) => r.status === 'registered'));
      } else {
        setUserRegistrations([]);
      }

      const paramId = searchParams.get('event');
      if (paramId) {
        const found = list.find((a) => a.id === paramId);
        if (found) setSelectedEvent(found);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      setRegName((prev) => prev || user.full_name);
      setRegEmail((prev) => prev || user.email);
    }
  }, [user]);

  const filtered = useMemo(() => {
    const nowIso = new Date().toISOString();
    const q = search.trim().toLowerCase();

    return activities.filter((act) => {
      const isPast = act.status === 'completed' || act.event_date < nowIso;
      if (timeView === 'upcoming' && isPast) return false;
      if (timeView === 'past' && !isPast) return false;
      if (categoryFilter !== 'all' && act.category !== categoryFilter) return false;
      if (formatFilter !== 'all' && (act.event_format ?? 'in_person') !== formatFilter) {
        return false;
      }
      if (dateFilter && act.event_date.slice(0, 10) !== dateFilter) return false;
      if (!q) return true;
      return (
        act.title.toLowerCase().includes(q) ||
        act.location.toLowerCase().includes(q) ||
        act.organizer.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q)
      );
    });
  }, [activities, timeView, categoryFilter, formatFilter, dateFilter, search]);

  const openModal = (act: CommunityActivity) => {
    setSelectedEvent(act);
    setRegError(null);
    setRegSuccess(false);
    setSearchParams({ event: act.id });
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setSearchParams({});
  };

  const activeRegForSelected = useMemo(() => {
    if (!selectedEvent) return null;
    return userRegistrations.find((r) => r.activity_id === selectedEvent.id) ?? null;
  }, [selectedEvent, userRegistrations]);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setRegError(null);

    if (regName.trim().length < 2) {
      setRegError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setRegError('Please enter a valid email address.');
      return;
    }

    setRegBusy(true);
    try {
      await dataService.registerForActivity({
        activity_id: selectedEvent.id,
        user_id: user?.id ?? null,
        full_name: regName,
        email: regEmail,
        phone: regPhone,
        role_preference: regRole,
      });
      setRegSuccess(true);
      showToast('Volunteer registration confirmed.', 'success');
      await loadAll();
      setSelectedEvent((prev) =>
        prev ? { ...prev, registered_count: prev.registered_count + 1 } : null,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
      setRegError(msg);
      showToast(msg, 'error');
    } finally {
      setRegBusy(false);
    }
  };

  const confirmCancelRegistration = async () => {
    if (!cancelTargetReg) return;
    setCancelBusy(true);
    try {
      await dataService.cancelRegistration(cancelTargetReg.id);
      showToast('Your event registration has been cancelled.', 'info');
      setCancelTargetReg(null);
      await loadAll();
      setSelectedEvent((prev) =>
        prev && prev.registered_count > 0
          ? { ...prev, registered_count: prev.registered_count - 1 }
          : prev,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cancellation failed.', 'error');
    } finally {
      setCancelBusy(false);
    }
  };

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'Events' }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-2">
            Civic Field Calendar
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
            Environmental Events &amp; Volunteer Drives
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted-foreground)] max-w-3xl leading-relaxed">
            Discover upcoming cleanups, workshops, seminars, and water conservation walks, or review completed past community activities.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex border border-[var(--border)] rounded-[10px] overflow-hidden">
              {[
                { value: 'upcoming' as const, label: 'Upcoming Events' },
                { value: 'past' as const, label: 'Past Events' },
                { value: 'all' as const, label: 'All Events' },
              ].map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTimeView(t.value)}
                  className={`px-3.5 py-2 text-xs font-semibold transition-colors ${
                    timeView === t.value
                      ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)]'
                      : 'bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72 flex items-center">
              <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, location, organizer..."
                aria-label="Search events"
                className="w-full h-9 pl-9 pr-3 text-xs border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--border)]">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ActivityCategory | 'all')}
              aria-label="Filter by event category"
              className="h-10 px-3 py-1.5 text-xs leading-normal border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
            >
              {CATEGORY_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as EventFormat | 'all')}
              aria-label="Filter by event format"
              className="h-10 px-3 py-1.5 text-xs leading-normal border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
            >
              <option value="all">All Event Formats</option>
              <option value="in_person">In-Person Field Event</option>
              <option value="online">Online Session</option>
              <option value="hybrid">Hybrid</option>
            </select>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by exact date"
                className="flex-1 h-10 px-3 text-xs border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="text-xs text-[var(--muted-foreground)] underline hover:text-[var(--foreground)]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <CardSkeletonGrid count={4} />
        ) : filtered.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-sm text-[var(--muted-foreground)]">
            No events match your current filters. Try switching between Upcoming, Past, or All Events.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((act) => {
              const spotsLeft = Math.max(0, act.capacity - act.registered_count);
              const pct = Math.min(100, Math.round((act.registered_count / act.capacity) * 100));
              const isPast = act.status === 'completed';
              const userReg = userRegistrations.find((r) => r.activity_id === act.id);

              return (
                <article
                  key={act.id}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                    <div className="sm:col-span-5 h-48 sm:h-auto bg-[var(--muted)]">
                      <img
                        src={act.image_url}
                        alt={act.title}
                        width={600}
                        height={450}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                            {ACTIVITY_CATEGORY_LABELS[act.category]}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 bg-[var(--brand-green-soft)] text-[var(--brand-green)] rounded-md font-medium">
                            {EVENT_FORMAT_LABELS[act.event_format ?? 'in_person'].split(' ')[0]}
                          </span>
                        </div>

                        <h2 className="font-serif text-lg font-bold text-[var(--foreground)] leading-snug mb-2">
                          {act.title}
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed line-clamp-3 mb-3">
                          {act.past_summary || act.description}
                        </p>

                        <div className="space-y-1 text-xs text-[var(--muted-foreground)]">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0" />
                            <span className="tabular-nums">{formatDateTime(act.event_date)}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0 mt-0.5" />
                            <span>{act.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0" />
                            <span>Organizer: {act.organizer}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--muted-foreground)] tabular-nums">
                            {act.registered_count} / {act.capacity} participants
                          </span>
                          <span className="font-semibold text-[var(--foreground)] tabular-nums">
                            {isPast ? 'Completed' : `${spotsLeft} spots left`}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                          <div className="h-full bg-[var(--brand-green)]" style={{ width: `${pct}%` }} />
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openModal(act)}
                            className="flex-1 px-4 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 transition-opacity"
                          >
                            {isPast
                              ? 'View Event Summary'
                              : userReg
                                ? 'Registered · Manage'
                                : 'Event Details & Register'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Event Detail & Registration Modal */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl max-w-2xl w-full overflow-hidden my-8 shadow-2xl">
            <div className="px-6 py-4 bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[var(--brand-green)] font-semibold">
                  {ACTIVITY_CATEGORY_LABELS[selectedEvent.category]} &middot;{' '}
                  {EVENT_FORMAT_LABELS[selectedEvent.event_format ?? 'in_person']}
                </span>
                <h2 id="event-modal-title" className="font-serif text-lg font-bold text-white">
                  {selectedEvent.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close event modal"
                className="p-1.5 text-[var(--hero-muted)] hover:text-white rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                {selectedEvent.description}
              </p>

              {selectedEvent.past_summary && (
                <div className="p-4 bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 rounded-xl text-xs text-[var(--foreground)]">
                  <strong>Post-Event Outcome:</strong> {selectedEvent.past_summary}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[var(--background)] border border-[var(--border)] rounded-xl p-4 text-xs">
                <div>
                  <div className="text-[var(--muted-foreground)] uppercase">Date &amp; Time</div>
                  <div className="font-semibold text-[var(--foreground)] mt-0.5 tabular-nums">
                    {formatDateTime(selectedEvent.event_date)}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--muted-foreground)] uppercase">Location</div>
                  <div className="font-semibold text-[var(--foreground)] mt-0.5">
                    {selectedEvent.location}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--muted-foreground)] uppercase">Capacity</div>
                  <div className="font-semibold text-[var(--foreground)] mt-0.5 tabular-nums">
                    {selectedEvent.registered_count} / {selectedEvent.capacity} filled
                  </div>
                </div>
              </div>

              {selectedEvent.status === 'completed' ? (
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl text-xs text-[var(--muted-foreground)]">
                  This activity has already concluded. Check upcoming events to register for future drives.
                </div>
              ) : activeRegForSelected ? (
                <div className="p-5 bg-[var(--brand-green-soft)] border border-[var(--brand-green)] rounded-xl space-y-3">
                  <div className="flex items-center gap-2 font-serif font-bold text-[var(--foreground)]">
                    <CheckCircle2 className="w-5 h-5 text-[var(--brand-green)]" />
                    You Are Registered ({activeRegForSelected.role_preference})
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Registered under <strong className="text-[var(--foreground)]">{activeRegForSelected.email}</strong>. Need to free your spot?
                  </p>
                  <button
                    type="button"
                    onClick={() => setCancelTargetReg(activeRegForSelected)}
                    className="px-4 py-2 text-xs font-semibold border border-red-400 text-red-400 rounded-[10px] hover:bg-red-500/10"
                  >
                    Cancel Registration
                  </button>
                </div>
              ) : regSuccess ? (
                <div className="p-5 bg-[var(--brand-green-soft)] border border-[var(--brand-green)] rounded-xl space-y-2">
                  <div className="flex items-center gap-2 font-serif font-bold text-[var(--foreground)]">
                    <CheckCircle2 className="w-5 h-5 text-[var(--brand-green)]" />
                    Volunteer Registration Confirmed
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Registered <strong className="text-[var(--foreground)]">{regName}</strong> ({regEmail}) for{' '}
                    <strong className="text-[var(--foreground)]">{selectedEvent.title}</strong>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4 pt-3 border-t border-[var(--border)]">
                  <h3 className="font-serif text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[var(--brand-green)]" />
                    Volunteer Registration
                  </h3>

                  {regError && (
                    <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-[10px]">
                      {regError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className={FIELD_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className={FIELD_CLS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className={FIELD_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                        Preferred Role
                      </label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                        className={FIELD_CLS}
                      >
                        <option value="Field Cleanup Volunteer">Field Cleanup Volunteer</option>
                        <option value="Waste Audit & Weighing">Waste Audit &amp; Weighing</option>
                        <option value="Documentation & Outreach">Documentation &amp; Outreach</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 text-sm font-medium border border-[var(--border)] rounded-[10px] text-[var(--foreground)]"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={
                        regBusy || selectedEvent.registered_count >= selectedEvent.capacity
                      }
                      className="px-5 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-50"
                    >
                      {selectedEvent.registered_count >= selectedEvent.capacity
                        ? 'Capacity Full'
                        : regBusy
                          ? 'Registering...'
                          : 'Confirm Registration'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTargetReg)}
        title="Cancel Event Registration"
        message="Are you sure you want to cancel your volunteer spot for this event? Another community member will be able to take the slot."
        confirmLabel="Yes, Cancel Spot"
        danger
        busy={cancelBusy}
        onConfirm={confirmCancelRegistration}
        onCancel={() => setCancelTargetReg(null)}
      />
    </div>
  );
}
