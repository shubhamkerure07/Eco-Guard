import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({
  items,
  inverted = false,
}: {
  items: BreadcrumbItem[];
  inverted?: boolean;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-xs mb-4 ${inverted ? 'text-[#aebcae]' : 'text-[var(--muted-foreground)]'}`}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link
            to="/"
            className={
              inverted
                ? 'hover:text-white hover:underline'
                : 'hover:text-[var(--foreground)] hover:underline'
            }
          >
            Home
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={
                    inverted
                      ? 'hover:text-white hover:underline'
                      : 'hover:text-[var(--foreground)] hover:underline'
                  }
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={`font-medium ${
                    inverted ? 'text-white' : 'text-[var(--foreground)]'
                  }`}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
