import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { MotionReveal } from '@/components/common/MotionPrimitives';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { ActivityCategory, CommunityActivity } from '@/types';
import { ACTIVITY_CATEGORY_LABELS, formatDateTime } from '@/utils/formatters';

const CATEGORY_OPTIONS: Array<{ value: ActivityCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Activities' },
  { value: 'cleanup_drive', label: 'Cleanup Drives' },
  { value: 'lake_restoration', label: 'Lake Restoration' },
  { value: 'waste_workshop', label: 'Segregation Workshops' },
  { value: 'tree_awareness', label: 'Tree & Watershed Events' },
];

export function CommunityActivitiesPage() {
  const { user, isDemoMode } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<ActivityCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  const [selectedActivity, setSelectedActivity] = useState<CommunityActivity | null>(null);
  const [regName, setRegName] = useState(user?.full_name ?? '');
  const [regEmail, setRegEmail] = useState(user?.email ?? '');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState('Field Volunteer');
  const [regBusy, setRegBusy] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState(false);

  const loadActivities = () => {
    setLoading(true);
    dataService
      .listActivities(false)
      .then((list) => {
        setActivities(list);
        const paramId = searchParams.get('event');
        if (paramId) {
          const found = list.find((a) => a.id === paramId);
          if (found) setSelectedActivity(found);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      setRegName((prev) => prev || user.full_name);
      setRegEmail((prev) => prev || user.email);
    }
  }, [user]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((act) => {
      if (categoryFilter !== 'all' && act.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        act.title.toLowerCase().includes(q) ||
        act.location.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q)
      );
    });
  }, [activities, categoryFilter, search]);

  const openModal = (act: CommunityActivity) => {
    setSelectedActivity(act);
    setRegError(null);
    setRegSuccess(false);
    setSearchParams({ event: act.id });
  };

  const closeModal = () => {
    setSelectedActivity(null);
    setSearchParams({});
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;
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
        activity_id: selectedActivity.id,
        user_id: user?.id ?? null,
        full_name: regName,
        email: regEmail,
        phone: regPhone,
        role_preference: regRole,
      });
      setRegSuccess(true);
      loadActivities();
      setSelectedActivity((prev) =>
        prev ? { ...prev, registered_count: prev.registered_count + 1 } : null,
      );
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setRegBusy(false);
    }
  };

  return (
    <div className="py-12 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <MotionReveal variant="fade-down" className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
            Civic Field Participation
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            Community Environmental Activities
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A554E] leading-relaxed">
            Join scheduled riverfront cleanups, lake restoration awareness walks, waste segregation clinics, and native planting orientation sessions.
          </p>
        </MotionReveal>

        {isDemoMode && (
          <div className="p-3.5 bg-[#D49A42]/12 border border-[#D49A42]/40 rounded-sm flex items-start gap-2.5 text-xs text-[#6B4A14]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Schedule:</strong> Events below marked <em>Demo</em> represent sample NSS volunteer calendar entries. Registrations created here persist locally in your browser until connected to a live Supabase backend.
            </span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategoryFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-semibold border rounded-sm transition-colors ${
                  categoryFilter === opt.value
                    ? 'bg-[#173D32] text-white border-[#173D32]'
                    : 'bg-white text-[#3D4A42] border-[#D5DCD2] hover:border-[#173D32]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#526057] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event or location..."
              aria-label="Search activities"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
            />
          </div>
        </div>

        {/* Activities Grid */}
        {loading ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 text-sm text-[#526057]">
            Loading community activities...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 text-sm text-[#526057]">
            No activities match your current filter or search query.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((act, idx) => {
              const spotsLeft = Math.max(0, act.capacity - act.registered_count);
              const pct = Math.min(100, Math.round((act.registered_count / act.capacity) * 100));
              return (
                <MotionReveal key={act.id} variant="card-pop" delayMs={idx * 80}>
                  <article className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden flex flex-col h-full">
                    <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                      <div className="sm:col-span-5 h-48 sm:h-auto bg-[#ECEFE8] overflow-hidden">
                        <img
                          src={act.image_url}
                          alt={act.title}
                          width={600}
                          height={450}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                        />
                      </div>
                      <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#32745A]">
                              {ACTIVITY_CATEGORY_LABELS[act.category]}
                            </span>
                            {act.is_demo && (
                              <span className="text-[11px] px-2 py-0.5 bg-[#F6F5EF] border border-[#D5DCD2] text-[#526057] rounded-sm">
                                Demo Event
                              </span>
                            )}
                          </div>
                          <h2 className="font-display text-lg font-bold text-[#173D32] leading-snug mb-2">
                            {act.title}
                          </h2>
                          <p className="text-xs text-[#4A554E] leading-relaxed line-clamp-3 mb-3">
                            {act.description}
                          </p>

                          <div className="space-y-1 text-xs text-[#3D4A42]">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                              <span className="tabular-nums">{formatDateTime(act.event_date)}</span>
                            </div>
                            <div className="flex items-start gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[#32745A] shrink-0 mt-0.5" />
                              <span>{act.location}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                              <span>Organizer: {act.organizer}</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-[#ECEFE9]">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#526057] tabular-nums">
                              {act.registered_count} / {act.capacity} volunteers
                            </span>
                            <span className="font-semibold text-[#173D32] tabular-nums">
                              {spotsLeft} spots left
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#ECEFE8] rounded-sm overflow-hidden">
                            <div
                              className="h-full bg-[#32745A]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => openModal(act)}
                            className="nav-press-feedback w-full px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
                          >
                            Event Details &amp; Register
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </MotionReveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Accessible Event Details & Registration Modal */}
      {selectedActivity && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-2xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#A9BFA7] font-semibold">
                  {ACTIVITY_CATEGORY_LABELS[selectedActivity.category]}
                </span>
                <h2 id="activity-modal-title" className="font-display text-lg font-bold">
                  {selectedActivity.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close event modal"
                className="p-1.5 text-[#A9BFA7] hover:text-white rounded-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <p className="text-sm text-[#4A554E] leading-relaxed">
                {selectedActivity.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm p-4 text-xs">
                <div>
                  <div className="text-[#526057] uppercase">Date &amp; Time</div>
                  <div className="font-semibold text-[#173D32] mt-0.5 tabular-nums">
                    {formatDateTime(selectedActivity.event_date)}
                  </div>
                </div>
                <div>
                  <div className="text-[#526057] uppercase">Location</div>
                  <div className="font-semibold text-[#173D32] mt-0.5">
                    {selectedActivity.location}
                  </div>
                </div>
                <div>
                  <div className="text-[#526057] uppercase">Capacity</div>
                  <div className="font-semibold text-[#173D32] mt-0.5 tabular-nums">
                    {selectedActivity.registered_count} / {selectedActivity.capacity} filled
                  </div>
                </div>
              </div>

              {regSuccess ? (
                <div className="p-5 bg-[#32745A]/10 border border-[#32745A] rounded-sm space-y-2">
                  <div className="flex items-center gap-2 font-display font-bold text-[#173D32]">
                    <CheckCircle2 className="w-5 h-5 text-[#32745A]" />
                    Volunteer Registration Confirmed
                  </div>
                  <p className="text-xs text-[#3D4A42]">
                    Registered <strong>{regName}</strong> ({regEmail}) for{' '}
                    <strong>{selectedActivity.title}</strong>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4 pt-2 border-t border-[#ECEFE9]">
                  <h3 className="font-display text-base font-bold text-[#173D32] flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#32745A]" />
                    Volunteer Registration
                  </h3>

                  {regError && (
                    <div className="p-3 text-xs bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm">
                      {regError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#202923] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#202923] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#202923] mb-1">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#202923] mb-1">
                        Preferred Volunteer Role
                      </label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                      >
                        <option value="Field Volunteer">Field Cleanup Volunteer</option>
                        <option value="Waste Audit & Weighing">Waste Audit &amp; Weighing</option>
                        <option value="Documentation & Outreach">Documentation &amp; Outreach</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-4 py-2 text-sm font-medium border border-[#D5DCD2] rounded-sm"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={
                        regBusy || selectedActivity.registered_count >= selectedActivity.capacity
                      }
                      className="px-5 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-50"
                    >
                      {selectedActivity.registered_count >= selectedActivity.capacity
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
    </div>
  );
}
