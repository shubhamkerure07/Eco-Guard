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
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
            Events &amp; Volunteer Drives
          </h1>
          <p className="text-xs sm:text-sm text-[#526057] mt-1">
            Create, edit, publish, complete, or cancel events across cleanups, workshops, seminars, and campaigns.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] self-start"
        >
          <Plus className="w-4 h-4" />
          New Event
        </button>
      </div>

      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBFBF8] border-b border-[#D5DCD2] text-[#526057] uppercase">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Category &amp; Format</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#526057]">
                    Loading events...
                  </td>
                </tr>
              ) : (
                activities.map((act) => (
                  <tr key={act.id} className="hover:bg-[#F6F5EF]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#173D32]">{act.title}</div>
                      <div className="text-[11px] text-[#526057]">{act.location}</div>
                    </td>
                    <td className="px-4 py-3 text-[#3D4A42]">
                      <div>{ACTIVITY_CATEGORY_LABELS[act.category]}</div>
                      <div className="text-[11px] text-[#526057]">
                        {EVENT_FORMAT_LABELS[act.event_format ?? 'in_person']}
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#526057]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateTime(act.event_date)}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {act.registered_count} / {act.capacity}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold uppercase rounded-sm border ${
                          act.status === 'published'
                            ? 'bg-[#32745A]/12 text-[#173D32] border-[#32745A]/30'
                            : act.status === 'completed'
                              ? 'bg-[#4B9EB4]/15 text-[#1E5666] border-[#4B9EB4]/35'
                              : act.status === 'cancelled'
                                ? 'bg-[#A64B3C]/10 text-[#8C3325] border-[#A64B3C]/30'
                                : 'bg-[#F6F5EF] text-[#526057] border-[#D5DCD2]'
                        }`}
                      >
                        {act.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleViewRegistrations(act)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Roster
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(act)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      {act.status === 'published' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(act.id, 'completed')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#4B9EB4]/40 text-[#1E5666] rounded-sm"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(act.id, 'cancelled')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#A64B3C]/40 text-[#8C3325] rounded-sm hover:bg-[#A64B3C]/10"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#32745A] text-[#173D32] rounded-sm"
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
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingId ? 'Edit Community Event' : 'Create Community Event'}
              </h2>
              <button type="button" onClick={() => setFormOpen(false)} className="text-[#A9BFA7] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveActivity} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {formError && (
                <div className="p-3 text-xs bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                  >
                    {Object.entries(ACTIVITY_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Format *</label>
                  <select
                    value={eventFormat}
                    onChange={(e) => setEventFormat(e.target.value as EventFormat)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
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
                  <label className="block text-xs font-semibold mb-1">Date &amp; Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Volunteer Capacity *</label>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Organizer *</label>
                  <input
                    type="text"
                    required
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Post-Event Summary (Optional, for completed events)
                </label>
                <input
                  type="text"
                  value={pastSummary}
                  onChange={(e) => setPastSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm border border-[#D5DCD2] rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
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
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between">
              <div>
                <div className="text-xs text-[#A9BFA7]">Registered Volunteers</div>
                <h2 className="font-display text-base font-bold">{regModalActivity.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setRegModalActivity(null)}
                className="text-[#A9BFA7] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3 text-xs">
              <div className="text-[#526057]">
                Portal signups recorded ({registrations.length}):
              </div>
              {registrations.length === 0 ? (
                <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm text-[#526057]">
                  No individual volunteer signups recorded via portal registration yet.
                </div>
              ) : (
                <ul className="divide-y divide-[#ECEFE9] border border-[#D5DCD2] rounded-sm">
                  {registrations.map((reg) => (
                    <li key={reg.id} className="p-3 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[#173D32]">{reg.full_name}</div>
                        <div className="text-[#526057]">
                          {reg.email} &middot; Status: {reg.status}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-[#EEF2EC] text-[#173D32] rounded-sm font-medium">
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
