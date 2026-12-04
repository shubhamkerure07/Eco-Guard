import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { dataService } from '@/services/dataService';
import type { CommunityProject } from '@/types';
import { PROJECT_CATEGORY_LABELS, PROJECT_STATUS_META } from '@/utils/formatters';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<CommunityProject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    dataService
      .getProjectBySlug(slug)
      .then(setProject)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14 text-sm text-[var(--muted-foreground)]">
        Loading project dossier...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14 space-y-4">
        <h1 className="font-serif text-2xl font-bold">Project Not Found</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          The requested community project entry could not be located.
        </p>
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold underline">
          <ArrowLeft className="w-4 h-4" />
          Back to All Projects
        </Link>
      </div>
    );
  }

  const statusMeta = PROJECT_STATUS_META[project.status];

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <Breadcrumbs items={[{ label: 'Projects', to: '/projects' }, { label: project.title }]} />

          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
              {PROJECT_CATEGORY_LABELS[project.category]}
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-semibold border rounded-lg ${statusMeta.badgeClass}`}>
              {statusMeta.label}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
            {project.title}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <img
              src={project.image_url}
              alt={project.title}
              className="w-full h-72 sm:h-96 object-cover"
            />
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                Project Overview
              </h2>
              <p className="text-sm sm:text-base text-[var(--foreground)]/90 leading-relaxed">
                {project.description}
              </p>

              <div className="pt-4 border-t border-[var(--border)]">
                <h3 className="text-base font-bold text-[var(--foreground)] mb-3">
                  Key Objectives
                </h3>
                <ul className="space-y-2 text-sm text-[var(--muted-foreground)]">
                  {project.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">
                Site &amp; Timeline Details
              </h2>
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase text-[var(--muted-foreground)]">Location</div>
                    <div className="font-medium text-[var(--foreground)]">{project.location}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase text-[var(--muted-foreground)]">Timeline</div>
                    <div className="font-medium text-[var(--foreground)]">{project.timeline}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase text-[var(--muted-foreground)]">Organizer</div>
                    <div className="font-medium text-[var(--foreground)]">{project.organizer}</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--muted-foreground)] uppercase">
                    Actual Progress
                  </span>
                  <span className="font-mono font-bold text-[var(--foreground)] tabular-nums">
                    {project.progress_percent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[var(--muted)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand-green)]"
                    style={{ width: `${project.progress_percent}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed pt-1">
                  {project.progress_summary}
                </p>
              </div>
            </div>

            <div className="bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] border border-[var(--border)] rounded-xl p-6 space-y-3">
              <h3 className="text-base font-bold">How to Participate</h3>
              <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                {project.participation_info}
              </p>
              <Link
                to="/events"
                className="inline-block px-4 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
              >
                Browse Related Events
              </Link>
            </div>
          </aside>
        </div>

        {(project.before_image_url || project.after_image_url) && (
          <section className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                Documented Before &amp; After Evidence
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Field comparison photos logged across survey and cleanup cycles.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.before_image_url && (
                <figure className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--background)]">
                  <img
                    src={project.before_image_url}
                    alt={project.before_caption || 'Before condition'}
                    className="w-full h-56 object-cover"
                  />
                  <figcaption className="p-3 text-xs text-[var(--muted-foreground)]">
                    <strong className="text-[var(--foreground)]">Before:</strong> {project.before_caption}
                  </figcaption>
                </figure>
              )}
              {project.after_image_url && (
                <figure className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--background)]">
                  <img
                    src={project.after_image_url}
                    alt={project.after_caption || 'After condition'}
                    className="w-full h-56 object-cover"
                  />
                  <figcaption className="p-3 text-xs text-[var(--muted-foreground)]">
                    <strong className="text-[var(--foreground)]">After:</strong> {project.after_caption}
                  </figcaption>
                </figure>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
