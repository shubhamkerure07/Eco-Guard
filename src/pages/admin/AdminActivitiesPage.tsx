import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, Edit3, Plus, Users, X, XCircle } from 'lucide-react';
import { dataService } from '@/services/dataService';
import type { ActivityCategory, ActivityRegistration, CommunityActivity } from '@/types';
import { ACTIVITY_CATEGORY_LABELS, formatDateTime } from '@/utils/formatters';

export function AdminActivitiesPage() {
  const [activities, setActivities] = useState<CommunityActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('cleanup_drive');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('ECOGUARD NSS Unit');
  const [capacity, setCapacity] = useState(40);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/plastic-cleanup.jpg');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Registrations modal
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
    setEventDate('2027-01-15T07:30');
    setLocation('');
    setOrganizer('ECOGUARD NSS Unit');
    setCapacity(40);
    setDescription('');
    setImageUrl('/images/plastic-cleanup.jpg');
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (act: CommunityActivity) => {
    setEditingId(act.id);
    setTitle(act.title);
    setCategory(act.category);
    setEventDate(act.event_date.slice(0, 16));
    setLocation(act.location);
    setOrganizer(act.organizer);
    setCapacity(act.capacity);
    setDescription(act.description);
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
          event_date: new Date(eventDate).toISOString(),
          location: location.trim(),
          organizer: organizer.trim(),
          capacity: Number(capacity),
          description: description.trim(),
          image_url: imageUrl,
          status: 'published',
        },
        editingId ?? undefined,
      );
      setFormOpen(false);
      loadActivities();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save activity.');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'published' | 'cancelled') => {
    await dataService.setActivityStatus(id, status);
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
            Activities &amp; Volunteer Drives
          </h1>
          <p className="text-xs sm:text-sm text-[#526057] mt-1">
            Create, edit, publish, or cancel environmental drives and inspect registered volunteers.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] self-start"
        >
          <Plus className="w-4 h-4" />
          New Activity
        </button>
      </div>

      {/* Activities Table */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBFBF8] border-b border-[#D5DCD2] text-[#526057] uppercase">
              <tr>
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">Category</th>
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
                    Loading activities...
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
                      {ACTIVITY_CATEGORY_LABELS[act.category]}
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
                            : act.status === 'cancelled'
                              ? 'bg-[#A64B3C]/10 text-[#8C3325] border-[#A64B3C]/30'
                              : 'bg-[#F6F5EF] text-[#526057] border-[#D5DCD2]'
                        }`}
                      >
                        {act.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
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
                      {act.status !== 'cancelled' ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(act.id, 'cancelled')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#A64B3C]/40 text-[#8C3325] rounded-sm hover:bg-[#A64B3C]/10"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      ) : (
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

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingId ? 'Edit Community Activity' : 'Create Community Activity'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="text-[#A9BFA7] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveActivity} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 text-xs bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1">Activity Title *</label>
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
                    <option value="cleanup_drive">Cleanup Drive</option>
                    <option value="lake_restoration">Lake Restoration</option>
                    <option value="waste_workshop">Segregation Workshop</option>
                    <option value="tree_awareness">Tree &amp; Watershed Event</option>
                  </select>
                </div>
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
                  {busy ? 'Saving...' : 'Publish Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registrations Roster Modal */}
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
                Showing direct portal registrations recorded for this session ({registrations.length}):
              </div>
              {registrations.length === 0 ? (
                <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm text-[#526057]">
                  No individual volunteer signups recorded yet via the registration modal.
                </div>
              ) : (
                <ul className="divide-y divide-[#ECEFE9] border border-[#D5DCD2] rounded-sm">
                  {registrations.map((reg) => (
                    <li key={reg.id} className="p-3 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[#173D32]">{reg.full_name}</div>
                        <div className="text-[#526057]">{reg.email}</div>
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
