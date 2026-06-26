import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sprout, Clock, CheckCircle, XCircle, ArrowLeft, Leaf } from 'lucide-react';
import { adoptionApi, plantApi } from '../../../api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AdoptionRecordsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [adoptions, setAdoptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
    '待审核': { label: t('adoptionRecords.pending'), color: 'bg-amber-50 text-amber-600 border-amber-100', icon: Clock },
    '已通过': { label: t('adoptionRecords.approved'), color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: CheckCircle },
    '已驳回': { label: '已驳回', color: 'bg-rose-50 text-rose-600 border-rose-100', icon: XCircle },
  };

  useEffect(() => {
    fetchAdoptions();
  }, []);

  const fetchAdoptions = async () => {
    try {
      setLoading(true);
      const res = await adoptionApi.myList({ pageSize: 50 });
      const records = res.data.data?.records || res.data.data || [];
      const plantIds = [...new Set(records.map((a: any) => a.plantId).filter(Boolean))] as number[];
      const plantMap: Record<number, string> = {};
      await Promise.all(plantIds.map(async (id: number) => {
        try {
          const plantRes = await plantApi.getById(id);
          const plant = plantRes.data.data;
          if (plant?.coverImage) plantMap[id] = plant.coverImage;
        } catch {}
      }));
      const enrichedRecords = records.map((a: any) => ({
        ...a,
        plantImage: plantMap[a.plantId] || null,
      }));
      setAdoptions(enrichedRecords);
    } catch (err) {
      console.error('Failed to fetch adoptions:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <div className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40 px-6 pt-12 pb-6 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white shadow-sm border border-slate-100 rounded-full text-slate-400 hover:text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('adoptionRecords.title')}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{t('adoptionRecords.subtitle')}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 mb-6 grid grid-cols-3 gap-3">
        {[
          { label: t('adoptionRecords.totalApply'), value: adoptions.length, color: 'text-slate-800' },
          { label: t('adoptionRecords.approved'), value: adoptions.filter(a => a.status === '已通过').length, color: 'text-emerald-600' },
          { label: t('adoptionRecords.pending'), value: adoptions.filter(a => a.status === '待审核').length, color: 'text-amber-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-50">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Adoption List */}
      <div className="px-6 space-y-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : adoptions.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Leaf size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">{t('adoptionRecords.emptyTitle')}</p>
            <button onClick={() => navigate('/plants')} className="mt-4 px-6 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl">
              {t('adoptionRecords.goAdopt')}
            </button>
          </div>
        ) : (
          adoptions.map((adoption: any) => {
            const cfg = STATUS_CONFIG[adoption.status] || STATUS_CONFIG['待审核'];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={adoption.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    {adoption.plantImage ? (
                      <img src={adoption.plantImage} className="w-14 h-14 rounded-2xl object-cover" alt={adoption.plantName} />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                        <Sprout size={24} />
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-slate-800">{adoption.plantName}</h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {t('adoptionRecords.orderNo', { no: adoption.orderNo })}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {t('adoptionRecords.applyDate', { date: adoption.applyDate })}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 ${cfg.color}`}>
                    <Icon size={10} />
                    {cfg.label}
                  </span>
                </div>
                {adoption.reason && (
                  <div className="mt-4 pt-4 border-t border-slate-50">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{t('adoptionRecords.applyReason')}</p>
                    <p className="text-xs text-slate-600">{adoption.reason}</p>
                  </div>
                )}
                {adoption.rejectReason && (
                  <div className="mt-3 p-3 bg-rose-50 rounded-xl">
                    <p className="text-[10px] text-rose-400 font-bold uppercase tracking-widest mb-1">{t('adoptionRecords.rejectReason')}</p>
                    <p className="text-xs text-rose-600">{adoption.rejectReason}</p>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
