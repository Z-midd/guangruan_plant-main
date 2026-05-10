import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { plantApi } from '../../api/plants';
import type { Plant } from '../../types';
import { Button, Modal } from '../../components/ui';
import { PLANT_CATEGORIES } from '../../config/constants';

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
      title={plant ? '编辑绿植' : '新增绿植'}
      open={open}
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 绿植名称 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            绿植名称 <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="请输入绿植名称"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* 学名 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            学名
          </label>
          <input
            type="text"
            value={form.scientificName || ''}
            onChange={(e) => setField('scientificName', e.target.value)}
            placeholder="请输入学名（选填）"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* 所属分类 & 库存数量 */}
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
              {PLANT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              库存数量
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

        {/* 状态 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            状态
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
              <span className="text-sm text-slate-600">上架</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={form.status === 0}
                onChange={() => setField('status', 0)}
                className="accent-emerald-500"
              />
              <span className="text-sm text-slate-600">下架</span>
            </label>
          </div>
        </div>

        {/* 领养条件 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            领养条件
          </label>
          <input
            type="text"
            value={form.adoptionCondition || ''}
            onChange={(e) => setField('adoptionCondition', e.target.value)}
            placeholder="请输入领养条件（选填）"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        {/* 详细介绍 */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            详细介绍
          </label>
          <textarea
            value={form.description || ''}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="请输入详细介绍（选填）"
            rows={4}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            取消
          </Button>
          <Button onClick={handleSubmit as () => void} disabled={saving}>
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? '保存中...' : '保存'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
