import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Star, Info, ChevronRight, Zap } from 'lucide-react';
import { productApi, orderApi } from '../../../api';
import { useAuthStore } from '../../../store/useAuthStore';
import { Link } from 'react-router-dom';

const ORDER_STATUS_MAP: Record<string, { label: string; color: string }> = {
  'pending': { label: '待处理', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  'approved': { label: '已完成', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  'rejected': { label: '已取消', color: 'bg-slate-100 text-slate-500 border-slate-200' },
  '待处理': { label: '待处理', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  '已完成': { label: '已完成', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  '已取消': { label: '已取消', color: 'bg-slate-100 text-slate-500 border-slate-200' },
};

export const Mall = () => {
  const { user } = useAuthStore();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exchanging, setExchanging] = useState<string | null>(null);
  const [exchangeMsg, setExchangeMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, orderRes] = await Promise.all([
          productApi.list({ pageSize: 50, status: 1 }),
          orderApi.myList({ pageSize: 20 }).catch(() => ({ data: { data: { records: [] } } })),
        ]);
        const prodRecords = prodRes.data.data?.records || prodRes.data.data || [];
        const orderRecords = orderRes.data.data?.records || orderRes.data.data || [];
        setProducts(prodRecords);
        setOrders(orderRecords);
      } catch (err) {
        console.error('Failed to fetch mall data:', err);
        setProducts([]);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExchange = async (productId: string) => {
    if (exchanging) return;
    try {
      setExchanging(productId);
      await orderApi.create(productId);
      setExchangeMsg('兑换成功！');
      // Refresh orders
      try {
        const res = await orderApi.myList({ pageSize: 20 });
        const records = res.data.data?.records || res.data.data || [];
        setOrders(records);
      } catch {}
      // Refresh user profile for updated points
      try {
        const { refreshProfile } = useAuthStore.getState();
        await refreshProfile();
      } catch {}
      setTimeout(() => setExchangeMsg(null), 3000);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || '兑换失败，请重试';
      setExchangeMsg(msg);
      setTimeout(() => setExchangeMsg(null), 3000);
    } finally {
      setExchanging(null);
    }
  };

  const userPoints = user?.points ?? 0;
  const recentOrders = orders.slice(0, 5);

  const getStatusBadge = (status: string) => {
    const mapped = ORDER_STATUS_MAP[status] || { label: status, color: 'bg-slate-100 text-slate-500 border-slate-200' };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest border ${mapped.color}`}>
        {mapped.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] animate-in fade-in duration-500">
      {/* Header */}
      <div className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40 px-6 pt-12 pb-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">积分商城</h2>
          <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-2xl shadow-lg shadow-slate-200">
            <Zap size={14} className="text-yellow-400 fill-yellow-400" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{userPoints} 积分</span>
          </div>
        </div>

        {/* Banner */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[32px] p-6 text-white relative overflow-hidden shadow-xl shadow-indigo-100">
          <div className="relative z-10 space-y-2">
            <span className="px-2 py-0.5 bg-white/20 rounded text-[8px] font-bold uppercase tracking-widest">限时活动</span>
            <h3 className="text-lg font-bold">积分翻倍周</h3>
            <p className="text-[10px] text-white/70 max-w-[180px] leading-relaxed uppercase tracking-wider">本周参与"绿植打卡"活动，积分获取速度提升 100%</p>
          </div>
          <ShoppingBag size={120} className="absolute -right-8 -bottom-8 text-white/10 rotate-12" />
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-6 space-y-8 pb-4 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">养护精选</h3>
          <Link to="/orders" className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest flex items-center gap-1">
            兑换记录 <ChevronRight size={10} />
          </Link>
        </div>

        {exchangeMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-center py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest ${
              exchangeMsg.includes('成功') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
            }`}
          >
            {exchangeMsg}
          </motion.div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">暂无商品</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map((product: any) => {
              const disabled = userPoints < product.price;
              const isExchanging = exchanging === String(product.id);
              return (
                <motion.div
                  key={product.id}
                  whileTap={{ scale: 0.98 }}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-50 flex flex-col"
                >
                  <div className="relative aspect-square">
                    <img src={product.imageUrl} className="w-full h-full object-cover" alt={product.name} />
                    <div className="absolute top-3 right-3 w-8 h-8 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-slate-400">
                      <Star size={14} />
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{product.name}</h4>
                    <p className="text-[8px] text-slate-400 mt-1 uppercase tracking-wider">库存 {product.stock}</p>
                    <div className="mt-auto pt-4 flex flex-col gap-3">
                      <div className="flex items-center gap-1">
                        <Zap size={10} className="text-yellow-500" />
                        <span className="text-sm font-bold text-indigo-600 tracking-tight">{product.price}</span>
                        <span className="text-[8px] font-bold text-slate-300 uppercase">积分</span>
                      </div>
                      <button
                        onClick={() => handleExchange(String(product.id))}
                        disabled={disabled || !!isExchanging}
                        className={`w-full py-2 rounded-xl text-[8px] font-bold uppercase tracking-widest transition-colors ${
                          disabled
                            ? 'bg-slate-50 text-slate-300 cursor-not-allowed'
                            : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                        }`}
                      >
                        {isExchanging ? '兑换中...' : disabled ? '积分不足' : '立即兑换'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Orders Section */}
      {recentOrders.length > 0 && (
        <div className="px-6 pt-4 pb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">最近兑换</h3>
            <Link to="/orders" className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">查看全部</Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order: any) => (
              <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-400">
                    <ShoppingBag size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-700">{order.productName}</h4>
                    <p className="text-[8px] text-slate-400 uppercase tracking-wider mt-0.5">{order.exchangeTime || order.createTime}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-indigo-600">{order.points} 积分</span>
                  {getStatusBadge(order.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
