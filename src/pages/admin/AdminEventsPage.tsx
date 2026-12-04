import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Edit3, Plus, Users, X, XCircle } from 'lucide-react';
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

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]';

export function AdminEventsPage() {
  const { showToast } = useToast();
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('cleanup_drive');
  const [eventFormat, setEventFormat] = useState<EventFormat>('in_person');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('ECOGUARD NSS Unit');
  const [capacity, setCapacity] = useState(40);
  const [description, setDescription] = useState('');
  const [pastSummary, setPastSummary] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/plastic-cleanup.jpg');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [regModalActivity, setRegModalActivity] = useState<CommunityActivity | null>(null);
  const [registrations, setRegistrations] = useState<ActivityRegistration[]>([]);

  const loadActivities = () => {
    setLoading(true);
    dataService
      .listActivities(true)
      .then(setActivities)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('cleanup_drive');
    setEventFormat('in_person');
    setEventDate('2027-01-15T07:30');
    setLocation('');
    setOrganizer('ECOGUARD NSS Unit');
    setCapacity(40);
    setDescription('');
    setPastSummary('');
    setImageUrl('/images/plastic-cleanup.jpg');
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (act: CommunityActivity) => {
    setEditingId(act.id);
    setTitle(act.title);
    setCategory(act.category);
    setEventFormat(act.event_format ?? 'in_person');
    setEventDate(act.event_date.slice(0, 16));
    setLocation(act.location);
    setOrganizer(act.organizer);
    setCapacity(act.capacity);
    setDescription(act.description);
    setPastSummary(act.past_summary ?? '');
    setImageUrl(act.image_url);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveActivity = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 4 || description.trim().length < 20) {
      setFormError('Title (4+ chars) and description (20+ chars) are required.');
      return;
    }
    setBusy(true);
    try {
      await dataService.createOrUpdateActivity(
        {
          title: title.trim(),
          category,
          event_format: eventFormat,
          event_date: new Date(eventDate).toISOString(),
          location: location.trim(),
          organizer: organizer.trim(),
          capacity: Number(capacity),
          description: description.trim(),
          past_summary: pastSummary.trim() || undefined,
          image_url: imageUrl,
          status: 'published',
        },
        editingId ?? undefined,
      );
      showToast(editingId ? 'Event updated.' : 'Event published.', 'success');
      setFormOpen(false);
      loadActivities();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save event.');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: 'published' | 'cancelled' | 'completed',
  ) => {
    await dataService.setActivityStatus(id, status);
    showToast(`Event status updated to ${status}.`, 'info');
    loadActivities();
  };

  const handleViewRegistrations = async (act: CommunityActivity) => {
    setRegModalActivity(act);
    const list = await dataService.listRegistrationsForActivity(act.id);
    setRegistrations(list);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
            Events &amp; Volunteer Drives
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
            Create, edit, publish, complete, or cancel events across cleanups, workshops, seminars, and campaigns.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 self-start"
        >
          <Plus className="w-4 h-4" />
          New Event
        </button>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--background)]/60 border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Category &amp; Format</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--muted-foreground)]">
                    Loading events...
                  </td>
                </tr>
              ) : (
                activities.map((act) => (
                  <tr key={act.id} className="hover:bg-[var(--muted)]/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--foreground)]">{act.title}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">{act.location}</div>
                    </td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">
                      <div>{ACTIVITY_CATEGORY_LABELS[act.category]}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)]/80">
                        {EVENT_FORMAT_LABELS[act.event_format ?? 'in_person']}
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--muted-foreground)]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateTime(act.event_date)}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--foreground)]">
                      {act.registered_count} / {act.capacity}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold uppercase rounded-md border ${
                          act.status === 'published'
                            ? 'bg-[var(--brand-green-soft)] text-[var(--brand-green)] border-[var(--brand-green)]/30'
                            : act.status === 'completed'
                              ? 'bg-[#72adfb]/15 text-[#72adfb] border-[#72adfb]/35'
                              : act.status === 'cancelled'
                                ? 'bg-red-500/10 text-red-400 border-red-500/30'
                                : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)]'
                        }`}
                      >
                        {act.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleViewRegistrations(act)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--border)] rounded-md hover:border-[var(--brand-green)] text-[var(--foreground)]"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Roster
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(act)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--border)] rounded-md hover:border-[var(--brand-green)] text-[var(--foreground)]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      {act.status === 'published' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(act.id, 'completed')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#72adfb]/40 text-[#72adfb] rounded-md"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(act.id, 'cancelled')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-500/40 text-red-400 rounded-md hover:bg-red-500/10"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        </>
                      )}
                      {act.status === 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(act.id, 'published')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--brand-green)] text-[var(--brand-green)] rounded-md"
                        >
                          Republish
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl max-w-xl w-full overflow-hidden my-8 shadow-2xl">
            <div className="px-6 py-4 bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-white">
                {editingId ? 'Edit Community Event' : 'Create Community Event'}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} className="text-[var(--hero-muted)] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveActivity} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {formError && (
                <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                    className={FIELD_CLS}
                  >
                    {Object.entries(ACTIVITY_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Format *</label>
                  <select
                    value={eventFormat}
                    onChange={(e) => setEventFormat(e.target.value as EventFormat)}
                    className={FIELD_CLS}
                  >
                    {Object.entries(EVENT_FORMAT_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={FIELD_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Volunteer Capacity *</label>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className={FIELD_CLS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={FIELD_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Organizer *</label>
                  <input
                    type="text"
                    required
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    className={FIELD_CLS}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                  Post-Event Summary (Optional, for completed events)
                </label>
                <input
                  type="text"
                  value={pastSummary}
                  onChange={(e) => setPastSummary(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm border border-[var(--border)] rounded-[10px] text-[var(--foreground)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
                >
                  {busy ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {regModalActivity && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--brand-green)]">Registered Volunteers</div>
                <h2 className="font-serif text-base font-bold text-white">{regModalActivity.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setRegModalActivity(null)}
                className="text-[var(--hero-muted)] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3 text-xs">
              <div className="text-[var(--muted-foreground)]">
                Portal signups recorded ({registrations.length}):
              </div>
              {registrations.length === 0 ? (
                <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl text-[var(--muted-foreground)]">
                  No individual volunteer signups recorded via portal registration yet.
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden">
                  {registrations.map((reg) => (
                    <li key={reg.id} className="p-3 flex items-center justify-between bg-[var(--background)]/40">
                      <div>
                        <div className="font-semibold text-[var(--foreground)]">{reg.full_name}</div>
                        <div className="text-[var(--muted-foreground)]">
                          {reg.email} &middot; Status: {reg.status}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-[var(--brand-green-soft)] text-[var(--brand-green)] rounded-md font-medium">
                        {reg.role_preference}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
