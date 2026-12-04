import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, Newspaper, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CardSkeletonGrid } from '@/components/common/Skeleton';
import { dataService } from '@/services/dataService';
import type { NewsArticle, NewsCategory } from '@/types';
import { formatDate, NEWS_CATEGORY_LABELS } from '@/utils/formatters';

export function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<NewsCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dataService
      .listNewsArticles(false)
      .then(setArticles)
      .finally(() => setLoading(false));
  }, []);

  const featured = useMemo(
    () => articles.find((a) => a.is_featured) ?? articles[0] ?? null,
    [articles],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
      );
    });
  }, [articles, category, search]);

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <Breadcrumbs items={[{ label: 'News & Stories' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-2">
            <Newspaper className="w-4 h-4" />
            Civic Journal &amp; Field Dispatches
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
            Environmental News &amp; Community Stories
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--muted-foreground)] max-w-3xl leading-relaxed">
            Cleanup summaries, project updates, water protection tips, and practical waste guides authored by ECOGUARD coordinators and field volunteers.
          </p>
        </div>

        {/* Featured Story */}
        {!loading && featured && (
          <section className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 h-64 lg:h-auto bg-[var(--muted)]">
              <img
                src={featured.image_url}
                alt={featured.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 bg-[var(--brand-green-soft)] text-[var(--brand-green)] font-semibold rounded-md">
                    Featured Story
                  </span>
                  <span className="font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    {NEWS_CATEGORY_LABELS[featured.category]}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)] leading-tight">
                  <Link to={`/news/${featured.slug}`} className="hover:text-[var(--brand-green)]">
                    {featured.title}
                  </Link>
                </h2>
                <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
                  {featured.summary}
                </p>
              </div>
              <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--muted-foreground)]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {featured.author}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(featured.published_at)}
                  </span>
                </div>
                <Link
                  to={`/news/${featured.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-green)] hover:underline"
                >
                  Read Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
              All Stories
            </button>
            {Object.entries(NEWS_CATEGORY_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCategory(k as NewsCategory)}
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

          <div className="relative w-full lg:w-64 flex items-center shrink-0">
            <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search news and stories"
              className="w-full h-9 pl-9 pr-3 text-xs border border-[var(--input)] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : filtered.length === 0 ? (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-sm text-[var(--muted-foreground)]">
            No articles match your filter or search query.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="h-44 overflow-hidden bg-[var(--muted)]">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="text-[var(--muted-foreground)] tabular-nums">
                        {formatDate(item.published_at)}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[var(--foreground)] leading-snug">
                      <Link to={`/news/${item.slug}`} className="hover:text-[var(--brand-green)]">
                        {item.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[var(--muted-foreground)] leading-relaxed line-clamp-3">
                      {item.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                    <span className="text-[var(--muted-foreground)] truncate max-w-[170px]">{item.author}</span>
                    <Link
                      to={`/news/${item.slug}`}
                      className="font-semibold text-[var(--brand-green)] hover:underline shrink-0"
                    >
                      Read &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
