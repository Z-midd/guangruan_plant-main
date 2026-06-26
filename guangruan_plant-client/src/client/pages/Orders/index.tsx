import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Package, Clock, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { orderApi } from '../../../api';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTranslation } from 'react-i18next';

export default function OrdersPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<number | null>(null);

  const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
    '待处理': { label: t('orders.status.pending'), color: 'bg-amber-50 text-amber-600 border-amber-100', icon: Clock },
    '已完成': { label: t('orders.status.completed'), color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: CheckCircle },
    '已取消': { label: t('orders.status.cancelled'), color: 'bg-slate-50 text-slate-500 border-slate-100', icon: XCircle },
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await orderApi.myList({ pageSize: 50 });
      const records = res.data.data?.records || res.data.data || [];
      setOrders(records);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId: number) => {
    if (cancelling) return;
    if (!confirm(t('orders.cancelConfirm'))) return;
    try {
      setCancelling(orderId);
      await orderApi.cancel(orderId);
      await fetchOrders();
      await refreshProfile();
    } catch (err: any) {
      alert(err?.response?.data?.message || t('orders.cancelFailed'));
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <div className="px-6 pt-12 pb-6 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white shadow-sm border border-slate-100 rounded-full text-slate-400 hover:text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('orders.title')}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{t('orders.subtitle')}</p>
        </div>
      </div>

      {/* Points Info */}
      <div className="px-6 mb-6">
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-[24px] p-6 text-white">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">{t('orders.currentPoints')}</p>
          <p className="text-3xl font-bold mt-1">{user?.points || 0}</p>
        </div>
      </div>

      {/* Order List */}
      <div className="px-6 space-y-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Package size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">{t('orders.emptyTitle')}</p>
          </div>
        ) : (
          orders.map((order: any) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG['待处理'];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-emerald-500">
                      <Package size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{order.productName}</h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {order.exchangeTime ? new Date(order.exchangeTime).toLocaleString('zh-CN') : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 ${cfg.color}`}>
                    <Icon size={10} />
                    {cfg.label}
                  </span>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-xs text-slate-400">{t('orders.costPoints')}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-emerald-600">{order.points}</span>
                    {order.status === '待处理' && (
                      <button
                        onClick={() => handleCancel(order.id)}
                        disabled={cancelling === order.id}
                        className="px-3 py-1.5 bg-rose-50 text-rose-500 text-[10px] font-bold rounded-xl border border-rose-100 hover:bg-rose-100 transition-colors disabled:opacity-50"
                      >
                        {cancelling === order.id ? t('orders.cancelling') : t('orders.cancelOrder')}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
