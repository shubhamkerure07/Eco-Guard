import { LegalPageShell } from '@/components/common/LegalPageShell';

export function DataPolicyPage() {
  return (
    <LegalPageShell
      title="Data & Verification Transparency Policy"
      subtitle="How ECOGUARD distinguishes demonstration records, citizen observations, and verified outcomes."
      lastUpdated="December 2026"
      activePath="/data-policy"
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#173D32]">1. Demonstration Mode vs. Live Database Mode</h2>
        <p>
          When deployed without live Supabase credentials, ECOGUARD runs in an explicitly labeled <strong>Demonstration Mode</strong>. Sample reports, demonstration activities, sample projects, prospective partners, and sample waste weights are tagged so users never mistake demonstration workflows for official municipal datasets.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#173D32]">2. Verification Lifecycle &amp; Audit Trails</h2>
        <p>
          Every report enters as <code className="font-mono text-xs">pending</code>. Authorized coordinators review location, description, and photographs before marking a submission as <code className="font-mono text-xs">verified</code>, <code className="font-mono text-xs">in_progress</code>, <code className="font-mono text-xs">resolved</code>, or <code className="font-mono text-xs">rejected</code> (which requires a documented reason). Every transition is recorded in <code className="font-mono text-xs">report_status_history</code>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#173D32]">3. Public Impact Calculations</h2>
        <p>
          Dashboard metrics on the homepage and analytics console—including report totals, resolution counts, volunteer numbers, and waste weights—are computed dynamically from database or session records rather than hardcoded claims.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#173D32]">4. Prospective Partners &amp; External Attribution</h2>
        <p>
          Organizations listed under the Partner Directory remain marked as prospective/sample entries until an authorized coordinator approves a verified partnership record. ECOGUARD does not attribute news or research reports to external institutions without explicit confirmation.
        </p>
      </section>
    </LegalPageShell>
  );
}
