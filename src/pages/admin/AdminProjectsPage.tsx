import { useEffect, useState, type FormEvent } from 'react';
import { Edit3, Plus, X } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type { CommunityProject, ProjectCategory, ProjectStatus } from '@/types';
import { PROJECT_CATEGORY_LABELS, PROJECT_STATUS_META } from '@/utils/formatters';

export function AdminProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<CommunityProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('lake_restoration');
  const [status, setStatus] = useState<ProjectStatus>('planned');
  const [location, setLocation] = useState('');
  const [timeline, setTimeline] = useState('');
  const [organizer, setOrganizer] = useState('ECOGUARD NSS Unit');
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressSummary, setProgressSummary] = useState('');
  const [participationInfo, setParticipationInfo] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  const loadProjects = () => {
    setLoading(true);
    dataService
      .listProjects()
      .then(setProjects)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setCategory('lake_restoration');
    setStatus('planned');
    setLocation('');
    setTimeline('Jan 2027 – May 2027');
    setOrganizer('ECOGUARD NSS Unit');
    setProgressPercent(10);
    setProgressSummary('');
    setParticipationInfo('Volunteers can register via the Events page.');
    setObjectivesText('Map site conditions\nOrganize community drive');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (p: CommunityProject) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setStatus(p.status);
    setLocation(p.location);
    setTimeline(p.timeline);
    setOrganizer(p.organizer);
    setProgressPercent(p.progress_percent);
    setProgressSummary(p.progress_summary);
    setParticipationInfo(p.participation_info);
    setObjectivesText(p.objectives.join('\n'));
    setDescription(p.description);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const objectives = objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await dataService.saveProject(
        {
          title: title.trim(),
          category,
          status,
          description: description.trim(),
          location: location.trim(),
          timeline: timeline.trim(),
          organizer: organizer.trim(),
          objectives,
          progress_percent: Number(progressPercent),
          progress_summary: progressSummary.trim(),
          participation_info: participationInfo.trim(),
        },
        editingId ?? undefined,
      );
      showToast(editingId ? 'Project updated.' : 'Project created.', 'success');
      setModalOpen(false);
      loadProjects();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save project.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
            Community Projects Management
          </h1>
          <p className="text-xs sm:text-sm text-[#526057] mt-1">
            Publish planned, ongoing, and completed environmental projects with progress percentages and objectives.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] self-start"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBFBF8] border-b border-[#D5DCD2] text-[#526057] uppercase">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Timeline</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#526057]">
                    Loading projects...
                  </td>
                </tr>
              ) : (
                projects.map((p) => {
                  const meta = PROJECT_STATUS_META[p.status];
                  return (
                    <tr key={p.id} className="hover:bg-[#F6F5EF]">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#173D32]">{p.title}</div>
                        <div className="text-[11px] text-[#526057]">{p.location}</div>
                      </td>
                      <td className="px-4 py-3 text-[#3D4A42]">
                        {PROJECT_CATEGORY_LABELS[p.category]}
                      </td>
                      <td className="px-4 py-3 text-[#526057]">{p.timeline}</td>
                      <td className="px-4 py-3 font-mono tabular-nums">{p.progress_percent}%</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-[11px] font-semibold border rounded-sm ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-2xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingId ? 'Edit Community Project' : 'Create Community Project'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#A9BFA7] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                  >
                    {Object.entries(PROJECT_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                  >
                    <option value="planned">Planned</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Progress %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={progressPercent}
                    onChange={(e) => setProgressPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <label className="block text-xs font-semibold mb-1">Timeline *</label>
                  <input
                    type="text"
                    required
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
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
                <label className="block text-xs font-semibold mb-1">Objectives (One per line)</label>
                <textarea
                  rows={3}
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Progress Summary</label>
                  <input
                    type="text"
                    value={progressSummary}
                    onChange={(e) => setProgressSummary(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Participation Info</label>
                  <input
                    type="text"
                    value={participationInfo}
                    onChange={(e) => setParticipationInfo(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm border border-[#D5DCD2] rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
                >
                  {busy ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
