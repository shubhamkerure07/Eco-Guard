import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Calendar, Newspaper, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CardSkeletonGrid } from '@/components/common/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { NewsArticle, NewsCategory } from '@/types';
import { formatDate, NEWS_CATEGORY_LABELS } from '@/utils/formatters';

export function NewsPage() {
  const { isDemoMode } = useAuth();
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
    <div className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <Breadcrumbs items={[{ label: 'News & Stories' }]} />
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
            <Newspaper className="w-4 h-4" />
            Civic Journal &amp; Field Dispatches
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            Environmental News &amp; Community Stories
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A554E] max-w-3xl leading-relaxed">
            Cleanup summaries, project updates, water protection tips, and practical waste guides authored by the ECOGUARD coordinator and literacy teams.
          </p>
        </div>

        {isDemoMode && (
          <div className="p-3.5 bg-[#D49A42]/12 border border-[#D49A42]/40 rounded-sm flex items-start gap-2.5 text-xs text-[#6B4A14]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Demonstration Editorial Feed:</strong> Stories marked <em>(Demo)</em> demonstrate the news &amp; project-dispatch CMS workflow and are authored solely by the ECOGUARD demo desk—never attributed to external publishers.
            </span>
          </div>
        )}

        {/* Featured Story */}
        {!loading && featured && (
          <section className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 h-64 lg:h-auto bg-[#ECEFE8]">
              <img
                src={featured.image_url}
                alt={featured.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 bg-[#173D32] text-white font-semibold rounded-sm">
                    Featured Story
                  </span>
                  <span className="font-semibold uppercase tracking-wider text-[#32745A]">
                    {NEWS_CATEGORY_LABELS[featured.category]}
                  </span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32] leading-tight">
                  <Link to={`/news/${featured.slug}`} className="hover:text-[#32745A]">
                    {featured.title}
                  </Link>
                </h2>
                <p className="text-sm sm:text-base text-[#4A554E] leading-relaxed">
                  {featured.summary}
                </p>
              </div>
              <div className="pt-4 border-t border-[#ECEFE9] flex flex-wrap items-center justify-between gap-4 text-xs text-[#526057]">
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
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#32745A]"
                >
                  Read Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-white border border-[#D5DCD2] rounded-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
              All Stories
            </button>
            {Object.entries(NEWS_CATEGORY_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCategory(k as NewsCategory)}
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

          <div className="relative w-full lg:w-64 flex items-center shrink-0">
            <Search className="w-4 h-4 text-[#526057] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search news and stories"
              className="w-full h-9 pl-9 pr-3 text-xs border border-[#C6D0C3] rounded-sm"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#D5DCD2] rounded-sm p-8 text-sm text-[#526057]">
            No articles match your filter or search query.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden flex flex-col"
              >
                <div className="h-44 overflow-hidden bg-[#ECEFE8]">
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
                      <span className="font-semibold uppercase tracking-wider text-[#32745A]">
                        {NEWS_CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="text-[#526057] tabular-nums">
                        {formatDate(item.published_at)}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#173D32] leading-snug">
                      <Link to={`/news/${item.slug}`} className="hover:text-[#32745A]">
                        {item.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#4A554E] leading-relaxed line-clamp-3">
                      {item.summary}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#ECEFE9] flex items-center justify-between text-xs">
                    <span className="text-[#526057] truncate max-w-[170px]">{item.author}</span>
                    <Link
                      to={`/news/${item.slug}`}
                      className="font-semibold text-[#173D32] hover:text-[#32745A] shrink-0"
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
