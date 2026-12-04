import { Link } from 'react-router-dom';
import { LegalPageShell } from '@/components/common/LegalPageShell';

export function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      subtitle="How ECOGUARD collects, restricts, and safeguards citizen and volunteer information."
      lastUpdated="December 2026"
      activePath="/privacy"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">1. Information We Collect</h2>
        <p>
          Depending on how you interact with ECOGUARD, we collect: (a) account profile fields you provide upon registration (full name, email address, optional NSS unit, ward/area, and phone number); (b) environmental observation entries (location names, coordinates, category, description, observed date, and uploaded images); (c) event registration and contact inquiry details.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">2. Why Photographs Are Collected</h2>
        <p>
          Uploaded photographs help student coordinators and volunteer teams verify whether a reported water or waste issue is accurate, locate exact landmarks, and prevent duplicate or false entries. Reporters must avoid capturing identifiable faces, license plates, or private residential interiors.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">3. How Location Data Is Used</h2>
        <p>
          Area descriptions and optional latitude/longitude coordinates are used solely to plot verified environmental observations on the Community Map and coordinate volunteer cleanups. Browser geolocation is requested only when you explicitly click the location-detection button and is never tracked in the background.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">4. Who Can Access Submitted Reports</h2>
        <p>
          Public views and the Community Map read from a sanitized <code className="font-mono text-xs text-[var(--brand-green)]">public_reports</code> interface that excludes reporter names, emails, and phone numbers. Full report metadata and contact details are accessible only to authorized administrators under Supabase Row Level Security (RLS) policies and to the authenticated user who submitted the report.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">5. Data Retention &amp; Storage</h2>
        <p>
          Report records and status audit timelines are retained for environmental tracking and NSS unit reporting. Uploaded images in connected Supabase mode are stored in a private bucket (<code className="font-mono text-xs text-[var(--brand-green)]">report-evidence</code>) limited to JPEG, PNG, and WebP files under 5 MB. When configured for browser-local persistence, entries remain stored inside your browser until cleared.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">6. User Choices &amp; Data Requests</h2>
        <p>
          You may submit observations anonymously without entering optional contact details, update your profile on <Link to="/profile" className="underline font-medium text-[var(--brand-green)]">My Profile</Link>, or cancel upcoming volunteer event registrations under <Link to="/my-activities" className="underline font-medium text-[var(--brand-green)]">My Activities</Link>. To request deletion or correction of stored records, submit an inquiry through the <Link to="/contact" className="underline font-medium text-[var(--brand-green)]">Contact Desk</Link>.
        </p>
      </section>
    </LegalPageShell>
  );
}
