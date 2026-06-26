import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Bell, Flame, ArrowRight, Star } from 'lucide-react';
import { plantApi, activityApi, articleApi } from '../../../api';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Plant, Activity, Article } from '../../types';

export default function Home() {
  const { t } = useTranslation();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [plantRes, activityRes, articleRes] = await Promise.all([
          plantApi.list({ pageSize: 6 }),
          activityApi.list({ status: '开放', pageSize: 3 }),
          articleApi.list({ pageSize: 2 }),
        ]);
        setPlants(plantRes.data.data.records || []);
        setActivities(activityRes.data.data.records || []);
        setArticles(articleRes.data.data.records || []);
      } catch (err) {
        console.error('Failed to fetch home data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <header className="px-6 pt-8 pb-4 flex items-center justify-between sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t('home.title')}</h1>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{t('home.subtitle')}</p>
        </div>
        <div className="flex gap-4">
          <Link to="/plants" className="p-2 bg-white rounded-full shadow-sm border border-slate-100"><Search size={18} /></Link>
          <Link to="/notifications" className="p-2 bg-white rounded-full shadow-sm border border-slate-100 relative">
            <Bell size={18} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
          </Link>
        </div>
      </header>

      {/* Hero Carousel */}
      <section className="px-6">
        <motion.div
          whileTap={{ scale: 0.98 }}
          className="relative h-48 rounded-3xl overflow-hidden shadow-xl shadow-emerald-200/50"
        >
          <img
            src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=80&w=2000"
            className="absolute inset-0 w-full h-full object-cover"
            alt="Hero"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">{t('home.heroBadge')}</span>
            <h2 className="text-xl font-bold text-white">{t('home.heroTitle')}</h2>
            <p className="text-xs text-white/70 mt-1">{t('home.heroDesc')}</p>
          </div>
        </motion.div>
      </section>

      {/* Categories / Quick Actions */}
      <section className="px-6 grid grid-cols-4 gap-4">
        {[
          { label: t('home.categories.succulent'), icon: '🌵', color: 'bg-orange-50', category: '多肉植物' },
          { label: t('home.categories.foliage'), icon: '🌿', color: 'bg-emerald-50', category: '室内观叶' },
          { label: t('home.categories.purify'), icon: '💨', color: 'bg-blue-50', category: '空气净化' },
          { label: t('home.categories.flower'), icon: '🌸', color: 'bg-pink-50', category: '花卉盆栽' },
        ].map((cat, i) => (
          <Link key={i} to={`/plants?category=${encodeURIComponent(cat.category)}`} className="flex flex-col items-center gap-2">
            <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-white/50`}>
              {cat.icon}
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{cat.label}</span>
          </Link>
        ))}
      </section>

      {/* Recommended Plants */}
      <section className="space-y-4">
        <div className="px-6 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Flame size={18} className="text-orange-500" />
            {t('home.hotRecommend')}
          </h3>
          <Link to="/plants" className="text-xs text-emerald-500 font-bold flex items-center gap-1">
            {t('home.viewMore')} <ArrowRight size={12} />
          </Link>
        </div>
        <div className="flex overflow-x-auto gap-4 px-6 pb-4 no-scrollbar">
          {plants.map((plant) => (
            <motion.div
              key={plant.id}
              whileTap={{ scale: 0.95 }}
              className="flex-shrink-0 w-44 bg-white rounded-2xl p-3 shadow-md shadow-slate-100 border border-slate-50"
            >
              <Link to={`/plants/${plant.id}`}>
                {plant.coverImage || plant.imageUrl ? (
                  <img src={plant.coverImage || plant.imageUrl} className="w-full aspect-square object-cover rounded-xl mb-3" alt={plant.name} />
                ) : (
                  <div className="w-full aspect-square bg-emerald-100 rounded-xl mb-3 flex items-center justify-center">
                    <span className="text-3xl">🌿</span>
                  </div>
                )}
                <h4 className="font-bold text-slate-800 text-sm truncate">{plant.name}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{plant.category}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-500">{t('common.stock')} {plant.stock}</span>
                  <button className="w-6 h-6 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center">
                    <Star size={12} fill="currentColor" />
                  </button>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Hot Activities */}
      <section className="px-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800">{t('home.hotActivities')}</h3>
          <Link to="/activities" className="text-xs text-slate-400 font-medium">{t('home.all')}</Link>
        </div>
        <div className="space-y-4">
          {activities.map((act) => (
            <Link key={act.id} to={`/activities/${act.id}`} className="block relative h-28 rounded-2xl overflow-hidden group">
              <img src={act.coverImage || act.imageUrl} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={act.title} />
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-center p-4">
                <h4 className="font-bold text-white text-sm">{act.title}</h4>
                <div className="flex items-center gap-2 mt-2 text-[10px] text-white/80">
                  <span>{act.startTime?.split(' ')[0] || act.startTime?.split('T')[0]}</span>
                  <span>|</span>
                  <span>{act.location}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Maintenance Guide */}
      <section className="px-6 pb-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800">{t('home.maintenanceGuide')}</h3>
          <Link to="/knowledge" className="text-xs text-slate-400 font-medium">{t('home.goLearn')}</Link>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {articles.map((article) => (
            <Link key={article.id} to={`/knowledge?articleId=${article.id}`} className="flex gap-4 items-center bg-white p-3 rounded-2xl shadow-sm border border-slate-50">
              <img src={article.coverImage || article.imageUrl} className="w-20 h-20 rounded-xl object-cover shrink-0" alt={article.title} />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-slate-800 text-xs line-clamp-1">{article.title}</h4>
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{article.summary}</p>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-300 font-bold uppercase tracking-wider">
                  <span>{article.author}</span>
                  <span>{t('home.views', { count: article.views })}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
