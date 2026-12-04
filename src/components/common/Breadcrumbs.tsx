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
      className={`text-xs mb-4 ${inverted ? 'text-[#C9D6CA]' : 'text-[#526057]'}`}
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link
            to="/"
            className={
              inverted ? 'hover:text-white hover:underline' : 'hover:text-[#173D32] hover:underline'
            }
          >
            Home
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              <ChevronRight
                className={`w-3.5 h-3.5 ${inverted ? 'text-[#A9BFA7]' : 'text-[#A9BFA7]'}`}
              />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={
                    inverted
                      ? 'hover:text-white hover:underline'
                      : 'hover:text-[#173D32] hover:underline'
                  }
                >
                  {item.label}
                </Link>
              ) : (
                <span className={`font-medium ${inverted ? 'text-white' : 'text-[#173D32]'}`}>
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
