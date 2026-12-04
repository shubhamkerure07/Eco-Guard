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
    <div className="py-10 lg:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Transparency & Policies' }, { label: title }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 bg-white border border-[#D5DCD2] rounded-sm p-4 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#526057] px-2 pb-1">
              Transparency Policies
            </div>
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-3 py-2 text-xs font-medium rounded-sm transition-colors ${
                  activePath === item.to
                    ? 'bg-[#173D32] text-white'
                    : 'text-[#3D4A42] hover:bg-[#F6F5EF]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </aside>

          <article className="lg:col-span-9 bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-10 space-y-6">
            <header className="pb-5 border-b border-[#ECEFE9]">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#32745A] mb-1">
                ECOGUARD Civic Governance
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
                {title}
              </h1>
              <p className="text-sm text-[#4A554E] mt-2">{subtitle}</p>
              <div className="text-xs text-[#526057] mt-3 tabular-nums">
                Effective Revision: {lastUpdated}
              </div>
            </header>

            <div className="space-y-6 text-sm sm:text-base text-[#3D4A42] leading-relaxed">
              {children}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
