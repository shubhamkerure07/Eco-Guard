import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Handshake, MapPin, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--brand-green)]';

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
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Breadcrumbs items={[{ label: 'Partners & Collaboration' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-2">
            <Handshake className="w-4 h-4" />
            Collaborative Network
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
            Partners &amp; Collaboration Directory
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted-foreground)] max-w-3xl leading-relaxed">
            ECOGUARD connects colleges, NSS units, environmental groups, authorized dry-waste recyclers, and civic teams. Organizations appear as official partners only after explicit administrator approval.
          </p>
        </div>

        {/* Partnership Verification Note */}
        <div className="p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-[var(--muted-foreground)]">
          <ShieldCheck className="w-4 h-4 text-[var(--brand-green)] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--foreground)]">Verification Standard:</strong> Directory cards distinguish between verified <em>Official Partners</em> and unconfirmed <em>Prospective Partners</em> awaiting formal coordinator approval.
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold border rounded-[10px] transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                  : 'bg-[var(--card)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]'
              }`}
            >
              All Categories
            </button>
            {Object.entries(PARTNER_CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategoryFilter(key as PartnerCategory)}
                className={`px-3.5 py-1.5 text-xs font-semibold border rounded-[10px] transition-colors ${
                  categoryFilter === key
                    ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                    : 'bg-[var(--card)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-sm text-[var(--muted-foreground)]">Loading partner directory...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((partner) => (
                <article
                  key={partner.id}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                        {PARTNER_CATEGORY_LABELS[partner.category]}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold border rounded-md ${
                          partner.status === 'approved'
                            ? 'bg-[var(--brand-green-soft)] text-[var(--brand-green)] border-[var(--brand-green)]/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/35'
                        }`}
                      >
                        {partner.status === 'approved'
                          ? 'Official Partner'
                          : 'Prospective Partner'}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">
                      {partner.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--muted-foreground)] leading-relaxed">
                      {partner.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[var(--brand-green)]" />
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
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-8 border-t border-[var(--border)]">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)]">
              Collaborate With ECOGUARD
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
              Submit a Partnership Inquiry
            </h2>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              Academic NSS cells, community groups, recycling collectors, and civic bodies can propose joint cleanup drives, e-waste collection days, or water literacy sessions. Every submission undergoes coordinator review prior to public listing.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="bg-[var(--card)] border border-[var(--brand-green)] rounded-xl p-8 space-y-3">
                <div className="flex items-center gap-2 text-[var(--foreground)] font-serif text-xl font-bold">
                  <CheckCircle2 className="w-6 h-6 text-[var(--brand-green)]" />
                  Partnership Inquiry Logged
                </div>
                <p className="text-sm text-[var(--muted-foreground)]">
                  Your inquiry has been queued for administrator verification. Once approved, your organization will appear as an Official Partner in the directory.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px]"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      Organization Name *
                    </label>
                    <input type="text" {...register('organization_name')} className={FIELD_CLS} />
                    {errors.organization_name && (
                      <p className="text-xs text-red-400 mt-1">{errors.organization_name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      Contact Person *
                    </label>
                    <input type="text" {...register('contact_person')} className={FIELD_CLS} />
                    {errors.contact_person && (
                      <p className="text-xs text-red-400 mt-1">{errors.contact_person.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      Official Email *
                    </label>
                    <input type="email" {...register('email')} className={FIELD_CLS} />
                    {errors.email && (
                      <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                      Organization Type *
                    </label>
                    <select {...register('organization_type')} className={FIELD_CLS}>
                      {Object.entries(PARTNER_CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Proposed Collaboration *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Campus dry-waste & e-waste collection drive"
                    {...register('proposed_collaboration')}
                    className={FIELD_CLS}
                  />
                  {errors.proposed_collaboration && (
                    <p className="text-xs text-red-400 mt-1">
                      {errors.proposed_collaboration.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Message &amp; Scope Details *
                  </label>
                  <textarea rows={4} {...register('message')} className={FIELD_CLS} />
                  {errors.message && (
                    <p className="text-xs text-red-400 mt-1">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-60"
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
