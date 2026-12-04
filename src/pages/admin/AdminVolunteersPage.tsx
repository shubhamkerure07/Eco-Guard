import { useEffect, useMemo, useState } from 'react';
import { Mail, Search, Users } from 'lucide-react';
import { dataService } from '@/services/dataService';
import type { ContactMessage, Profile, UserRole } from '@/types';
import { formatDate } from '@/utils/formatters';

export function AdminVolunteersPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dataService.listVolunteersAndProfiles(),
      dataService.listContactMessages(),
    ])
      .then(([prof, msgs]) => {
        setProfiles(prof);
        setMessages(msgs);
      })
      .finally(() => setLoading(false));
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
          Volunteers &amp; Community Roster
        </h1>
        <p className="text-xs sm:text-sm text-[#526057] mt-1">
          View registered NSS volunteers, citizens, coordinators, and incoming contact inquiries.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#526057] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, NSS unit, or ward..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
          className="w-full sm:w-48 px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
        >
          <option value="all">All Roles</option>
          <option value="volunteer">Volunteers</option>
          <option value="citizen">Citizens</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      {/* Profiles Table */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#D5DCD2] bg-[#FBFBF8] flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526057]">
          <Users className="w-4 h-4 text-[#32745A]" />
          Registered Accounts ({filteredProfiles.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D5DCD2] text-[#526057] uppercase bg-white">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">NSS Unit / Ward</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[#526057]">
                    Loading profiles...
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F6F5EF]">
                    <td className="px-4 py-3 font-semibold text-[#173D32]">{p.full_name}</td>
                    <td className="px-4 py-3 text-[#4A554E]">{p.email}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 text-[11px] font-semibold uppercase bg-[#EEF2EC] text-[#173D32] rounded-sm">
                        {p.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#4A554E]">
                      {p.nss_unit || p.ward_or_area || '—'}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#526057]">
                      {formatDate(p.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact Messages Desk */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#D5DCD2] bg-[#FBFBF8] flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526057]">
          <Mail className="w-4 h-4 text-[#4B9EB4]" />
          Contact Desk Messages ({messages.length})
        </div>
        {messages.length === 0 ? (
          <div className="p-6 text-xs text-[#526057]">
            No contact inquiries submitted yet. Messages sent via the Contact page appear here.
          </div>
        ) : (
          <div className="divide-y divide-[#ECEFE9]">
            {messages.map((m) => (
              <div key={m.id} className="p-5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-sm text-[#173D32]">{m.subject}</strong>
                  <span className="tabular-nums text-[#526057]">{formatDate(m.created_at)}</span>
                </div>
                <div className="text-[#526057]">
                  From: <strong>{m.name}</strong> ({m.email})
                </div>
                <p className="text-[#3D4A42] leading-relaxed pt-1">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
