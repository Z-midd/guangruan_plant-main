import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Users, ChevronRight, Bookmark } from 'lucide-react';
import { activityApi } from '../../../api';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Activities = () => {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
    'upcoming': { label: t('activities.status.registering'), color: 'bg-emerald-500 text-white' },
    'ongoing': { label: t('activities.status.ongoing'), color: 'bg-blue-500 text-white' },
    'finished': { label: t('activities.status.finished'), color: 'bg-slate-400 text-white' },
    '开放': { label: t('activities.status.open'), color: 'bg-emerald-500 text-white' },
    '关闭': { label: t('activities.status.closed'), color: 'bg-slate-400 text-white' },
    '取消': { label: t('activities.status.cancelled'), color: 'bg-rose-400 text-white' },
  };

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const res = await activityApi.list({ pageSize: 50 });
        const records = res.data.data?.records || res.data.data || [];
        setActivities(records);
      } catch (err) {
        console.error('Failed to fetch activities:', err);
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  const getStatusBadge = (status: string) => {
    const cfg = STATUS_CONFIG[status] || { label: status, color: 'bg-slate-400 text-white' };
    return (
      <span className={`px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest ${cfg.color}`}>
        {cfg.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] animate-in fade-in duration-500">
      {/* Header */}
      <div className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40 px-6 pt-12 pb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('activities.title')}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{t('activities.subtitle')}</p>
        </div>
        <button className="p-2.5 bg-white shadow-sm border border-slate-100 rounded-full text-slate-400">
          <Bookmark size={20} />
        </button>
      </div>

      {/* Activity List */}
      <div className="px-6 space-y-6 pt-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Calendar size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">{t('activities.emptyTitle')}</p>
          </div>
        ) : (
          activities.map((act: any) => (
            <Link key={act.id} to={`/activities/${act.id}`} className="block group">
              <div className="bg-white rounded-[40px] overflow-hidden shadow-sm border border-slate-50 relative">
                <div className="relative h-56">
                  <img src={act.coverImage || act.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={act.title} />
                  <div className="absolute top-6 left-6 flex gap-2">
                    {getStatusBadge(act.status)}
                  </div>
                </div>

                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-500 transition-colors">{act.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{act.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        <Calendar size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-slate-400 font-bold uppercase">{t('activities.activityDate')}</span>
                        <span className="text-[10px] font-bold text-slate-700">{act.startTime?.split(' ')[0] || act.startTime?.split('T')[0]}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        <MapPin size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-slate-400 font-bold uppercase">{t('activities.activityLocation')}</span>
                        <span className="text-[10px] font-bold text-slate-700 truncate max-w-[80px]">{act.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 text-[10px] font-bold">
                        <Users size={12} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">
                        {act.currentParticipants || 0}/{act.maxParticipants || '∞'} {t('common.people')}
                      </span>
                    </div>
                    <button className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                      {t('activities.detailEnroll')} <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};
