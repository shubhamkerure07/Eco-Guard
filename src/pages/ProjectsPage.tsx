import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, MapPin, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CardSkeletonGrid } from '@/components/common/Skeleton';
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
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)] mb-2">
            Longitudinal Environmental Action
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--foreground)]">
            Community Environmental Projects
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted-foreground)] max-w-3xl leading-relaxed">
            Track planned, ongoing, and completed watershed restoration, waste segregation, composting, and environmental education initiatives with transparent progress milestones.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3.5 py-1.5 text-xs font-semibold border rounded-lg transition-colors ${
                    statusFilter === tab.value
                      ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-transparent'
                      : 'bg-[var(--background)] text-[var(--foreground)]/80 border-[var(--border)] hover:border-[var(--brand-green)]'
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
                className="h-10 px-3 py-1.5 text-xs leading-normal border border-[var(--input)] rounded-lg bg-[var(--background)] text-[var(--foreground)]"
              >
                <option value="all">All 7 Project Categories</option>
                {Object.entries(PROJECT_CATEGORY_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 sm:w-64 flex items-center">
                <Search className="w-3.5 h-3.5 text-[var(--muted-foreground)] absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  aria-label="Search projects"
                  className="w-full h-10 pl-8 pr-3 text-xs border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : filtered.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-sm text-[var(--muted-foreground)]">
            No projects match your selected status, category, or search term.
          </div>
        ) : (
          <div className="space-y-6">
            {filtered.map((project) => {
              const statusMeta = PROJECT_STATUS_META[project.status];
              return (
                <article
                  key={project.id}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4 h-56 lg:h-auto bg-[var(--muted)]">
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
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                          {PROJECT_CATEGORY_LABELS[project.category]}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-xs font-semibold border rounded-lg ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
                        <Link
                          to={`/projects/${project.slug}`}
                          className="hover:text-[var(--hero-primary)] transition-colors"
                        >
                          {project.title}
                        </Link>
                      </h2>

                      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                        {project.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-[var(--muted-foreground)]">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0" />
                          <span className="truncate">{project.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0" />
                          <span className="truncate">{project.timeline}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[var(--brand-green)] shrink-0" />
                          <span className="truncate">{project.organizer}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 max-w-sm space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[var(--muted-foreground)]">
                            Documented Progress
                          </span>
                          <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
                            {project.progress_percent}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[var(--muted)] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[var(--brand-green)]"
                            style={{ width: `${project.progress_percent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90"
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
