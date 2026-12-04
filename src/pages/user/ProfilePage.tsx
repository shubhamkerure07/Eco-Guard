import { useState, type FormEvent } from 'react';
import { Calendar, ClipboardList, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

export function ProfilePage() {
  const { user, updateProfile, isDemoMode } = useAuth();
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
    <div className="py-10 lg:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'My Profile' }]} />
          <h1 className="font-display text-3xl font-bold text-[#173D32]">Account Profile</h1>
          <p className="text-sm text-[#526057] mt-1">
            Manage your civic participation details and access your reports and volunteer registrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/my-reports"
            className="bg-white border border-[#D5DCD2] rounded-sm p-5 hover:border-[#173D32] transition-colors flex items-center gap-3"
          >
            <ClipboardList className="w-5 h-5 text-[#32745A]" />
            <div>
              <div className="font-display text-sm font-bold text-[#173D32]">My Reports</div>
              <div className="text-xs text-[#526057]">Track submitted observations</div>
            </div>
          </Link>

          <Link
            to="/my-activities"
            className="bg-white border border-[#D5DCD2] rounded-sm p-5 hover:border-[#173D32] transition-colors flex items-center gap-3"
          >
            <Calendar className="w-5 h-5 text-[#4B9EB4]" />
            <div>
              <div className="font-display text-sm font-bold text-[#173D32]">My Activities</div>
              <div className="text-xs text-[#526057]">Manage event signups</div>
            </div>
          </Link>

          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="bg-[#173D32] text-white border border-[#173D32] rounded-sm p-5 hover:bg-[#235243] transition-colors flex items-center gap-3"
            >
              <ShieldCheck className="w-5 h-5 text-[#A9BFA7]" />
              <div>
                <div className="font-display text-sm font-bold">Coordinator Console</div>
                <div className="text-xs text-[#C9D6CA]">Open admin operations</div>
              </div>
            </Link>
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECEFE9]">
            <div className="flex items-center gap-2.5">
              <UserIcon className="w-5 h-5 text-[#32745A]" />
              <div>
                <div className="text-sm font-bold text-[#173D32]">{user.email}</div>
                <div className="text-xs text-[#526057] uppercase">Role: {user.role}</div>
              </div>
            </div>
            {isDemoMode && (
              <span className="px-2.5 py-1 text-xs bg-[#D49A42]/12 border border-[#D49A42]/35 text-[#845714] rounded-sm">
                Demo Session
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                Ward or Neighborhood Area
              </label>
              <input
                type="text"
                value={wardOrArea}
                onChange={(e) => setWardOrArea(e.target.value)}
                placeholder="e.g., Ward 12 — Riverside"
                className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                NSS Unit / Campus Group (Optional)
              </label>
              <input
                type="text"
                value={nssUnit}
                onChange={(e) => setNssUnit(e.target.value)}
                placeholder="e.g., NSS Unit 04"
                className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
