import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Bell, Sprout, ShoppingBag, CheckCircle, XCircle, Clock, Gift, Calendar } from 'lucide-react';
import { adoptionApi, orderApi, profileApi } from '../../../api';
import { useNavigate } from 'react-router-dom';

interface Notification {
  id: string;
  type: 'adoption' | 'order' | 'system';
  title: string;
  message: string;
  status: 'success' | 'pending' | 'error' | 'info';
  time: string;
  link?: string;
}

const STATUS_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  'success': { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  'pending': { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
  'error': { icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-50' },
  'info': { icon: Bell, color: 'text-blue-500', bg: 'bg-blue-50' },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const [adoptRes, orderRes] = await Promise.all([
        adoptionApi.myList({ pageSize: 50 }).catch(() => ({ data: { data: { records: [] } } })),
        orderApi.myList({ pageSize: 50 }).catch(() => ({ data: { data: { records: [] } } })),
      ]);

      const adoptions = adoptRes.data.data?.records || adoptRes.data.data || [];
      const orders = orderRes.data.data?.records || orderRes.data.data || [];

      const notis: Notification[] = [];

      // 生成领养相关通知
      adoptions.forEach((a: any) => {
        if (a.status === '已通过') {
          notis.push({
            id: `adopt-${a.id}`,
            type: 'adoption',
            title: '领养申请已通过',
            message: `恭喜！您申请领养的「${a.plantName}」已通过审核，请尽快领取。`,
            status: 'success',
            time: a.reviewTime || a.createTime || '',
            link: '/adoption-records',
          });
        } else if (a.status === '已驳回') {
          notis.push({
            id: `adopt-${a.id}`,
            type: 'adoption',
            title: '领养申请被驳回',
            message: `很抱歉，您申请领养的「${a.plantName}」未通过审核。${a.rejectReason ? '原因：' + a.rejectReason : ''}`,
            status: 'error',
            time: a.reviewTime || a.createTime || '',
            link: '/adoption-records',
          });
        } else if (a.status === '待审核') {
          notis.push({
            id: `adopt-${a.id}`,
            type: 'adoption',
            title: '领养申请审核中',
            message: `您申请领养的「${a.plantName}」正在审核中，请耐心等待。`,
            status: 'pending',
            time: a.createTime || '',
            link: '/adoption-records',
          });
        }
      });

      // 生成兑换相关通知
      orders.forEach((o: any) => {
        if (o.status === '已完成') {
          notis.push({
            id: `order-${o.id}`,
            type: 'order',
            title: '兑换成功',
            message: `您兑换的「${o.productName}」已处理完成。`,
            status: 'success',
            time: o.exchangeTime || o.createTime || '',
            link: '/orders',
          });
        } else if (o.status === '已取消') {
          notis.push({
            id: `order-${o.id}`,
            type: 'order',
            title: '兑换已取消',
            message: `您兑换的「${o.productName}」订单已被取消。`,
            status: 'error',
            time: o.exchangeTime || o.createTime || '',
            link: '/orders',
          });
        } else if (o.status === '待处理') {
          notis.push({
            id: `order-${o.id}`,
            type: 'order',
            title: '兑换处理中',
            message: `您兑换的「${o.productName}」正在处理中，请耐心等待。`,
            status: 'pending',
            time: o.exchangeTime || o.createTime || '',
            link: '/orders',
          });
        }
      });

      // 系统通知
      notis.push({
        id: 'system-welcome',
        type: 'system',
        title: '欢迎使用绿植领养系统',
        message: '感谢您使用广州软件学院绿植领养与养护管理系统，开始您的绿色生活之旅！',
        status: 'info',
        time: new Date().toISOString(),
      });

      // 按时间排序（最新在前）
      notis.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      setNotifications(notis);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = (noti: Notification) => {
    if (noti.link) {
      navigate(noti.link);
    }
  };

  const formatTime = (time: string) => {
    if (!time) return '';
    const date = new Date(time);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const unreadCount = notifications.filter(n => n.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 bg-white shadow-sm border border-slate-100 rounded-full text-slate-400 hover:text-slate-600">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900">消息通知</h1>
            <p className="text-xs text-slate-400 mt-1">
              {unreadCount > 0 ? `${unreadCount} 条未读消息` : '暂无未读消息'}
            </p>
          </div>
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
              <Bell size={22} />
            </div>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Notification List */}
      <div className="px-6 pb-24">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Bell size={32} className="text-slate-300" />
            </div>
            <p className="text-sm font-bold text-slate-400">暂无通知</p>
            <p className="text-xs text-slate-300 mt-1">新消息会在这里显示</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((noti, index) => {
              const config = STATUS_CONFIG[noti.status] || STATUS_CONFIG['info'];
              const Icon = config.icon;
              const typeIcon = noti.type === 'adoption' ? Sprout : noti.type === 'order' ? Gift : Bell;

              return (
                <motion.div
                  key={noti.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => handleClick(noti)}
                  className={`bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex gap-4 cursor-pointer hover:shadow-md transition-all ${
                    noti.status === 'pending' ? 'border-l-4 border-l-amber-400' : ''
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={20} className={config.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-bold text-slate-800 truncate">{noti.title}</h4>
                      <span className="text-[10px] text-slate-400 flex-shrink-0 ml-2">{formatTime(noti.time)}</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{noti.message}</p>
                    {noti.link && (
                      <span className="inline-block mt-2 text-[10px] text-emerald-500 font-bold">查看详情 →</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
