import { useState, type FormEvent } from 'react';
import { Calendar, ClipboardList, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--brand-green)]';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [nssUnit, setNssUnit] = useState(user?.nss_unit ?? '');
  const [wardOrArea, setWardOrArea] = useState(user?.ward_or_area ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName,
        nss_unit: nssUnit,
        ward_or_area: wardOrArea,
        phone,
      });
      showToast('Profile settings saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'My Profile' }]} />
          <h1 className="font-serif text-3xl font-bold text-[var(--foreground)]">Account Profile</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            Manage your civic participation details and access your reports and volunteer registrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/my-reports"
            className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--brand-green)] transition-colors flex items-center gap-3"
          >
            <ClipboardList className="w-5 h-5 text-[var(--brand-green)]" />
            <div>
              <div className="font-serif text-sm font-bold text-[var(--foreground)]">My Reports</div>
              <div className="text-xs text-[var(--muted-foreground)]">Track submitted observations</div>
            </div>
          </Link>

          <Link
            to="/my-activities"
            className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--brand-green)] transition-colors flex items-center gap-3"
          >
            <Calendar className="w-5 h-5 text-[var(--hero-primary)]" />
            <div>
              <div className="font-serif text-sm font-bold text-[var(--foreground)]">My Activities</div>
              <div className="text-xs text-[var(--muted-foreground)]">Manage event signups</div>
            </div>
          </Link>

          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/40 rounded-xl p-5 hover:border-[var(--brand-green)] transition-colors flex items-center gap-3"
            >
              <ShieldCheck className="w-5 h-5 text-[var(--brand-green)]" />
              <div>
                <div className="font-serif text-sm font-bold text-[var(--foreground)]">Coordinator Console</div>
                <div className="text-xs text-[var(--brand-green)]">Open admin operations</div>
              </div>
            </Link>
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <UserIcon className="w-5 h-5 text-[var(--brand-green)]" />
              <div>
                <div className="text-sm font-bold text-[var(--foreground)]">{user.email}</div>
                <div className="text-xs text-[var(--muted-foreground)] uppercase">Role: {user.role}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={FIELD_CLS}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                Ward or Neighborhood Area
              </label>
              <input
                type="text"
                value={wardOrArea}
                onChange={(e) => setWardOrArea(e.target.value)}
                placeholder="e.g., Ward 12 — Riverside"
                className={FIELD_CLS}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                NSS Unit / Campus Group (Optional)
              </label>
              <input
                type="text"
                value={nssUnit}
                onChange={(e) => setNssUnit(e.target.value)}
                placeholder="e.g., NSS Unit 04"
                className={FIELD_CLS}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={FIELD_CLS}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
