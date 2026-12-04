import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { MotionReveal } from '@/components/common/MotionPrimitives';
import { AWARENESS_ARTICLES, QUIZ_QUESTIONS } from '@/data/educationalData';
import { dataService } from '@/services/dataService';
import type { ArticleCategory, AwarenessArticle } from '@/types';
import { ARTICLE_CATEGORY_LABELS, formatDate } from '@/utils/formatters';

const ARTICLE_CATEGORIES: Array<{ value: ArticleCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Topics' },
  { value: 'water_conservation', label: 'Water Conservation' },
  { value: 'waste_segregation', label: 'Waste Segregation' },
  { value: 'plastic_reduction', label: 'Plastic Reduction' },
  { value: 'recycling', label: 'Recycling & Composting' },
];

export function AwarenessPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<AwarenessArticle[]>(AWARENESS_ARTICLES);
  const [category, setCategory] = useState<ArticleCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [readingArticle, setReadingArticle] = useState<AwarenessArticle | null>(null);

  // Interactive Quiz State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);

  useEffect(() => {
    dataService.listAwarenessArticles().then((list) => {
      setArticles(list);
      const slugParam = searchParams.get('article');
      if (slugParam) {
        const match = list.find((a) => a.slug === slugParam);
        if (match) setReadingArticle(match);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.content.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [articles, category, search]);

  const activeQuestion = QUIZ_QUESTIONS[currentIdx];
  const chosenOption = selectedAnswers[activeQuestion.id];
  const hasAnsweredCurrent = chosenOption !== undefined;

  const quizScore = useMemo(() => {
    return QUIZ_QUESTIONS.reduce((score, q) => {
      return selectedAnswers[q.id] === q.correctIndex ? score + 1 : score;
    }, 0);
  }, [selectedAnswers]);

  const handleSelectOption = (optIdx: number) => {
    if (hasAnsweredCurrent) return;
    setSelectedAnswers((prev) => ({ ...prev, [activeQuestion.id]: optIdx }));
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const restartQuiz = () => {
    setSelectedAnswers({});
    setCurrentIdx(0);
    setQuizCompleted(false);
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] pt-20">
        <MotionReveal variant="fade-down" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs inverted items={[{ label: 'Awareness Centre' }]} />
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--brand-green)] mb-2">
            Civic Environmental Literacy
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white max-w-2xl">
            Environmental Awareness Centre
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--hero-muted)] max-w-2xl leading-relaxed">
            Evidence-based guides for households and student volunteers on watershed runoff, source segregation, plastic reduction, and responsible recycling—plus an interactive knowledge quiz.
          </p>
        </MotionReveal>
      </section>

      {/* Searchable Educational Library */}
      <section className="py-14 bg-[var(--background)] border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {ARTICLE_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`px-3.5 py-1.5 text-xs font-semibold border rounded-[10px] transition-colors ${
                    category === cat.value
                      ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                      : 'bg-[var(--card)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-[var(--brand-green)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[var(--muted-foreground)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles & guides..."
                aria-label="Search awareness articles"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] rounded-[10px] focus:outline-none focus:border-[var(--brand-green)]"
              />
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-sm text-[var(--muted-foreground)]">
              No articles match your search criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article, idx) => (
                <MotionReveal key={article.id} variant="fade-up" delayMs={idx * 70}>
                  <article className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col h-full">
                    <div className="h-44 overflow-hidden bg-[var(--muted)]">
                      <img
                        src={article.image_url}
                        alt={article.title}
                        width={600}
                        height={400}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                          <span className="font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                            {ARTICLE_CATEGORY_LABELS[article.category]}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)] tabular-nums">
                            <Clock className="w-3 h-3" />
                            {article.reading_time_minutes} min read
                          </span>
                        </div>
                        <h2 className="font-serif text-lg font-bold text-[var(--foreground)] leading-snug mb-2">
                          {article.title}
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                          {article.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReadingArticle(article);
                          setSearchParams({ article: article.slug });
                        }}
                        className="nav-press-feedback inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-green)] hover:underline pt-2 border-t border-[var(--border)]"
                      >
                        <BookOpen className="w-4 h-4" />
                        Read Full Guide
                      </button>
                    </div>
                  </article>
                </MotionReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Environmental Knowledge Quiz */}
      <section className="py-16 bg-[var(--muted)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div className="px-6 py-5 bg-[var(--hero-bg)] text-[var(--hero-fg)] border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                  <HelpCircle className="w-4 h-4" />
                  Interactive Knowledge Check
                </div>
                <h2 className="font-serif text-xl font-bold text-white mt-0.5">
                  Citizen Environmental Literacy Quiz
                </h2>
              </div>
              {!quizCompleted && (
                <div className="text-xs font-mono bg-white/10 text-white px-3 py-1.5 rounded-md tabular-nums">
                  Question {currentIdx + 1} / {QUIZ_QUESTIONS.length}
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8">
              {quizCompleted ? (
                <div className="space-y-6">
                  <div className="p-6 bg-[var(--background)] border border-[var(--border)] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                        Your Final Score
                      </div>
                      <div className="font-serif text-3xl font-bold text-[var(--foreground)] tabular-nums mt-1">
                        {quizScore} / {QUIZ_QUESTIONS.length}{' '}
                        <span className="text-base font-normal text-[var(--muted-foreground)]">
                          ({Math.round((quizScore / QUIZ_QUESTIONS.length) * 100)}%)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={restartQuiz}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Restart Quiz
                    </button>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-serif text-base font-bold text-[var(--foreground)]">
                      Answer Review &amp; Explanations
                    </h3>
                    {QUIZ_QUESTIONS.map((q, idx) => {
                      const picked = selectedAnswers[q.id];
                      const correct = picked === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className="p-4 border border-[var(--border)] rounded-xl space-y-1.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-[var(--foreground)]">
                              {idx + 1}. {q.question}
                            </span>
                            {correct ? (
                              <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                            )}
                          </div>
                          <div className="text-[var(--muted-foreground)]">
                            <strong className="text-[var(--foreground)]">Correct Answer:</strong> {q.options[q.correctIndex]}
                          </div>
                          <p className="text-[var(--muted-foreground)] leading-relaxed">{q.explanation}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                      Topic: {activeQuestion.topic}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[var(--foreground)] mt-1">
                      {activeQuestion.question}
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {activeQuestion.options.map((option, idx) => {
                      const isPicked = chosenOption === idx;
                      const isCorrect = idx === activeQuestion.correctIndex;
                      let optionStyle =
                        'border-[var(--border)] bg-[var(--background)] hover:border-[var(--brand-green)] text-[var(--foreground)]';

                      if (hasAnsweredCurrent) {
                        if (isCorrect) {
                          optionStyle = 'border-[var(--brand-green)] bg-[var(--brand-green-soft)] text-[var(--foreground)] font-medium';
                        } else if (isPicked && !isCorrect) {
                          optionStyle = 'border-red-400 bg-red-500/10 text-red-400';
                        } else {
                          optionStyle = 'border-[var(--border)] bg-[var(--background)]/50 text-[var(--muted-foreground)]';
                        }
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={hasAnsweredCurrent}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left px-4 py-3 text-sm border rounded-[10px] transition-colors flex items-center justify-between gap-3 ${optionStyle}`}
                        >
                          <span>{option}</span>
                          {hasAnsweredCurrent && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
                          )}
                          {hasAnsweredCurrent && isPicked && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {hasAnsweredCurrent && (
                    <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl space-y-3">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                        {chosenOption === activeQuestion.correctIndex ? 'Correct' : 'Explanation'}
                      </div>
                      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                        {activeQuestion.explanation}
                      </p>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="px-5 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
                        >
                          {currentIdx + 1 < QUIZ_QUESTIONS.length
                            ? 'Next Question'
                            : 'View Final Score'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      {readingArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-reader-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <article className="bg-[var(--card)] border border-[var(--border)] rounded-xl max-w-2xl w-full overflow-hidden my-8 shadow-2xl">
            <div className="h-52 relative bg-[var(--hero-bg)]">
              <img
                src={readingArticle.image_url}
                alt={readingArticle.title}
                className="w-full h-full object-cover opacity-85"
              />
              <button
                type="button"
                onClick={() => {
                  setReadingArticle(null);
                  setSearchParams({});
                }}
                aria-label="Close article reader"
                className="absolute top-3 right-3 p-2 bg-[var(--card)] text-[var(--foreground)] rounded-md border border-[var(--border)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-4 max-h-[65vh] overflow-y-auto">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
                <span className="font-semibold uppercase tracking-wider text-[var(--brand-green)]">
                  {ARTICLE_CATEGORY_LABELS[readingArticle.category]}
                </span>
                <span>&middot;</span>
                <span className="tabular-nums">{readingArticle.reading_time_minutes} min read</span>
                <span>&middot;</span>
                <span className="tabular-nums">{formatDate(readingArticle.published_at)}</span>
              </div>
              <h2 id="article-reader-title" className="font-serif text-2xl font-bold text-[var(--foreground)]">
                {readingArticle.title}
              </h2>
              <div className="text-xs text-[var(--muted-foreground)]">By {readingArticle.author}</div>
              <div className="space-y-4 text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed pt-2 border-t border-[var(--border)]">
                {readingArticle.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
