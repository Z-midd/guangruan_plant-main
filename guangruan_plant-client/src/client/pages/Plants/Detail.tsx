import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Share2, Heart, Leaf, Droplets, Sun, Wind, X, CheckCircle, Zap } from 'lucide-react';
import { plantApi, adoptionApi } from '../../../api';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTranslation } from 'react-i18next';
import type { Plant } from '../../types';

export default function PlantDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isVolunteer = user?.role === '志愿者';

  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applyReason, setApplyReason] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    async function fetchPlant() {
      try {
        const res = await plantApi.getById(id!);
        setPlant(res.data.data);
      } catch (err) {
        console.error('Failed to fetch plant detail:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchPlant();
  }, [id]);

  const handleApply = async () => {
    if (!applyReason.trim()) {
      alert(t('plantDetail.fillReason'));
      return;
    }
    setApplying(true);
    try {
      await adoptionApi.apply(plant!.id, applyReason);
      setApplied(true);
      setApplyReason('');
      setTimeout(() => {
        setShowApplyModal(false);
        setApplied(false);
        navigate(-1);
      }, 1500);
    } catch (err) {
      alert(t('plantDetail.applyFailed'));
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
          <Leaf size={32} className="text-emerald-400" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-2">{t('plantDetail.notFound')}</h2>
        <p className="text-xs text-slate-400 mb-6">{t('plantDetail.notFoundDesc')}</p>
        <button onClick={() => navigate(-1)} className="px-6 py-3 bg-emerald-500 text-white rounded-2xl text-sm font-bold active:scale-95 transition-transform">
          {t('plantDetail.backToPrevious')}
        </button>
      </div>
    );
  }

  const adoptionRules = t('plantDetail.adoptionRules', { returnObjects: true }) as string[];

  return (
    <div className="min-h-screen bg-white animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      {/* Top Banner */}
      <div className="relative h-[45vh]">
        {plant.coverImage || plant.imageUrl ? (
          <img src={plant.coverImage || plant.imageUrl} className="w-full h-full object-cover" alt={plant.name} />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
            <span className="text-7xl">🌿</span>
          </div>
        )}
        <div className="absolute top-8 left-6 right-6 flex justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex gap-3">
            <button className="w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white">
              <Share2 size={18} />
            </button>
            <button className="w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white">
              <Heart size={18} />
            </button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent"></div>
      </div>

      {/* Content */}
      <div className="px-6 -mt-8 relative z-10 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded text-[8px] font-bold uppercase tracking-widest">{plant.category}</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t('common.stock')} {plant.stock}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{plant.name}</h1>
          {plant.scientificName && (
            <p className="text-[10px] text-slate-400 font-bold uppercase italic tracking-widest">{plant.scientificName}</p>
          )}
        </div>

        {/* Stats / Care Primitives */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: t('plantDetail.light'), value: t('plantDetail.lightValue'), icon: Sun, color: 'text-orange-400', bg: 'bg-orange-50' },
            { label: t('plantDetail.water'), value: t('plantDetail.waterValue'), icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-50' },
            { label: t('plantDetail.temperature'), value: t('plantDetail.tempValue'), icon: Wind, color: 'text-purple-400', bg: 'bg-purple-50' },
            { label: t('plantDetail.difficulty'), value: t('plantDetail.difficultyValue'), icon: Leaf, color: 'text-emerald-400', bg: 'bg-emerald-50' },
          ].map((item, i) => (
            <div key={i} className={`flex flex-col items-center justify-center gap-2 py-4 rounded-2xl ${item.bg}`}>
              <item.icon size={16} className={item.color} />
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</span>
              <span className="text-[10px] font-bold text-slate-700">{item.value}</span>
            </div>
          ))}
        </div>

        <section className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">{t('plantDetail.introduction')}</h3>
          <p className="text-xs leading-relaxed text-slate-500">{plant.description}</p>
        </section>

        {plant.benefits && plant.benefits.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">{t('plantDetail.benefits')}</h3>
            <div className="flex flex-wrap gap-2">
              {plant.benefits.map((b, i) => (
                <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-medium text-slate-600 italic"># {b}</span>
              ))}
            </div>
          </section>
        )}

        {plant.careTips && plant.careTips.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">{t('plantDetail.careTips')}</h3>
            <div className="flex flex-wrap gap-2">
              {plant.careTips.map((tip, i) => (
                <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-medium text-slate-600 italic"># {tip}</span>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">{t('plantDetail.adoptionNotice')}</h3>
          <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
            {adoptionRules.map((rule: string, i: number) => (
              <div key={i} className="flex gap-2 items-start text-[10px] text-slate-500 font-medium">
                <CheckCircle size={12} className="text-emerald-500 shrink-0 mt-0.5" />
                <p>{rule}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Action Bar */}
      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto p-4 z-[60]">
        {isVolunteer && (
          <div className="mb-2 px-4 py-2 bg-purple-50 rounded-xl flex items-center gap-2">
            <Zap size={14} className="text-purple-500 fill-purple-500" />
            <span className="text-[10px] font-bold text-purple-600">{t('plantDetail.volunteerPrivilege')}</span>
          </div>
        )}
        <button
          onClick={() => setShowApplyModal(true)}
          className={`w-full py-4 text-white rounded-2xl text-sm font-bold shadow-xl active:scale-95 transition-all ${
            isVolunteer
              ? 'bg-purple-500 shadow-purple-500/30 hover:bg-purple-600'
              : 'bg-emerald-500 shadow-emerald-500/30 hover:bg-emerald-600'
          }`}
        >
          {isVolunteer ? `⚡ ${t('plantDetail.directClaim')}` : t('plantDetail.applyAdopt')}
        </button>
      </div>

      {/* Apply Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowApplyModal(false)}
              className="fixed inset-0 bg-black/40 z-[160] backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white rounded-3xl z-[170] p-6 pb-10 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900">{t('plantDetail.applyTitle')}</h2>
                <button onClick={() => setShowApplyModal(false)} className="p-2 bg-slate-100 rounded-full">
                  <X size={20} />
                </button>
              </div>

              {applied ? (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CheckCircle size={32} className="text-emerald-500" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">{t('plantDetail.applySubmitted')}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">{t('plantDetail.applyReasonLabel')}</label>
                    <textarea
                      rows={4}
                      placeholder={t('plantDetail.applyReasonPlaceholder')}
                      value={applyReason}
                      onChange={(e) => setApplyReason(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-emerald-500 transition-all resize-none font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">{t('plantDetail.phoneLabel')}</label>
                    <input
                      type="tel"
                      placeholder={t('plantDetail.phonePlaceholder')}
                      value={applyPhone}
                      onChange={(e) => setApplyPhone(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none focus:border-emerald-500 transition-all font-medium"
                    />
                  </div>
                  <div className="flex items-center gap-2 px-1">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="w-4 h-4 rounded text-emerald-500" />
                    <span className="text-[10px] text-slate-400 font-medium">{t('plantDetail.agreement')}</span>
                  </div>
                  <button
                    onClick={handleApply}
                    disabled={applying || !agreed}
                    className="w-full py-4 bg-emerald-500 text-white rounded-2xl text-sm font-bold shadow-xl shadow-emerald-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {applying ? t('common.submitting') : t('plantDetail.submitApply')}
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
