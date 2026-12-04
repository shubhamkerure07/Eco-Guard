import { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Handshake, MapPin } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type { PartnerCategory, PartnerEntry } from '@/types';
import { PARTNER_CATEGORY_LABELS } from '@/utils/formatters';

const inquirySchema = z.object({
  organization_name: z.string().min(2, 'Enter organization or group name'),
  contact_person: z.string().min(2, 'Enter primary contact name'),
  email: z.string().email('Enter a valid email address'),
  organization_type: z.enum([
    'educational_institution',
    'nss_unit',
    'environmental_ngo',
    'recycling_organization',
    'community_group',
    'government_municipal',
  ]),
  proposed_collaboration: z.string().min(5, 'Describe proposed collaboration focus'),
  message: z.string().min(10, 'Please share at least 10 characters in your message'),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

export function PartnersPage() {
  const { showToast } = useToast();
  const [partners, setPartners] = useState<PartnerEntry[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<PartnerCategory | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      organization_type: 'educational_institution',
    },
  });

  useEffect(() => {
    dataService
      .listPartners(false)
      .then(setPartners)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return partners;
    return partners.filter((p) => p.category === categoryFilter);
  }, [partners, categoryFilter]);

  const onSubmit = async (values: InquiryFormValues) => {
    try {
      await dataService.submitPartnershipInquiry(values);
      setSubmitted(true);
      reset();
      showToast('Partnership inquiry submitted for administrator review.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit inquiry.', 'error');
    }
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Breadcrumbs items={[{ label: 'Partners & Collaboration' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
            <Handshake className="w-4 h-4" />
            Collaborative Network
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            Partners &amp; Collaboration Directory
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A554E] max-w-3xl leading-relaxed">
            ECOGUARD connects colleges, NSS units, environmental groups, authorized dry-waste recyclers, and civic teams. Organizations are listed as official partners only after explicit administrator approval.
          </p>
        </div>

        {/* Prospective Notice */}
        <div className="p-4 bg-[#D49A42]/12 border border-[#D49A42]/40 rounded-sm flex items-start gap-2.5 text-xs sm:text-sm text-[#6B4A14]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Partnership Verification Policy:</strong> Entries marked <em>Prospective / Sample</em> illustrate partner categories for NSS demonstration and do not claim confirmed institutional affiliation until approved in the Admin Partners console.
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold border rounded-sm ${
                categoryFilter === 'all'
                  ? 'bg-[#173D32] text-white border-[#173D32]'
                  : 'bg-white text-[#3D4A42] border-[#D5DCD2]'
              }`}
            >
              All Categories
            </button>
            {Object.entries(PARTNER_CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key as PartnerCategory)}
                className={`px-3 py-1.5 text-xs font-semibold border rounded-sm ${
                  categoryFilter === key
                    ? 'bg-[#173D32] text-white border-[#173D32]'
                    : 'bg-white text-[#3D4A42] border-[#D5DCD2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-sm text-[#526057]">Loading partner directory...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((partner) => (
                <article
                  key={partner.id}
                  className="bg-white border border-[#D5DCD2] rounded-sm p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#32745A]">
                        {PARTNER_CATEGORY_LABELS[partner.category]}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold border rounded-sm ${
                          partner.status === 'approved'
                            ? 'bg-[#32745A]/15 text-[#173D32] border-[#32745A]/30'
                            : 'bg-[#D49A42]/12 text-[#845714] border-[#D49A42]/35'
                        }`}
                      >
                        {partner.status === 'approved'
                          ? 'Official Partner'
                          : 'Prospective / Sample'}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#173D32]">
                      {partner.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4A554E] leading-relaxed">
                      {partner.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#ECEFE9] text-xs text-[#526057] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#32745A]" />
                      <span>{partner.location}</span>
                    </div>
                    {partner.contact_reference && (
                      <div className="text-[11px]">Status: {partner.contact_reference}</div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Partnership Inquiry Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-6 border-t border-[#D5DCD2]">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A]">
              Collaborate With ECOGUARD
            </p>
            <h2 className="font-display text-2xl font-bold text-[#173D32]">
              Submit a Partnership Inquiry
            </h2>
            <p className="text-sm text-[#4A554E] leading-relaxed">
              Academic NSS cells, community groups, recycling collectors, and civic bodies can propose joint cleanup drives, e-waste collection days, or water literacy sessions. Every submission undergoes coordinator review prior to public listing.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="bg-white border border-[#32745A] rounded-sm p-8 space-y-3">
                <div className="flex items-center gap-2 text-[#173D32] font-display text-xl font-bold">
                  <CheckCircle2 className="w-6 h-6 text-[#32745A]" />
                  Partnership Inquiry Logged
                </div>
                <p className="text-sm text-[#4A554E]">
                  Your inquiry has been queued for administrator verification. Once approved, your organization will appear as an Official Partner in the directory.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202923] mb-1">
                      Organization Name *
                    </label>
                    <input
                      type="text"
                      {...register('organization_name')}
                      className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                    />
                    {errors.organization_name && (
                      <p className="text-xs text-[#8C3325] mt-1">
                        {errors.organization_name.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202923] mb-1">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      {...register('contact_person')}
                      className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                    />
                    {errors.contact_person && (
                      <p className="text-xs text-[#8C3325] mt-1">
                        {errors.contact_person.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202923] mb-1">
                      Official Email *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                    />
                    {errors.email && (
                      <p className="text-xs text-[#8C3325] mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#202923] mb-1">
                      Organization Type *
                    </label>
                    <select
                      {...register('organization_type')}
                      className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                    >
                      {Object.entries(PARTNER_CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1">
                    Proposed Collaboration *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Campus dry-waste & e-waste collection drive"
                    {...register('proposed_collaboration')}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                  {errors.proposed_collaboration && (
                    <p className="text-xs text-[#8C3325] mt-1">
                      {errors.proposed_collaboration.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1">
                    Message &amp; Scope Details *
                  </label>
                  <textarea
                    rows={4}
                    {...register('message')}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                  {errors.message && (
                    <p className="text-xs text-[#8C3325] mt-1">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Partnership Inquiry'}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
