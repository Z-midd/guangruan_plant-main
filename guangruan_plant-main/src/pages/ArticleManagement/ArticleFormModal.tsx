import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { articleApi } from '../../api/articles';
import type { Article } from '../../types';
import { Button, Modal } from '../../components/ui';
import { ARTICLE_CATEGORIES } from '../../config/constants';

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

export default function ArticleFormModal({
  open,
  onClose,
  onSuccess,
  article,
}: ArticleFormModalProps) {
  const [form, setForm] = useState<Article>({ ...DEFAULT_FORM });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (article) {
        setForm({ ...article });
      } else {
        setForm({ ...DEFAULT_FORM });
      }
    }
  }, [open, article]);

  const setField = useCallback(
    <K extends keyof Article>(key: K, value: Article[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleSubmit = useCallback(
    async (submitStatus: number) => {
      if (!form.title.trim()) return;

      setSaving(true);
      const payload: Article = { ...form, status: submitStatus };
      try {
        if (payload.id) {
          await articleApi.update(payload.id, payload);
        } else {
          await articleApi.create(payload);
        }
        onSuccess();
        onClose();
      } catch (err) {
        console.error('Failed to save article:', err);
      } finally {
        setSaving(false);
      }
    },
    [form, onSuccess, onClose],
  );

  return (
    <Modal
      title={article ? '编辑文章' : '新增文章'}
      open={open}
      onClose={onClose}
      wide
    >
      <div className="space-y-5">
        {/* 文章标题 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            文章标题 <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="请输入文章标题"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* 所属分类 & 作者 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              所属分类
            </label>
            <select
              value={form.category}
              onChange={(e) => setField('category', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm"
            >
              <option value="">请选择分类</option>
              {ARTICLE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              作者
            </label>
            <input
              type="text"
              value={form.author || ''}
              onChange={(e) => setField('author', e.target.value)}
              placeholder="请输入作者（选填）"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* 文章正文 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            文章正文
          </label>
          <textarea
            value={form.content || ''}
            onChange={(e) => setField('content', e.target.value)}
            placeholder="请输入文章正文内容"
            rows={10}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            取消
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleSubmit(0)}
            disabled={saving}
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : null}
            保存草稿
          </Button>
          <Button onClick={() => handleSubmit(1)} disabled={saving}>
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : null}
            立即发布
          </Button>
        </div>
      </div>
    </Modal>
  );
}
