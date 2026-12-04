import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type { PartnerEntry, PartnershipInquiry } from '@/types';
import { formatDate, PARTNER_CATEGORY_LABELS } from '@/utils/formatters';

export function AdminPartnersPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [partners, setPartners] = useState<PartnerEntry[]>([]);
  const [inquiries, setInquiries] = useState<PartnershipInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      dataService.listPartners(true),
      dataService.listPartnershipInquiries(),
    ])
      .then(([part, inq]) => {
        setPartners(part);
        setInquiries(inq);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleInquiryDecision = async (id: string, decision: 'approved' | 'declined') => {
    await dataService.reviewPartnershipInquiry(id, decision, user?.id);
    showToast(
      decision === 'approved'
        ? 'Organization approved and added to official Partner Directory.'
        : 'Partnership inquiry declined.',
      decision === 'approved' ? 'success' : 'info',
    );
    loadAll();
  };

  const handlePartnerStatus = async (
    id: string,
    status: 'prospective' | 'approved' | 'declined',
  ) => {
    await dataService.setPartnerStatus(id, status);
    showToast(`Partner status updated to ${status}.`, 'info');
    loadAll();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
          Partners &amp; Collaboration Approvals
        </h1>
        <p className="text-xs sm:text-sm text-[#526057] mt-1">
          Approve incoming partnership inquiries before listing organizations as Official Partners on /partners.
        </p>
      </div>

      {/* Pending Inquiries */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#D5DCD2] bg-[#FBFBF8] text-xs font-semibold uppercase tracking-wider text-[#526057]">
          Incoming Partnership Inquiries ({inquiries.length})
        </div>
        {loading ? (
          <div className="p-6 text-xs text-[#526057]">Loading inquiries...</div>
        ) : inquiries.length === 0 ? (
          <div className="p-6 text-xs text-[#526057]">
            No partnership inquiries submitted yet. Inquiries from /partners appear here for approval.
          </div>
        ) : (
          <div className="divide-y divide-[#ECEFE9]">
            {inquiries.map((inq) => (
              <div key={inq.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm text-[#173D32]">{inq.organization_name}</strong>
                    <span className="px-2 py-0.5 bg-[#EEF2EC] text-[#173D32] rounded-sm font-medium">
                      {PARTNER_CATEGORY_LABELS[inq.organization_type]}
                    </span>
                    <span className="uppercase font-semibold text-[#526057]">
                      [{inq.status}]
                    </span>
                  </div>
                  <div className="text-[#526057]">
                    Contact: {inq.contact_person} ({inq.email}) &middot; {formatDate(inq.created_at)}
                  </div>
                  <div className="text-[#202923]">
                    <strong>Collaboration:</strong> {inq.proposed_collaboration}
                  </div>
                  <p className="text-[#4A554E]">{inq.message}</p>
                </div>

                {inq.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleInquiryDecision(inq.id, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold bg-[#32745A] text-white rounded-sm hover:bg-[#173D32]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve Official Partner
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInquiryDecision(inq.id, 'declined')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold border border-[#A64B3C] text-[#8C3325] rounded-sm hover:bg-[#A64B3C]/10"
                    >
                      <X className="w-3.5 h-3.5" />
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Directory Entries */}
      <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#D5DCD2] bg-[#FBFBF8] text-xs font-semibold uppercase tracking-wider text-[#526057]">
          Partner Directory Entries ({partners.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D5DCD2] text-[#526057] uppercase bg-white">
              <tr>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {partners.map((p) => (
                <tr key={p.id} className="hover:bg-[#F6F5EF]">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#173D32]">{p.name}</div>
                    <div className="text-[11px] text-[#526057]">{p.location}</div>
                  </td>
                  <td className="px-4 py-3 text-[#3D4A42]">
                    {PARTNER_CATEGORY_LABELS[p.category]}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 text-[11px] font-semibold uppercase border border-[#D5DCD2] rounded-sm">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    {p.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handlePartnerStatus(p.id, 'approved')}
                        className="px-2.5 py-1 border border-[#32745A] text-[#173D32] rounded-sm"
                      >
                        Approve
                      </button>
                    )}
                    {p.status !== 'prospective' && (
                      <button
                        type="button"
                        onClick={() => handlePartnerStatus(p.id, 'prospective')}
                        className="px-2.5 py-1 border border-[#D5DCD2] rounded-sm"
                      >
                        Mark Prospective
                      </button>
                    )}
                    {p.status !== 'declined' && (
                      <button
                        type="button"
                        onClick={() => handlePartnerStatus(p.id, 'declined')}
                        className="px-2.5 py-1 border border-[#A64B3C]/40 text-[#8C3325] rounded-sm"
                      >
                        Hide
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
