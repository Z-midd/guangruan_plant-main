import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { plantApi } from '../../api/plants';
import type { Plant } from '../../types';
import { Button, Modal, ImageUpload } from '../../components/ui';
import { PLANT_CATEGORIES, CATEGORY_LABEL_MAP } from '../../config/constants';

interface PlantFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  plant: Plant | null;
}

const DEFAULT_FORM: Plant = {
  name: '',
  scientificName: '',
  category: '',
  stock: 0,
  status: 1,
  adoptionCondition: '',
  adoptionCount: 0,
  description: '',
};

export default function PlantFormModal({
  open,
  onClose,
  onSuccess,
  plant,
}: PlantFormModalProps) {
  const { t } = useTranslation();
  const [form, setForm] = useState<Plant>({ ...DEFAULT_FORM });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (plant) {
        setForm({ ...plant });
      } else {
        setForm({ ...DEFAULT_FORM });
      }
    }
  }, [open, plant]);

  const setField = useCallback(
    <K extends keyof Plant>(key: K, value: Plant[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!form.name.trim()) return;

      setSaving(true);
      try {
        if (form.id) {
          await plantApi.update(form.id, form);
        } else {
          await plantApi.create(form);
        }
        onSuccess();
        onClose();
      } catch (err) {
        console.error('Failed to save plant:', err);
      } finally {
        setSaving(false);
      }
    },
    [form, onSuccess, onClose],
  );

  return (
    <Modal
      title={plant ? t('plants.editPlant') : t('plants.addPlant')}
      open={open}
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            {t('plants.fieldName')} <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder={t('plants.placeholderName')}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* Scientific Name */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            {t('plants.fieldScientificName')}
          </label>
          <input
            type="text"
            value={form.scientificName || ''}
            onChange={(e) => setField('scientificName', e.target.value)}
            placeholder={t('plants.placeholderScientific')}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* Category & Stock */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              {t('plants.fieldCategory')}
            </label>
            <select
              value={form.category}
              onChange={(e) => setField('category', e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm"
            >
              <option value="">{t('plants.placeholderCategory')}</option>
              {PLANT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(CATEGORY_LABEL_MAP[c] || c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              {t('plants.fieldStock')}
            </label>
            <input
              type="number"
              value={form.stock}
              onChange={(e) =>
                setField('stock', Math.max(0, parseInt(e.target.value) || 0))
              }
              min={0}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            {t('common.status')}
          </label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={form.status === 1}
                onChange={() => setField('status', 1)}
                className="accent-emerald-500"
              />
              <span className="text-sm text-slate-600">{t('status.onShelf')}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={form.status === 0}
                onChange={() => setField('status', 0)}
                className="accent-emerald-500"
              />
              <span className="text-sm text-slate-600">{t('status.offShelf')}</span>
            </label>
          </div>
        </div>

        {/* Adoption Condition */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            {t('plants.fieldCondition')}
          </label>
          <input
            type="text"
            value={form.adoptionCondition || ''}
            onChange={(e) => setField('adoptionCondition', e.target.value)}
            placeholder={t('plants.placeholderCondition')}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* Cover Image */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            封面图片
          </label>
          <ImageUpload
            value={form.coverImage || ''}
            onChange={(url) => setField('coverImage', url || undefined)}
            dir="plants"
            placeholder="点击上传绿植封面图"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            {t('plants.fieldDescription')}
          </label>
          <textarea
            value={form.description || ''}
            onChange={(e) => setField('description', e.target.value)}
            placeholder={t('plants.placeholderDescription')}
            rows={4}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSubmit as () => void} disabled={saving}>
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? t('common.saving') : t('common.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
