import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { dataService } from '@/services/dataService';
import type { NewsArticle } from '@/types';
import { formatDate, NEWS_CATEGORY_LABELS } from '@/utils/formatters';

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [related, setRelated] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([dataService.getNewsBySlug(slug), dataService.listNewsArticles(false)])
      .then(([found, all]) => {
        setArticle(found);
        setRelated(all.filter((a) => a.slug !== slug).slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-28 pb-16 text-sm text-[var(--muted-foreground)]">
        Loading article...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 pt-28 pb-16 space-y-4">
        <h1 className="font-serif text-2xl font-bold text-[var(--foreground)]">Article Not Found</h1>
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold underline text-[var(--brand-green)]">
          <ArrowLeft className="w-4 h-4" />
          Return to News &amp; Stories
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[var(--background)] pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <article className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="p-6 sm:p-10 space-y-5">
            <Breadcrumbs items={[{ label: 'News', to: '/news' }, { label: article.title }]} />

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                {NEWS_CATEGORY_LABELS[article.category]}
              </span>
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--foreground)] leading-tight">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)] pb-4 border-b border-[var(--border)]">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                Published {formatDate(article.published_at)}
              </span>
            </div>

            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-64 sm:h-80 object-cover rounded-xl border border-[var(--border)]"
            />

            <p className="text-base sm:text-lg font-medium text-[var(--foreground)] leading-relaxed">
              {article.summary}
            </p>

            <div className="space-y-4 text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              {article.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </article>

        {/* Related Stories */}
        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">Related Content</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/news/${rel.slug}`}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 hover:border-[var(--brand-green)] transition-colors space-y-2"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                    {NEWS_CATEGORY_LABELS[rel.category]}
                  </div>
                  <h3 className="font-serif text-sm font-bold text-[var(--foreground)] leading-snug">
                    {rel.title}
                  </h3>
                  <div className="text-xs text-[var(--muted-foreground)] tabular-nums">
                    {formatDate(rel.published_at)}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
