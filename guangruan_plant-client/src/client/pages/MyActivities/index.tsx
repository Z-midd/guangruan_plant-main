import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Clock, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { activityApi } from '../../../api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function MyActivitiesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<number | null>(null);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const res = await activityApi.myList({ pageSize: 50 });
      const records = res.data.data?.records || res.data.data || [];
      setEnrollments(records);
    } catch (err) {
      console.error('Failed to fetch enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (activityId: number) => {
    if (cancelling) return;
    if (!confirm(t('myActivities.cancelConfirm'))) return;
    try {
      setCancelling(activityId);
      await activityApi.cancelEnroll(activityId);
      await fetchEnrollments();
    } catch (err: any) {
      alert(err?.response?.data?.message || t('myActivities.cancelFailed'));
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
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('myActivities.title')}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
            {t('myActivities.total', { count: enrollments.length })}
          </p>
        </div>
      </div>

      {/* Enrollment List */}
      <div className="px-6 space-y-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Calendar size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">{t('myActivities.emptyTitle')}</p>
          </div>
        ) : (
          enrollments.map((item: any) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-50"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{item.activityTitle}</h4>
                    <div className="flex items-center gap-1 mt-1">
                      <CheckCircle size={10} className="text-emerald-500" />
                      <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                        {t('myActivities.enrolled')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <Clock size={10} />
                  <span>{t('myActivities.enrollTime')}: {item.enrollTime ? new Date(item.enrollTime).toLocaleString('zh-CN') : ''}</span>
                </div>
                <button
                  onClick={() => handleCancel(item.activityId)}
                  disabled={cancelling === item.activityId}
                  className="px-3 py-1.5 bg-rose-50 text-rose-500 text-[10px] font-bold rounded-xl border border-rose-100 hover:bg-rose-100 transition-colors disabled:opacity-50"
                >
                  {cancelling === item.activityId ? t('myActivities.cancelling') : t('myActivities.cancelEnroll')}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
