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
    return <div className="max-w-4xl mx-auto px-4 py-14 text-sm text-[#526057]">Loading article...</div>;
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#173D32]">Article Not Found</h1>
        <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-semibold underline">
          <ArrowLeft className="w-4 h-4" />
          Return to News &amp; Stories
        </Link>
      </div>
    );
  }

  return (
    <div className="py-10 lg:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <article className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
          <div className="p-6 sm:p-10 space-y-5">
            <Breadcrumbs items={[{ label: 'News', to: '/news' }, { label: article.title }]} />

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#32745A]">
                {NEWS_CATEGORY_LABELS[article.category]}
              </span>
              {article.is_demo && (
                <span className="px-2 py-0.5 bg-[#D49A42]/12 border border-[#D49A42]/35 text-[#845714] rounded-sm">
                  Demo Story
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#173D32] leading-tight">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#526057] pb-4 border-b border-[#ECEFE9]">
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
              className="w-full h-64 sm:h-80 object-cover rounded-sm border border-[#D5DCD2]"
            />

            <p className="text-base sm:text-lg font-medium text-[#173D32] leading-relaxed">
              {article.summary}
            </p>

            <div className="space-y-4 text-sm sm:text-base text-[#3D4A42] leading-relaxed">
              {article.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </article>

        {/* Related Stories */}
        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#173D32]">Related Content</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/news/${rel.slug}`}
                  className="bg-white border border-[#D5DCD2] rounded-sm p-4 hover:border-[#173D32] transition-colors space-y-2"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#32745A]">
                    {NEWS_CATEGORY_LABELS[rel.category]}
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#173D32] leading-snug">
                    {rel.title}
                  </h3>
                  <div className="text-xs text-[#526057] tabular-nums">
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
