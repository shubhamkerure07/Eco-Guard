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
      <div className="max-w-5xl mx-auto px-4 py-14 text-sm text-[#526057]">
        Loading project dossier...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#173D32]">Project Not Found</h1>
        <p className="text-sm text-[#526057]">
          The requested community project entry could not be located.
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] underline"
        >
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
          <Breadcrumbs
            items={[
              { label: 'Projects', to: '/projects' },
              { label: project.title },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#32745A]">
              {PROJECT_CATEGORY_LABELS[project.category]}
            </span>
            <span
              className={`px-2.5 py-0.5 text-xs font-semibold border rounded-sm ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
            {project.is_demo && (
              <span className="text-xs px-2 py-0.5 bg-[#D49A42]/12 border border-[#D49A42]/35 text-[#845714] rounded-sm">
                Demonstration Project
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            {project.title}
          </h1>
        </div>

        {/* Cover Image & Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
            <img
              src={project.image_url}
              alt={project.title}
              className="w-full h-72 sm:h-96 object-cover"
            />
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#173D32]">
                Project Overview
              </h2>
              <p className="text-sm sm:text-base text-[#3D4A42] leading-relaxed">
                {project.description}
              </p>

              <div className="pt-4 border-t border-[#ECEFE9]">
                <h3 className="font-display text-base font-bold text-[#173D32] mb-3">
                  Key Objectives
                </h3>
                <ul className="space-y-2 text-sm text-[#3D4A42]">
                  {project.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#32745A] shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#173D32]">
                Site &amp; Timeline Details
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-[#3D4A42]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#32745A] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase text-[#526057]">Location</div>
                    <div className="font-medium text-[#173D32]">{project.location}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#32745A] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase text-[#526057]">Timeline</div>
                    <div className="font-medium text-[#173D32]">{project.timeline}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#32745A] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase text-[#526057]">Organizer</div>
                    <div className="font-medium text-[#173D32]">{project.organizer}</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECEFE9] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#526057] uppercase">Actual Progress</span>
                  <span className="font-mono font-bold text-[#173D32] tabular-nums">
                    {project.progress_percent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-[#ECEFE8] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#32745A]"
                    style={{ width: `${project.progress_percent}%` }}
                  />
                </div>
                <p className="text-xs text-[#4A554E] leading-relaxed pt-1">
                  {project.progress_summary}
                </p>
              </div>
            </div>

            <div className="bg-[#ECEFE8] border border-[#D5DCD2] rounded-sm p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#173D32]">
                How to Participate
              </h3>
              <p className="text-xs sm:text-sm text-[#3D4A42] leading-relaxed">
                {project.participation_info}
              </p>
              <Link
                to="/events"
                className="inline-block px-4 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                Browse Related Events
              </Link>
            </div>
          </aside>
        </div>

        {/* Before-and-After Evidence */}
        {(project.before_image_url || project.after_image_url) && (
          <section className="bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#173D32]">
                Documented Before &amp; After Evidence
              </h2>
              <p className="text-xs text-[#526057]">
                Field comparison photos logged across survey and cleanup cycles.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.before_image_url && (
                <figure className="border border-[#D5DCD2] rounded-sm overflow-hidden bg-[#FBFBF8]">
                  <img
                    src={project.before_image_url}
                    alt={project.before_caption || 'Before condition'}
                    className="w-full h-56 object-cover"
                  />
                  <figcaption className="p-3 text-xs text-[#4A554E]">
                    <strong>Before:</strong> {project.before_caption}
                  </figcaption>
                </figure>
              )}
              {project.after_image_url && (
                <figure className="border border-[#D5DCD2] rounded-sm overflow-hidden bg-[#FBFBF8]">
                  <img
                    src={project.after_image_url}
                    alt={project.after_caption || 'After condition'}
                    className="w-full h-56 object-cover"
                  />
                  <figcaption className="p-3 text-xs text-[#4A554E]">
                    <strong>After:</strong> {project.after_caption}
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
