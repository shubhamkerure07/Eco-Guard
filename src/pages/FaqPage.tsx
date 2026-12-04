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
    <div className="py-10 lg:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Breadcrumbs items={[{ label: 'FAQ Centre' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
            <HelpCircle className="w-4 h-4" />
            Help &amp; Guidance
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A554E] max-w-2xl leading-relaxed">
            Answers on reporting water and waste issues, source segregation, user privacy, demonstration data, and volunteer participation.
          </p>
        </div>

        {/* Search & Category Tabs */}
        <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 space-y-4">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#526057] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g., privacy, lab test, track, volunteer)..."
              aria-label="Search FAQs"
              className="w-full h-10 pl-9 pr-3 text-sm border border-[#C6D0C3] rounded-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold border rounded-sm ${
                category === 'all'
                  ? 'bg-[#173D32] text-white border-[#173D32]'
                  : 'bg-white text-[#3D4A42] border-[#D5DCD2]'
              }`}
            >
              All Topics
            </button>
            {Object.entries(FAQ_CATEGORY_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCategory(k as FaqCategory)}
                className={`px-3 py-1.5 text-xs font-semibold border rounded-sm ${
                  category === k
                    ? 'bg-[#173D32] text-white border-[#173D32]'
                    : 'bg-white text-[#3D4A42] border-[#D5DCD2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        {loading ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 text-sm text-[#526057]">
            Loading questions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 text-sm text-[#526057]">
            No matching questions found. Try clearing your search filter or send us an inquiry directly.
          </div>
        ) : (
          <div className="bg-white border border-[#D5DCD2] rounded-sm divide-y divide-[#ECEFE9]">
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FBFBF8]"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#32745A] block mb-0.5">
                        {FAQ_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="font-display text-base font-bold text-[#173D32]">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#526057] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-[#4A554E] leading-relaxed space-y-3 bg-[#FBFBF8]">
                      <p>{item.answer}</p>
                      {item.related_path && (
                        <Link
                          to={item.related_path}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173D32] hover:text-[#32745A]"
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
        <div className="bg-[#ECEFE8] border border-[#D5DCD2] rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#173D32] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#32745A]" />
              Still need clarification?
            </h2>
            <p className="text-xs sm:text-sm text-[#4A554E]">
              Contact the project coordination desk or review our citizen reporting guidelines.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/reporting-guidelines"
              className="px-4 py-2 text-xs font-semibold border border-[#173D32] text-[#173D32] bg-white rounded-sm"
            >
              Reporting Guidelines
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
