import { useEffect, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type { ActivityRegistration, CommunityActivity } from '@/types';
import { formatDateTime } from '@/utils/formatters';

export function MyActivitiesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [registrations, setRegistrations] = useState<ActivityRegistration[]>([]);
  const [activitiesMap, setActivitiesMap] = useState<Record<string, CommunityActivity>>({});
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<ActivityRegistration | null>(null);
  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [regs, acts] = await Promise.all([
        dataService.listUserRegistrations(user.id, user.email),
        dataService.listActivities(true),
      ]);
      const map: Record<string, CommunityActivity> = {};
      acts.forEach((a) => {
        map[a.id] = a;
      });
      setActivitiesMap(map);
      setRegistrations(regs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await dataService.cancelRegistration(cancelTarget.id);
      showToast('Registration cancelled.', 'info');
      setCancelTarget(null);
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel registration.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Breadcrumbs items={[{ label: 'Profile', to: '/profile' }, { label: 'My Activities' }]} />
            <h1 className="font-display text-3xl font-bold text-[#173D32]">
              My Volunteer Activities
            </h1>
            <p className="text-sm text-[#526057] mt-1">
              Events and cleanup drives registered under {user?.email}.
            </p>
          </div>
          <Link
            to="/events"
            className="px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] self-start"
          >
            Browse Events
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={3} />
        ) : registrations.length === 0 ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#173D32]">
              No Event Registrations Found
            </h2>
            <p className="text-sm text-[#526057]">
              Explore upcoming cleanup drives, workshops, and seminars on the Events page to volunteer.
            </p>
            <Link to="/events" className="text-sm font-semibold text-[#173D32] underline">
              Explore Upcoming Events &rarr;
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => {
              const event = activitiesMap[reg.activity_id];
              return (
                <article
                  key={reg.id}
                  className="bg-white border border-[#D5DCD2] rounded-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 font-semibold uppercase rounded-sm border ${
                          reg.status === 'registered'
                            ? 'bg-[#32745A]/12 text-[#173D32] border-[#32745A]/30'
                            : 'bg-[#A64B3C]/10 text-[#8C3325] border-[#A64B3C]/30'
                        }`}
                      >
                        {reg.status}
                      </span>
                      <span className="text-[#526057]">{reg.role_preference}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#173D32]">
                      {event ? event.title : `Activity (${reg.activity_id})`}
                    </h2>
                    {event && (
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#526057]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#32745A]" />
                          {formatDateTime(event.event_date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#32745A]" />
                          {event.location}
                        </span>
                      </div>
                    )}
                  </div>

                  {reg.status === 'registered' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(reg)}
                      className="px-4 py-2 text-xs font-semibold border border-[#8C3325] text-[#8C3325] rounded-sm hover:bg-[#A64B3C]/10 self-start sm:self-center"
                    >
                      Cancel Registration
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Volunteer Registration"
        message="Confirm cancellation of your spot? You can re-register later if capacity remains open."
        confirmLabel="Cancel Spot"
        danger
        busy={busy}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
