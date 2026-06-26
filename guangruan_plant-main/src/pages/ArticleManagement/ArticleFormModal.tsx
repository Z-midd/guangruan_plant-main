import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { articleApi } from '../../api/articles';
import type { Article } from '../../types';
import { Button, Modal, ImageUpload } from '../../components/ui';
import { ARTICLE_CATEGORIES, CATEGORY_LABEL_MAP } from '../../config/constants';

interface ArticleFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  article: Article | null;
}

const DEFAULT_FORM: Article = {
  title: '',
  content: '',
  category: '',
  author: '',
  views: 0,
  status: 0,
};

export default function ArticleFormModal({ open, onClose, onSuccess, article }: ArticleFormModalProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState<Article>({ ...DEFAULT_FORM });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (article) { setForm({ ...article }); } else { setForm({ ...DEFAULT_FORM }); }
    }
  }, [open, article]);

  const setField = useCallback(<K extends keyof Article>(key: K, value: Article[K]) => {
    setForm((prev: Article) => ({ ...prev, [key]: value }));
  }, []);

  const handleSubmit = useCallback(async (submitStatus: number) => {
    if (!form.title.trim()) return;
    setSaving(true);
    const payload: Article = { ...form, status: submitStatus };
    try {
      if (payload.id) { await articleApi.update(payload.id, payload); } else { await articleApi.create(payload); }
      onSuccess();
      onClose();
    } catch (err) { console.error('Failed to save article:', err); } finally { setSaving(false); }
  }, [form, onSuccess, onClose]);

  return (
    <Modal title={article ? t('articles.editArticle') : t('articles.addArticle')} open={open} onClose={onClose} wide>
      <div className="space-y-5">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{t('articles.fieldTitle')} <span className="text-rose-400">*</span></label>
          <input type="text" value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder={t('articles.placeholderTitle')} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{t('articles.fieldCategory')}</label>
            <select value={form.category} onChange={(e) => setField('category', e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm">
              <option value="">{t('plants.placeholderCategory')}</option>
              {ARTICLE_CATEGORIES.map((c) => (<option key={c} value={c}>{t(CATEGORY_LABEL_MAP[c] || c)}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{t('articles.fieldAuthor')}</label>
            <input type="text" value={form.author || ''} onChange={(e) => setField('author', e.target.value)} placeholder={t('articles.placeholderAuthor')} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all" />
          </div>
        </div>

        {/* Cover Image */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">封面图片</label>
          <ImageUpload value={form.coverImage || ''} onChange={(url) => setField('coverImage', url || undefined)} dir="articles" placeholder="点击上传文章封面图" />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{t('articles.fieldContent')}</label>
          <textarea value={form.content || ''} onChange={(e) => setField('content', e.target.value)} placeholder={t('articles.placeholderContent')} rows={10} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none" />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="secondary" onClick={onClose} disabled={saving}>{t('common.cancel')}</Button>
          <Button variant="secondary" onClick={() => handleSubmit(0)} disabled={saving}>
            {saving ? <Loader2 size={14} className="animate-spin" /> : null}{t('articles.saveDraft')}
          </Button>
          <Button onClick={() => handleSubmit(1)} disabled={saving}>
            {saving ? <Loader2 size={14} className="animate-spin" /> : null}{t('articles.publishNow')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
