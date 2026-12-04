import { useEffect, useState, type FormEvent } from 'react';
import { Archive, Edit3, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useToast } from '@/contexts/ToastContext';
import { dataService } from '@/services/dataService';
import type { FaqCategory, FaqItem, NewsArticle, NewsCategory, NewsStatus } from '@/types';
import { FAQ_CATEGORY_LABELS, formatDate, NEWS_CATEGORY_LABELS } from '@/utils/formatters';

export function AdminContentPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'news' | 'faqs'>('news');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);

  // News Modal
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('environmental_news');
  const [newsAuthor, setNewsAuthor] = useState('ECOGUARD Editorial Desk');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsStatus, setNewsStatus] = useState<NewsStatus>('published');
  const [newsFeatured, setNewsFeatured] = useState(false);

  // FAQ Modal
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('general');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqRelatedPath, setFaqRelatedPath] = useState('');
  const [faqRelatedLabel, setFaqRelatedLabel] = useState('');

  const [deleteFaqTarget, setDeleteFaqTarget] = useState<FaqItem | null>(null);

  const loadContent = () => {
    setLoading(true);
    Promise.all([dataService.listNewsArticles(true), dataService.listFaqs(true)])
      .then(([n, f]) => {
        setArticles(n);
        setFaqs(f);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadContent();
  }, []);

  const openNewsCreate = () => {
    setEditingNewsId(null);
    setNewsTitle('');
    setNewsCategory('environmental_news');
    setNewsAuthor('ECOGUARD Editorial Desk');
    setNewsSummary('');
    setNewsBody('');
    setNewsStatus('published');
    setNewsFeatured(false);
    setNewsModalOpen(true);
  };

  const openNewsEdit = (item: NewsArticle) => {
    setEditingNewsId(item.id);
    setNewsTitle(item.title);
    setNewsCategory(item.category);
    setNewsAuthor(item.author);
    setNewsSummary(item.summary);
    setNewsBody(item.content.join('\n\n'));
    setNewsStatus(item.status);
    setNewsFeatured(item.is_featured);
    setNewsModalOpen(true);
  };

  const handleSaveNews = async (e: FormEvent) => {
    e.preventDefault();
    const paragraphs = newsBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    await dataService.saveNewsArticle(
      {
        title: newsTitle.trim(),
        category: newsCategory,
        author: newsAuthor.trim(),
        summary: newsSummary.trim(),
        content: paragraphs.length > 0 ? paragraphs : [newsSummary.trim()],
        status: newsStatus,
        is_featured: newsFeatured,
      },
      editingNewsId ?? undefined,
    );
    showToast(editingNewsId ? 'Article updated.' : 'Article saved.', 'success');
    setNewsModalOpen(false);
    loadContent();
  };

  const handleArchiveNews = async (id: string, status: NewsStatus) => {
    await dataService.setNewsStatus(id, status);
    showToast(`Article marked ${status}.`, 'info');
    loadContent();
  };

  const openFaqCreate = () => {
    setEditingFaqId(null);
    setFaqCategory('general');
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqRelatedPath('');
    setFaqRelatedLabel('');
    setFaqModalOpen(true);
  };

  const openFaqEdit = (item: FaqItem) => {
    setEditingFaqId(item.id);
    setFaqCategory(item.category);
    setFaqQuestion(item.question);
    setFaqAnswer(item.answer);
    setFaqRelatedPath(item.related_path ?? '');
    setFaqRelatedLabel(item.related_label ?? '');
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: FormEvent) => {
    e.preventDefault();
    await dataService.saveFaq(
      {
        category: faqCategory,
        question: faqQuestion.trim(),
        answer: faqAnswer.trim(),
        related_path: faqRelatedPath.trim() || undefined,
        related_label: faqRelatedLabel.trim() || undefined,
      },
      editingFaqId ?? undefined,
    );
    showToast(editingFaqId ? 'FAQ updated.' : 'FAQ created.', 'success');
    setFaqModalOpen(false);
    loadContent();
  };

  const confirmDeleteFaq = async () => {
    if (!deleteFaqTarget) return;
    await dataService.deleteFaq(deleteFaqTarget.id);
    showToast('FAQ deleted.', 'info');
    setDeleteFaqTarget(null);
    loadContent();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
            Content Management (News &amp; FAQs)
          </h1>
          <p className="text-xs sm:text-sm text-[#526057] mt-1">
            Publish, edit, and archive News/Educational articles and manage public FAQ entries.
          </p>
        </div>

        <button
          type="button"
          onClick={tab === 'news' ? openNewsCreate : openFaqCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] self-start"
        >
          <Plus className="w-4 h-4" />
          {tab === 'news' ? 'New Article' : 'New FAQ'}
        </button>
      </div>

      <div className="inline-flex border border-[#D5DCD2] rounded-sm overflow-hidden bg-white">
        <button
          type="button"
          onClick={() => setTab('news')}
          className={`px-4 py-2 text-xs font-semibold ${
            tab === 'news' ? 'bg-[#173D32] text-white' : 'text-[#3D4A42]'
          }`}
        >
          News &amp; Articles ({articles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('faqs')}
          className={`px-4 py-2 text-xs font-semibold ${
            tab === 'faqs' ? 'bg-[#173D32] text-white' : 'text-[#3D4A42]'
          }`}
        >
          FAQs ({faqs.length})
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-[#526057]">Loading content...</div>
      ) : tab === 'news' ? (
        <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FBFBF8] border-b border-[#D5DCD2] text-[#526057] uppercase">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9]">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-[#F6F5EF]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#173D32]">{art.title}</div>
                      <div className="text-[11px] text-[#526057]">{art.author}</div>
                    </td>
                    <td className="px-4 py-3">{NEWS_CATEGORY_LABELS[art.category]}</td>
                    <td className="px-4 py-3 tabular-nums text-[#526057]">
                      {formatDate(art.published_at)}
                    </td>
                    <td className="px-4 py-3 uppercase font-semibold text-[11px]">{art.status}</td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openNewsEdit(art)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5DCD2] rounded-sm"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      {art.status !== 'archived' ? (
                        <button
                          type="button"
                          onClick={() => handleArchiveNews(art.id, 'archived')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5DCD2] text-[#8C3325] rounded-sm"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          Archive
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleArchiveNews(art.id, 'published')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#32745A] text-[#173D32] rounded-sm"
                        >
                          Publish
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#D5DCD2] rounded-sm divide-y divide-[#ECEFE9]">
          {faqs.map((faq) => (
            <div key={faq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase text-[#32745A]">
                  {FAQ_CATEGORY_LABELS[faq.category]}
                </span>
                <div className="font-semibold text-sm text-[#173D32]">{faq.question}</div>
                <p className="text-[#4A554E] line-clamp-2">{faq.answer}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openFaqEdit(faq)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#D5DCD2] rounded-sm"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteFaqTarget(faq)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#A64B3C]/40 text-[#8C3325] rounded-sm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* News Editor Modal */}
      {newsModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-2xl w-full overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingNewsId ? 'Edit Article' : 'Publish New Article'}
              </h2>
              <button type="button" onClick={() => setNewsModalOpen(false)} className="text-[#A9BFA7] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveNews} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value as NewsCategory)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                  >
                    {Object.entries(NEWS_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={newsStatus}
                    onChange={(e) => setNewsStatus(e.target.value as NewsStatus)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Author Attribution *</label>
                  <input
                    type="text"
                    required
                    value={newsAuthor}
                    onChange={(e) => setNewsAuthor(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Summary *</label>
                <textarea
                  rows={2}
                  required
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Full Content (separate paragraphs with blank line)</label>
                <textarea
                  rows={5}
                  required
                  value={newsBody}
                  onChange={(e) => setNewsBody(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={newsFeatured}
                  onChange={(e) => setNewsFeatured(e.target.checked)}
                />
                Feature this story on /news
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setNewsModalOpen(false)} className="px-4 py-2 text-sm border border-[#D5DCD2] rounded-sm">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm">
                  Save Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FAQ Editor Modal */}
      {faqModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#173D32] text-white flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingFaqId ? 'Edit FAQ' : 'Add FAQ Entry'}
              </h2>
              <button type="button" onClick={() => setFaqModalOpen(false)} className="text-[#A9BFA7] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFaq} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={faqCategory}
                  onChange={(e) => setFaqCategory(e.target.value as FaqCategory)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white"
                >
                  {Object.entries(FAQ_CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Question *</label>
                <input
                  type="text"
                  required
                  value={faqQuestion}
                  onChange={(e) => setFaqQuestion(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Answer *</label>
                <textarea
                  rows={4}
                  required
                  value={faqAnswer}
                  onChange={(e) => setFaqAnswer(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Related Route (Optional)</label>
                  <input
                    type="text"
                    placeholder="/water"
                    value={faqRelatedPath}
                    onChange={(e) => setFaqRelatedPath(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#C6D0C3] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Link Label (Optional)</label>
                  <input
                    type="text"
                    placeholder="Explore Water Hub"
                    value={faqRelatedLabel}
                    onChange={(e) => setFaqRelatedLabel(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFaqModalOpen(false)} className="px-4 py-2 text-sm border border-[#D5DCD2] rounded-sm">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm">
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteFaqTarget)}
        title="Delete FAQ Entry"
        message={`Delete "${deleteFaqTarget?.question ?? ''}"? This removes it from the public FAQ Centre.`}
        confirmLabel="Delete FAQ"
        danger
        onConfirm={confirmDeleteFaq}
        onCancel={() => setDeleteFaqTarget(null)}
      />
    </div>
  );
}
