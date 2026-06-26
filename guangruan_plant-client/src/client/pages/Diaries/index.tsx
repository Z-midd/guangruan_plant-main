import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ArrowLeft, Plus, Calendar, Sprout, X, Camera } from 'lucide-react';
import { diaryApi, adoptionApi, uploadApi } from '../../../api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function DiariesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [diaries, setDiaries] = useState<any[]>([]);
  const [plants, setPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [form, setForm] = useState({ plantId: '', plantName: '', content: '', diaryDate: new Date().toISOString().split('T')[0], images: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [diaryRes, adoptionRes] = await Promise.all([
        diaryApi.myList({ pageSize: 50 }),
        adoptionApi.myList({ pageSize: 100 }),
      ]);
      setDiaries(diaryRes.data.data?.records || diaryRes.data.data || []);
      const approvedAdoptions = (adoptionRes.data.data?.records || [])
        .filter((a: any) => a.status === '已通过');
      setPlants(approvedAdoptions.map((a: any) => ({ id: a.plantId, name: a.plantName })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.plantId || !form.content.trim()) return;
    try {
      const plant = plants.find(p => String(p.id) === form.plantId);
      await diaryApi.create({
        plantId: Number(form.plantId),
        plantName: plant?.name || '',
        content: form.content,
        images: form.images || '',
        diaryDate: form.diaryDate,
      });
      setShowForm(false);
      setForm({ plantId: '', plantName: '', content: '', diaryDate: new Date().toISOString().split('T')[0], images: '' });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Header */}
      <div className="px-6 pt-12 pb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-white shadow-sm border border-slate-100 rounded-full text-slate-400 hover:text-slate-600">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('diaries.title')}</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{t('diaries.recordCount', { count: diaries.length })}</p>
          </div>
        </div>
        <button onClick={() => setShowForm(true)} className="p-2.5 bg-emerald-500 text-white rounded-full shadow-sm hover:bg-emerald-600 transition-colors">
          <Plus size={20} />
        </button>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-[150] flex items-end justify-center">
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} className="bg-white rounded-t-[32px] w-full max-w-md max-h-[85vh] overflow-y-auto p-6 pt-4">
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-white pt-1">
              <h3 className="font-bold text-slate-800">{t('diaries.writeDiary')}</h3>
              <button onClick={() => setShowForm(false)} className="p-1 text-slate-400"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <select value={form.plantId} onChange={e => setForm({ ...form, plantId: e.target.value })} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm">
                <option value="">{t('diaries.selectPlant')}</option>
                {plants.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input type="date" value={form.diaryDate} onChange={e => setForm({ ...form, diaryDate: e.target.value })} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm" />
              <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder={t('diaries.recordPlaceholder')} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm h-32 resize-none" />

              {/* Image Upload */}
              <div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingImg(true);
                  try {
                    const res = await uploadApi.upload(file, 'diaries');
                    setForm(prev => ({ ...prev, images: res.data.data }));
                  } catch { alert(t('diaries.imageUploadFailed')); }
                  finally { setUploadingImg(false); if (fileRef.current) fileRef.current.value = ''; }
                }} />
                {form.images ? (
                  <div className="relative">
                    <img src={form.images} className="w-full h-32 object-cover rounded-xl" alt="Diary image" />
                    <button type="button" onClick={() => setForm(prev => ({ ...prev, images: '' }))} className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"><X size={12} /></button>
                  </div>
                ) : (
                  <button type="button" onClick={() => fileRef.current?.click()} disabled={uploadingImg} className="w-full py-6 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center gap-2 text-slate-400 hover:border-emerald-400 transition-colors">
                    {uploadingImg ? <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /> : <Camera size={16} />}
                    <span className="text-xs">{uploadingImg ? t('common.uploading') : t('diaries.addImage')}</span>
                  </button>
                )}
              </div>

              <button onClick={handleSubmit} disabled={!form.plantId || !form.content.trim()} className="w-full py-3 bg-emerald-500 text-white font-bold text-sm rounded-xl disabled:opacity-50 hover:bg-emerald-600 transition-colors">
                {t('diaries.publishDiary')}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Diary List */}
      <div className="px-6 space-y-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : diaries.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">{t('diaries.emptyTitle')}</p>
            <button onClick={() => setShowForm(true)} className="mt-4 px-6 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl">
              {t('diaries.writeFirst')}
            </button>
          </div>
        ) : (
          diaries.map((diary: any) => (
            <motion.div key={diary.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-50">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                  <Sprout size={18} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 text-sm">{diary.plantName}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <Calendar size={10} />
                    <span>{diary.diaryDate}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{diary.content}</p>
              {diary.images && (
                <img src={diary.images} className="mt-3 w-full h-40 object-cover rounded-xl" alt="Diary image" />
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
