import { useState, useEffect, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '../../components/ui';
import { Button } from '../../components/ui';
import { productApi } from '../../api/products';
import type { Product } from '../../types';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product: Product | null;
}

export default function ProductFormModal({ open, onClose, onSuccess, product }: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [points, setPoints] = useState<number | ''>('');
  const [stock, setStock] = useState<number | ''>('');
  const [status, setStatus] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!product;

  useEffect(() => {
    if (open) {
      if (product) {
        setName(product.name || '');
        setDescription(product.description || '');
        setPoints(product.points ?? '');
        setStock(product.stock ?? '');
        setStatus(product.status ?? 1);
      } else {
        setName('');
        setDescription('');
        setPoints('');
        setStock('');
        setStatus(1);
      }
      setError('');
    }
  }, [open, product]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('请输入商品名称');
      return;
    }

    setError('');
    setLoading(true);

    const data: Product = {
      name: name.trim(),
      description: description.trim(),
      points: points === '' ? 0 : Number(points),
      stock: stock === '' ? 0 : Number(stock),
      status,
    };

    try {
      if (isEdit && product.id) {
        await productApi.update(product.id, data);
      } else {
        await productApi.create(data);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || '操作失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={isEdit ? '编辑商品' : '添加商品'} open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            商品名称 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="请输入商品名称"
            className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">商品描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="请输入商品描述"
            rows={3}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">所需积分</label>
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="0"
              min={0}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">库存数量</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="0"
              min={0}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">状态</label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={status === 1}
                onChange={() => setStatus(1)}
                className="accent-emerald-500"
              />
              <span className="text-sm text-slate-600">上架</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                checked={status === 0}
                onChange={() => setStatus(0)}
                className="accent-emerald-500"
              />
              <span className="text-sm text-slate-600">下架</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="secondary" onClick={onClose} type="button">取消</Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 size={14} className="animate-spin" />}
            {loading ? '保存中...' : '保存'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
