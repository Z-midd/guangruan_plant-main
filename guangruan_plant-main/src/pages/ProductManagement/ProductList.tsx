import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, ShoppingBag } from 'lucide-react';
import { productApi } from '../../api/products';
import { orderApi } from '../../api/orders';
import {
  Button,
  Card,
  StatusBadge,
  Spinner,
  ConfirmDialog,
} from '../../components/ui';
import { ORDER_BADGE_COLOR, PRODUCT_STATUS_MAP } from '../../config/constants';
import type { Product, Order } from '../../types';
import ProductFormModal from './ProductFormModal';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Product | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, orderRes] = await Promise.all([
        productApi.list({ page: 1, pageSize: 100 }),
        orderApi.list({ page: 1, pageSize: 50 }),
      ]);
      setProducts(prodRes.data.data.records);
      setOrders(orderRes.data.data.records);
    } catch {
      setProducts([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (p: Product) => {
    setEditing(p);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleFormSuccess = () => {
    fetchData();
  };

  const handleToggleStatus = async (p: Product) => {
    try {
      await productApi.toggleStatus(p.id!);
      fetchData();
    } catch {
      // ignore
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteId == null) return;
    setActionLoading(true);
    try {
      await productApi.delete(deleteId);
      setDeleteId(null);
      fetchData();
    } catch {
      // ignore
    } finally {
      setActionLoading(false);
    }
  };

  const handleProcessOrder = async (o: Order) => {
    try {
      await orderApi.process(o.id!);
      fetchData();
    } catch {
      // ignore
    }
  };

  const handleCancelOrder = async (o: Order) => {
    try {
      await orderApi.cancel(o.id!);
      fetchData();
    } catch {
      // ignore
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">商品与订单管理</h2>
          <p className="text-sm text-slate-400 mt-0.5">管理积分商城商品与兑换订单</p>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Products */}
          <Card title="商品库管理">
            <div className="mb-4">
              <Button variant="secondary" onClick={handleAdd} icon={Plus} className="w-full justify-center">
                添加商品
              </Button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">暂无商品</div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 border border-slate-50 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-300 flex-shrink-0">
                        <ShoppingBag size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-medium text-emerald-600">{p.points}积分</span>
                          <span className="text-xs text-slate-400">库存 {p.stock}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <StatusBadge type={p.status === 1 ? 'success' : 'default'}>
                        {PRODUCT_STATUS_MAP[p.status] || '未知'}
                      </StatusBadge>
                      <button
                        onClick={() => handleEdit(p)}
                        className="p-1 text-slate-400 hover:text-emerald-600 rounded transition-colors"
                        title="编辑"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(p)}
                        className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors text-xs font-bold"
                        title={p.status === 1 ? '下架' : '上架'}
                      >
                        {p.status === 1 ? '下架' : '上架'}
                      </button>
                      <button
                        onClick={() => setDeleteId(p.id!)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                        title="删除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Right: Orders */}
          <Card title="最新兑换订单">
            {orders.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">暂无兑换订单</div>
            ) : (
              <div className="max-h-[600px] overflow-y-auto">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-none"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-800 truncate">{o.userName || '用户'}</p>
                      <p className="text-xs text-slate-400">
                        兑换 {o.productName || '商品'} · {o.points}积分
                      </p>
                      {o.exchangeTime && (
                        <p className="text-[10px] text-slate-300 mt-0.5">{o.exchangeTime.slice(0, 10)}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      <StatusBadge type={ORDER_BADGE_COLOR[o.status] || 'default'}>
                        {o.status}
                      </StatusBadge>
                      {o.status === '待处理' && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleProcessOrder(o)}
                            className="px-2 py-0.5 text-[10px] font-medium bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 transition-colors"
                          >
                            完成
                          </button>
                          <button
                            onClick={() => handleCancelOrder(o)}
                            className="px-2 py-0.5 text-[10px] font-medium bg-rose-50 text-rose-500 rounded hover:bg-rose-100 transition-colors"
                          >
                            取消
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Product Form Modal */}
      <ProductFormModal
        open={formOpen}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        product={editing}
      />

      {/* Delete ConfirmDialog */}
      <ConfirmDialog
        open={deleteId != null}
        title="删除商品"
        message="确定要删除该商品吗？此操作不可撤销。"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
        confirmText={actionLoading ? '删除中...' : '确认删除'}
      />
    </div>
  );
}
