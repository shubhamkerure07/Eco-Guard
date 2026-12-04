import { useEffect, useMemo, useState } from 'react';
import { Mail, Search, Users } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type { ContactMessage, Profile, UserRole } from '@/types';
import { formatDate } from '@/utils/formatters';

export function AdminUsersPage() {
  const { showToast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      dataService.listVolunteersAndProfiles(),
      dataService.listContactMessages(),
    ])
      .then(([prof, msgs]) => {
        setProfiles(prof);
        setMessages(msgs);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (roleFilter !== 'all' && p.role !== roleFilter) return false;
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.nss_unit ?? '').toLowerCase().includes(q) ||
        (p.ward_or_area ?? '').toLowerCase().includes(q)
      );
    });
  }, [profiles, search, roleFilter]);

  const handleRoleChange = async (profileId: string, nextRole: UserRole) => {
    try {
      await dataService.updateUserRole(profileId, nextRole);
      showToast(`User role updated to ${nextRole}.`, 'success');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update role.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
          Users, Volunteers &amp; Contact Inbox
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
          Manage registered citizens, NSS volunteers, and coordinators, and review Contact Desk messages.
        </p>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full flex items-center">
          <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, NSS unit, or ward..."
            className="w-full h-10 pl-9 pr-3 text-sm border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
          className="w-full sm:w-48 h-10 px-3 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:border-[var(--brand-green)]"
        >
          <option value="all">All Roles</option>
          <option value="volunteer">Volunteers</option>
          <option value="citizen">Citizens</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border)] bg-[var(--background)]/60 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          <Users className="w-4 h-4 text-[var(--brand-green)]" />
          Registered Accounts ({filteredProfiles.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase bg-[var(--background)]/40">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">NSS Unit / Ward</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[var(--muted-foreground)]">
                    Loading accounts...
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--muted)]/40">
                    <td className="px-4 py-3 font-semibold text-[var(--foreground)]">{p.full_name}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{p.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={p.role}
                        onChange={(e) => handleRoleChange(p.id, e.target.value as UserRole)}
                        aria-label={`Change role for ${p.full_name}`}
                        className="px-2 py-1 text-[11px] font-semibold uppercase border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] rounded-md"
                      >
                        <option value="citizen">citizen</option>
                        <option value="volunteer">volunteer</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">
                      {p.nss_unit || p.ward_or_area || '—'}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--muted-foreground)]">
                      {formatDate(p.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border)] bg-[var(--background)]/60 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          <Mail className="w-4 h-4 text-[var(--hero-primary)]" />
          Contact Desk Messages ({messages.length})
        </div>
        {messages.length === 0 ? (
          <div className="p-6 text-xs text-[var(--muted-foreground)]">
            No contact inquiries submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {messages.map((m) => (
              <div key={m.id} className="p-5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-sm text-[var(--foreground)]">{m.subject}</strong>
                  <span className="tabular-nums text-[var(--muted-foreground)]">{formatDate(m.created_at)}</span>
                </div>
                <div className="text-[var(--muted-foreground)]">
                  From: <strong className="text-[var(--foreground)]">{m.name}</strong> ({m.email})
                </div>
                <p className="text-[var(--muted-foreground)] leading-relaxed pt-1">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
