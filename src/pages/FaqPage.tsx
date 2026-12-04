import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, HelpCircle, MessageSquare, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { dataService } from '@/services/dataService';
import type { FaqCategory, FaqItem } from '@/types';
import { FAQ_CATEGORY_LABELS } from '@/utils/formatters';

export function FaqPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<FaqCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    dataService
      .listFaqs(false)
      .then((list) => {
        setFaqs(list);
        if (list.length > 0) setOpenId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [faqs, category, search]);

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'FAQ Centre' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-2">
            <HelpCircle className="w-4 h-4" />
            Help &amp; Guidance
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
            Answers on reporting water and waste issues, source segregation, user privacy, verification workflows, and volunteer participation.
          </p>
        </div>

        {/* Search & Category Tabs */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 space-y-4">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g., privacy, lab test, track, volunteer)..."
              aria-label="Search FAQs"
              className="w-full h-10 pl-9 pr-3 text-sm border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold border rounded-[10px] transition-colors ${
                category === 'all'
                  ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                  : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]'
              }`}
            >
              All Topics
            </button>
            {Object.entries(FAQ_CATEGORY_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCategory(k as FaqCategory)}
                className={`px-3 py-1.5 text-xs font-semibold border rounded-[10px] transition-colors ${
                  category === k
                    ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                    : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        {loading ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-sm text-[var(--muted-foreground)]">
            Loading questions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 text-sm text-[var(--muted-foreground)]">
            No matching questions found. Try clearing your search filter or send us an inquiry directly.
          </div>
        ) : (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl divide-y divide-[var(--border)] overflow-hidden">
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[var(--background)]/60 transition-colors"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-green)] block mb-0.5">
                        {FAQ_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="font-serif text-base font-bold text-[var(--foreground)]">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--muted-foreground)] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 pt-2 text-sm text-[var(--muted-foreground)] leading-relaxed space-y-3 bg-[var(--background)]/50">
                      <p>{item.answer}</p>
                      {item.related_path && (
                        <Link
                          to={item.related_path}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-green)] hover:underline"
                        >
                          {item.related_label || 'Open Related Resource'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Contact Support Band */}
        <div className="bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-bold text-[var(--foreground)] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[var(--brand-green)]" />
              Still need clarification?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
              Contact the project coordination desk or review our citizen reporting guidelines.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/reporting-guidelines"
              className="px-4 py-2 text-xs font-semibold border border-[var(--border)] text-[var(--foreground)] bg-[var(--card)] rounded-[10px] hover:border-[var(--brand-green)]"
            >
              Reporting Guidelines
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
