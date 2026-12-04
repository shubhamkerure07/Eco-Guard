import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Calendar, MapPin, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CardSkeletonGrid } from '@/components/common/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { CommunityProject, ProjectCategory, ProjectStatus } from '@/types';
import { PROJECT_CATEGORY_LABELS, PROJECT_STATUS_META } from '@/utils/formatters';

const STATUS_TABS: Array<{ value: ProjectStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All Projects' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'planned', label: 'Planned' },
  { value: 'completed', label: 'Completed' },
];

export function ProjectsPage() {
  const { isDemoMode } = useAuth();
  const [projects, setProjects] = useState<CommunityProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dataService
      .listProjects()
      .then(setProjects)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.organizer.toLowerCase().includes(q)
      );
    });
  }, [projects, statusFilter, categoryFilter, search]);

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'Community Projects' }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
            Longitudinal Environmental Action
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            Community Environmental Projects
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A554E] max-w-3xl leading-relaxed">
            Track planned, ongoing, and completed watershed restoration, waste segregation, composting, and environmental education initiatives with transparent progress milestones.
          </p>
        </div>

        {isDemoMode && (
          <div className="p-3.5 bg-[#D49A42]/12 border border-[#D49A42]/40 rounded-sm flex items-start gap-2.5 text-xs text-[#6B4A14]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Projects:</strong> Entries labeled <em>(Demo)</em> demonstrate project tracking, objectives, and before/after reporting workflows without claiming unverified real-world outcomes.
            </span>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3 py-1.5 text-xs font-semibold border rounded-sm transition-colors ${
                    statusFilter === tab.value
                      ? 'bg-[#173D32] text-white border-[#173D32]'
                      : 'bg-white text-[#3D4A42] border-[#D5DCD2] hover:border-[#173D32]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as ProjectCategory | 'all')}
                aria-label="Filter projects by category"
                className="h-10 px-3 py-1.5 text-xs leading-normal border border-[#C6D0C3] rounded-sm bg-white"
              >
                <option value="all">All 7 Project Categories</option>
                {Object.entries(PROJECT_CATEGORY_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 sm:w-64 flex items-center">
                <Search className="w-3.5 h-3.5 text-[#526057] absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  aria-label="Search projects"
                  className="w-full h-10 pl-8 pr-3 text-xs border border-[#C6D0C3] rounded-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Projects List */}
        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 text-sm text-[#526057]">
            No projects match your selected status, category, or search term.
          </div>
        ) : (
          <div className="space-y-6">
            {filtered.map((project) => {
              const statusMeta = PROJECT_STATUS_META[project.status];
              return (
                <article
                  key={project.id}
                  className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4 h-56 lg:h-auto bg-[#ECEFE8]">
                    <img
                      src={project.image_url}
                      alt={project.title}
                      width={640}
                      height={420}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#32745A]">
                          {PROJECT_CATEGORY_LABELS[project.category]}
                        </span>
                        <div className="flex items-center gap-2">
                          {project.is_demo && (
                            <span className="text-[11px] px-2 py-0.5 bg-[#F6F5EF] border border-[#D5DCD2] text-[#526057] rounded-sm">
                              Demo Project
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 text-xs font-semibold border rounded-sm ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                      </div>

                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#173D32]">
                        <Link to={`/projects/${project.slug}`} className="hover:text-[#32745A]">
                          {project.title}
                        </Link>
                      </h2>

                      <p className="text-sm text-[#4A554E] leading-relaxed">
                        {project.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-[#3D4A42]">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                          <span className="truncate">{project.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                          <span className="truncate">{project.timeline}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#32745A] shrink-0" />
                          <span className="truncate">{project.organizer}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#ECEFE9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 max-w-sm space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#526057]">Documented Progress</span>
                          <span className="font-mono font-semibold text-[#173D32] tabular-nums">
                            {project.progress_percent}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#ECEFE8] rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-[#32745A]"
                            style={{ width: `${project.progress_percent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
                      >
                        Inspect Project Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
