import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Edit, Trash2, ArrowUpRight, BookOpen, Eye } from 'lucide-react';
import { articleApi } from '../../api/articles';
import type { Article } from '../../types';
import { Button, Card, StatusBadge, SearchBar, Pagination, Spinner, Empty, ConfirmDialog } from '../../components/ui';
import { useModal } from '../../hooks/useModal';
import { usePagination } from '../../hooks/usePagination';
import { ARTICLE_CATEGORIES, ARTICLE_STATUS_MAP, CATEGORY_LABEL_MAP } from '../../config/constants';
import ArticleFormModal from './ArticleFormModal';

export default function ArticleList() {
  const { t } = useTranslation();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [editing, setEditing] = useState<Article | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { page, pageSize, total, setPage, setTotal, resetPage } = usePagination(9);
  const modal = useModal();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, pageSize };
      if (keyword) params.keyword = keyword;
      if (category) params.category = category;
      if (status !== undefined) params.status = status;
      const res = await articleApi.list(params as Parameters<typeof articleApi.list>[0]);
      setArticles(res.data.data.records);
      setTotal(res.data.data.total);
    } catch (err) {
      console.error('Failed to fetch articles:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, keyword, category, status, setTotal]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSearch = useCallback((v: string) => { setKeyword(v); resetPage(); }, [resetPage]);
  const handleCategoryChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => { setCategory(e.target.value); resetPage(); }, [resetPage]);
  const handleStatusChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setStatus(val === '' ? undefined : Number(val));
    resetPage();
  }, [resetPage]);

  const handleDelete = useCallback(async () => {
    if (deleteId == null) return;
    try { await articleApi.delete(deleteId); setDeleteId(null); fetchData(); } catch (err) { console.error('Failed to delete article:', err); }
  }, [deleteId, fetchData]);

  const handleToggle = useCallback(async (id: number) => {
    try { await articleApi.toggleStatus(id); fetchData(); } catch (err) { console.error('Failed to toggle article status:', err); }
  }, [fetchData]);

  const handleEdit = useCallback((article: Article) => { setEditing(article); modal.show(); }, [modal]);
  const handleNew = useCallback(() => { setEditing(null); modal.show(); }, [modal]);
  const handleModalClose = useCallback(() => { modal.hide(); setEditing(null); }, [modal]);

  const cardVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.3 } }),
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">{t('articles.title')}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{t('articles.subtitle')}</p>
        </div>
        <Button icon={Plus} onClick={handleNew}>{t('articles.addArticle')}</Button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <SearchBar placeholder={t('articles.searchPlaceholder')} value={keyword} onChange={handleSearch} />
        <select value={category} onChange={handleCategoryChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm">
          <option value="">{t('common.allCategories')}</option>
          {ARTICLE_CATEGORIES.map((c) => (<option key={c} value={c}>{t(CATEGORY_LABEL_MAP[c] || c)}</option>))}
        </select>
        <select value={status === undefined ? '' : String(status)} onChange={handleStatusChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm">
          <option value="">{t('common.allStatuses')}</option>
          <option value="1">{t('status.published')}</option>
          <option value="0">{t('status.draft')}</option>
        </select>
      </div>

      {loading ? <Spinner /> : articles.length === 0 ? <Empty text={t('articles.noData')} /> : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((article, i) => (
              <motion.div key={article.id} custom={i} initial="hidden" animate="visible" variants={cardVariants}>
                <Card className="p-5 !pb-4 h-full flex flex-col">
                  <div className="w-full h-32 rounded-xl overflow-hidden mb-4 bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
                    {article.coverImage ? (
                      <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <BookOpen size={36} className="text-emerald-300" />
                    )}
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <StatusBadge type={article.status === 1 ? 'success' : 'default'}>
                      {t(ARTICLE_STATUS_MAP[article.status] || 'common.unknown')}
                    </StatusBadge>
                    {article.createTime && <span className="text-[10px] text-slate-400">{article.createTime}</span>}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-700 line-clamp-2 mb-3 leading-snug flex-1">{article.title}</h3>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
                    <span>{article.category ? t(CATEGORY_LABEL_MAP[article.category] || article.category) : t('articles.uncategorized')}</span>
                    <span className="flex items-center gap-1"><Eye size={13} />{article.views}</span>
                  </div>
                  <div className="flex items-center gap-1 pt-3 border-t border-slate-100">
                    <button onClick={() => handleEdit(article)} className="flex-1 py-1.5 flex items-center justify-center gap-1 text-[11px] text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-md transition-colors">
                      <Edit size={13} />{t('common.edit')}
                    </button>
                    <button onClick={() => article.id != null && setDeleteId(article.id)} className="flex-1 py-1.5 flex items-center justify-center gap-1 text-[11px] text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-colors">
                      <Trash2 size={13} />{t('common.delete')}
                    </button>
                    <button onClick={() => article.id != null && handleToggle(article.id)} className="flex-1 py-1.5 flex items-center justify-center gap-1 text-[11px] text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-md transition-colors">
                      <ArrowUpRight size={13} />{article.status === 1 ? t('common.unpublish') : t('common.publish')}
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} />
        </>
      )}

      <ArticleFormModal open={modal.open} onClose={handleModalClose} onSuccess={fetchData} article={editing} />

      <ConfirmDialog open={deleteId != null} title={t('articles.deleteTitle')} message={t('articles.deleteMessage')} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmText={t('common.delete')} variant="danger" />
    </motion.div>
  );
}
