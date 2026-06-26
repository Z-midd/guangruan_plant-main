import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Users, ArrowLeft, Clock, User, Share2 } from 'lucide-react';
import { activityApi } from '../../../api';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function ActivityDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (id) {
      fetchActivity(id);
      checkEnrolled(id);
    }
  }, [id]);

  const fetchActivity = async (actId: string) => {
    try {
      setLoading(true);
      const res = await activityApi.getById(actId);
      setActivity(res.data.data || null);
    } catch (err) {
      console.error('Failed to fetch activity:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrolled = async (actId: string) => {
    try {
      const res = await activityApi.checkEnrolled(actId);
      setEnrolled(res.data.data?.enrolled || false);
    } catch {}
  };

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      const res = await activityApi.enroll(id!);
      const points = res.data.data?.points || 0;
      setEnrolled(true);
      alert(t('activityDetail.enrollSuccess', { points }));
      fetchActivity(id!);
    } catch (err: any) {
      alert(err?.response?.data?.message || t('activityDetail.enrollFailed'));
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{t('activityDetail.notFound')}</p>
        <button onClick={() => navigate(-1)} className="mt-4 px-6 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl">
          {t('common.back')}
        </button>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; color: string }> = {
      '开放': { label: t('activities.status.open'), color: 'bg-emerald-500 text-white' },
      '关闭': { label: t('activities.status.closed'), color: 'bg-slate-400 text-white' },
      '取消': { label: t('activities.status.cancelled'), color: 'bg-rose-400 text-white' },
    };
    const cfg = map[status] || { label: status, color: 'bg-slate-400 text-white' };
    return (
      <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${cfg.color}`}>
        {cfg.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Hero */}
      <div className="relative h-72 overflow-hidden">
        {activity.coverImage ? (
          <img src={activity.coverImage} className="w-full h-full object-cover" alt={activity.title} />
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-emerald-100 to-emerald-50 flex items-center justify-center text-emerald-200">
            <Calendar size={80} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute top-12 left-6 right-6 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/80 backdrop-blur-sm shadow-sm rounded-full text-slate-600">
            <ArrowLeft size={20} />
          </button>
          <button className="p-2 bg-white/80 backdrop-blur-sm shadow-sm rounded-full text-slate-600">
            <Share2 size={20} />
          </button>
        </div>
        <div className="absolute bottom-6 left-6">
          {getStatusBadge(activity.status)}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 -mt-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-50"
        >
          <h1 className="text-xl font-bold text-slate-900 mb-4">{activity.title}</h1>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                <Calendar size={16} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{t('activityDetail.startTime')}</p>
                <p className="text-xs font-bold text-slate-700">{activity.startTime?.split('T')[0] || activity.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{t('activityDetail.endTime')}</p>
                <p className="text-xs font-bold text-slate-700">{activity.endTime?.split('T')[0] || ''}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{t('activityDetail.location')}</p>
                <p className="text-xs font-bold text-slate-700">{activity.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                <Users size={16} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{t('activityDetail.participants')}</p>
                <p className="text-xs font-bold text-slate-700">
                  {activity.currentParticipants || 0}/{activity.maxParticipants || t('common.unlimited')}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-50 pt-4">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">{t('activityDetail.details')}</p>
            <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {activity.description}
            </div>
            {activity.detail && (
              <div className="mt-4 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: activity.detail }} />
            )}
          </div>

          {activity.organizer && (
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <User size={14} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{t('activityDetail.organizer')}</p>
                <p className="text-xs font-bold text-slate-700">{activity.organizer}</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom Action */}
      <div className="px-6 py-8">
        {enrolled ? (
          <button disabled className="w-full py-4 bg-emerald-100 text-emerald-600 font-bold text-sm rounded-2xl">
            {t('activityDetail.alreadyEnrolled')}
          </button>
        ) : activity.status === '开放' ? (
          <button onClick={handleEnroll} disabled={enrolling} className="w-full py-4 bg-emerald-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-60">
            {enrolling ? t('common.loading') : t('activityDetail.enrollNow')}
          </button>
        ) : (
          <button disabled className="w-full py-4 bg-slate-100 text-slate-400 font-bold text-sm rounded-2xl">
            {activity.status === '关闭' ? t('activityDetail.activityEnded') : t('activityDetail.activityCancelled')}
          </button>
        )}
      </div>
    </div>
  );
}
