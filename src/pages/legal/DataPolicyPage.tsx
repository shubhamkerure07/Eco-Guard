import { LegalPageShell } from '@/components/common/LegalPageShell';

export function DataPolicyPage() {
  return (
    <LegalPageShell
      title="Data & Verification Transparency Policy"
      subtitle="How ECOGUARD separates unverified citizen observations, official laboratory testing, and verified outcomes."
      lastUpdated="December 2026"
      activePath="/data-policy"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">1. Storage &amp; Database Synchronization</h2>
        <p>
          ECOGUARD supports live Supabase PostgreSQL storage with Row Level Security alongside resilient browser-local persistence when remote environment credentials are not provisioned. All environmental observations and community records follow the same validation and verification rules.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">2. Verification Lifecycle &amp; Audit Trails</h2>
        <p>
          Every report enters as <code className="font-mono text-xs text-[var(--brand-green)]">pending</code>. Authorized coordinators review location, description, and photographs before marking a submission as <code className="font-mono text-xs text-[var(--brand-green)]">verified</code>, <code className="font-mono text-xs text-[var(--brand-green)]">in_progress</code>, <code className="font-mono text-xs text-[var(--brand-green)]">resolved</code>, or <code className="font-mono text-xs text-[var(--brand-green)]">rejected</code> (which requires a documented reason). Every transition is recorded in <code className="font-mono text-xs text-[var(--brand-green)]">report_status_history</code>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">3. Public Impact Calculations</h2>
        <p>
          Dashboard metrics on the homepage and analytics console—including report totals, resolution counts, volunteer numbers, and waste weights—are computed dynamically from recorded entries rather than static claims.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">4. Partner Verification &amp; External Attribution</h2>
        <p>
          Organizations listed under the Partner Directory remain marked as Prospective Partner entries until an authorized coordinator approves a verified partnership record. ECOGUARD does not attribute news or research dispatches to external institutions without explicit confirmation.
        </p>
      </section>
    </LegalPageShell>
  );
}
