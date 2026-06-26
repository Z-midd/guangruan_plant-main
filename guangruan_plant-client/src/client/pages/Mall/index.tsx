import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Zap, Gift, ChevronRight, Package, Sparkles, X } from 'lucide-react';
import { productApi, orderApi } from '../../../api';
import { useAuthStore } from '../../../store/useAuthStore';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Mall = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exchanging, setExchanging] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const ORDER_STATUS_MAP: Record<string, { label: string; color: string }> = {
    '待处理': { label: t('mall.status.pending'), color: 'bg-amber-100 text-amber-700 border-amber-200' },
    '已完成': { label: t('mall.status.completed'), color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    '已取消': { label: t('mall.status.cancelled'), color: 'bg-slate-100 text-slate-500 border-slate-200' },
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, orderRes] = await Promise.all([
          productApi.list({ pageSize: 50, status: 1 }),
          orderApi.myList({ pageSize: 20 }).catch(() => ({ data: { data: { records: [] } } })),
        ]);
        setProducts(prodRes.data.data?.records || []);
        setOrders(orderRes.data.data?.records || []);
      } catch (err) {
        console.error('Failed to fetch mall data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExchange = async () => {
    if (!selectedProduct || exchanging) return;
    try {
      setExchanging(selectedProduct.id);
      await orderApi.create(String(selectedProduct.id));
      setShowConfirm(false);
      setSelectedProduct(null);
      const [prodRes, orderRes] = await Promise.all([
        productApi.list({ pageSize: 50, status: 1 }),
        orderApi.myList({ pageSize: 20 }),
      ]);
      setProducts(prodRes.data.data?.records || []);
      setOrders(orderRes.data.data?.records || []);
      try { await useAuthStore.getState().refreshProfile(); } catch {}
    } catch (err: any) {
      alert(err?.response?.data?.message || t('mall.exchangeFailed'));
    } finally {
      setExchanging(null);
    }
  };

  const userPoints = user?.points ?? 0;
  const recentOrders = orders.slice(0, 3);

  const getStatusBadge = (status: string) => {
    const mapped = ORDER_STATUS_MAP[status] || { label: status, color: 'bg-slate-100 text-slate-500 border-slate-200' };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border ${mapped.color}`}>{mapped.label}</span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('mall.title')}</h1>
            <p className="text-xs text-slate-400 mt-1">{t('mall.subtitle')}</p>
          </div>
          <div className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-2 rounded-2xl shadow-lg shadow-amber-500/30">
            <Zap size={14} className="fill-white" />
            <span className="text-sm font-bold">{userPoints}</span>
            <span className="text-[10px] font-medium opacity-80">{t('common.points')}</span>
          </div>
        </div>

        {/* Points Card */}
        <div className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl shadow-emerald-500/30">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-10 -mb-10" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <Gift size={18} className="text-emerald-200" />
              <span className="text-xs font-medium text-emerald-200">{t('mall.myPoints')}</span>
            </div>
            <p className="text-4xl font-bold mb-1">{userPoints}</p>
            <p className="text-[10px] text-emerald-200">{t('mall.keepGreen')}</p>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-emerald-500" />
            <h3 className="text-sm font-bold text-slate-800">{t('mall.curatedPicks')}</h3>
          </div>
          <Link to="/orders" className="text-xs text-emerald-500 font-bold flex items-center gap-1">
            {t('mall.exchangeRecords')} <ChevronRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <ShoppingBag size={32} className="text-slate-300" />
            </div>
            <p className="text-sm font-bold text-slate-400">{t('mall.noProduct')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map((product: any) => {
              const canAfford = userPoints >= product.points;
              return (
                <motion.div
                  key={product.id}
                  whileTap={{ scale: 0.97 }}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => {
                    if (canAfford) {
                      setSelectedProduct(product);
                      setShowConfirm(true);
                    } else {
                      alert(t('mall.insufficientAlert', { required: product.points, current: userPoints }));
                    }
                  }}
                >
                  <div className="relative aspect-square bg-slate-50">
                    {product.image ? (
                      <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-200">
                        <Package size={40} />
                      </div>
                    )}
                    {!canAfford && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="text-white text-xs font-bold bg-black/50 px-3 py-1 rounded-full">{t('mall.insufficientPoints')}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h4 className="text-sm font-bold text-slate-800 line-clamp-1 mb-2">{product.name}</h4>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Zap size={12} className="text-amber-500 fill-amber-500" />
                        <span className="text-lg font-bold text-amber-600">{product.points}</span>
                      </div>
                      <button className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                        canAfford
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                          : 'bg-slate-100 text-slate-400'
                      }`}>
                        {canAfford ? t('mall.exchange') : t('mall.insufficient')}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div className="px-6 pb-24">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800">{t('mall.recentExchanges')}</h3>
            <Link to="/orders" className="text-xs text-slate-400 font-bold">{t('common.viewAll')}</Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order: any) => (
              <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 flex-shrink-0">
                  <Gift size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-800 truncate">{order.productName}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {order.exchangeTime?.replace('T', ' ').substring(0, 16) || ''}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs font-bold text-amber-600">{order.points} {t('common.points')}</span>
                  {getStatusBadge(order.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      <AnimatePresence>
        {showConfirm && selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-6"
            onClick={() => setShowConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-800">{t('mall.confirmExchange')}</h3>
                <button onClick={() => setShowConfirm(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={18} /></button>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-4">
                  {selectedProduct.image ? (
                    <img src={selectedProduct.image} className="w-16 h-16 rounded-xl object-cover" alt={selectedProduct.name} />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-500"><Package size={24} /></div>
                  )}
                  <div>
                    <h4 className="font-bold text-slate-800">{selectedProduct.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">{t('common.stock')} {selectedProduct.stock}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mb-6 py-4 border-y border-slate-100">
                <span className="text-sm text-slate-500">{t('mall.exchangeCost')}</span>
                <div className="flex items-center gap-1">
                  <Zap size={16} className="text-amber-500 fill-amber-500" />
                  <span className="text-2xl font-bold text-amber-600">{selectedProduct.points}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 mb-6">
                <span>{t('mall.currentPoints')}: {userPoints}</span>
                <span>{t('mall.afterExchange')}: {userPoints - selectedProduct.points}</span>
              </div>

              <button
                onClick={handleExchange}
                disabled={!!exchanging}
                className="w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-all disabled:opacity-50 active:scale-[0.98]"
              >
                {exchanging ? t('mall.exchangeSubmitting') : t('mall.exchangeConfirm')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
