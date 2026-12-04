import { Link } from 'react-router-dom';
import { LegalPageShell } from '@/components/common/LegalPageShell';

export function TermsPage() {
  return (
    <LegalPageShell
      title="Terms of Use"
      subtitle="Community participation rules, acceptable usage, and platform scope for ECOGUARD."
      lastUpdated="December 2026"
      activePath="/terms"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">1. Civic Platform Scope</h2>
        <p>
          ECOGUARD is an open community environmental management software platform developed as an NSS student social-impact initiative. It provides tools for logging local environmental observations, learning waste segregation, calculating household estimates, and organizing volunteer events.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">2. Acceptable Submissions</h2>
        <p>
          Users agree to submit truthful environmental observations aligned with the <Link to="/reporting-guidelines" className="underline font-medium text-[var(--brand-green)]">Reporting Guidelines</Link>. Submitting fabricated incidents, defamatory claims against individuals, spam, or non-environmental files may result in report rejection and account suspension.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">3. Volunteer Participation</h2>
        <p>
          Participation in cleanup drives, workshops, and awareness walks is voluntary. Volunteers must follow safety briefings provided by event organizers, wear protective gloves where handling dry litter, and avoid hazardous waste or deep water.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">4. No Official Legal or Laboratory Certification</h2>
        <p>
          Information displayed on ECOGUARD—including citizen reports, waste impact calculators, and household water estimators—does not constitute legal proof, municipal enforcement orders, or accredited laboratory water testing results.
        </p>
      </section>
    </LegalPageShell>
  );
}
