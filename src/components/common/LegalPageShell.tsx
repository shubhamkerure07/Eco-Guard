import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/reporting-guidelines', label: 'Reporting Guidelines' },
  { to: '/data-policy', label: 'Data & Transparency Policy' },
];

export function LegalPageShell({
  title,
  subtitle,
  lastUpdated,
  activePath,
  children,
}: {
  title: string;
  subtitle: string;
  lastUpdated: string;
  activePath: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Transparency & Policies' }, { label: title }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] px-2 pb-1">
              Transparency Policies
            </div>
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  activePath === item.to
                    ? 'bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] font-semibold'
                    : 'text-[var(--foreground)]/80 hover:bg-[var(--muted)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </aside>

          <article className="lg:col-span-9 bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-10 space-y-6">
            <header className="pb-5 border-b border-[var(--border)]">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--brand-green)] mb-1">
                ECOGUARD Civic Governance
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
                {title}
              </h1>
              <p className="text-sm text-[var(--muted-foreground)] mt-2">{subtitle}</p>
              <div className="text-xs text-[var(--muted-foreground)] mt-3 tabular-nums">
                Effective Revision: {lastUpdated}
              </div>
            </header>

            <div className="space-y-6 text-sm sm:text-base text-[var(--foreground)]/90 leading-relaxed">
              {children}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
