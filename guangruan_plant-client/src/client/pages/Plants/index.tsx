import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, ArrowLeft, MapPin, Bell } from 'lucide-react';
import { plantApi } from '../../../api';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Plant } from '../../types';

export default function Plants() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || t('plants.categories.all');
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(true);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();

  const CATEGORIES = [
    t('plants.categories.all'),
    t('plants.categories.foliage'),
    t('plants.categories.succulent'),
    t('plants.categories.purify'),
    t('plants.categories.flower'),
  ];

  // Map translated category back to server category name for API calls
  const categoryMap: Record<string, string> = {
    [t('plants.categories.all')]: '全部',
    [t('plants.categories.foliage')]: '室内观叶',
    [t('plants.categories.succulent')]: '多肉植物',
    [t('plants.categories.purify')]: '空气净化',
    [t('plants.categories.flower')]: '花卉盆栽',
  };

  // Debounce search input
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [searchQuery]);

  // Fetch plants when filters change
  useEffect(() => {
    async function fetchPlants() {
      setLoading(true);
      try {
        const params: Record<string, string | number | undefined> = { pageSize: 100 };
        const serverCategory = categoryMap[activeCategory] || '全部';
        if (serverCategory !== '全部') {
          params.category = serverCategory;
        }
        if (debouncedSearch) {
          params.keyword = debouncedSearch;
        }
        const res = await plantApi.list(params);
        setPlants(res.data.data.records || []);
      } catch (err) {
        console.error('Failed to fetch plants:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchPlants();
  }, [activeCategory, debouncedSearch]);

  return (
    <div className="min-h-screen bg-[#f8fafc] animate-in fade-in duration-500">
      {/* Search Header */}
      <div className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40 px-6 pt-8 pb-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t('plants.title')}</h2>
          <button className="text-xs font-bold text-emerald-500 uppercase tracking-widest px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">{t('plants.ruleDetails')}</button>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" size={16} />
            <input
              type="text"
              placeholder={t('plants.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-100 rounded-2xl text-xs outline-none shadow-sm focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 transition-all font-medium"
            />
          </div>
          <button onClick={() => setShowFilter(!showFilter)} className={`p-2.5 border rounded-2xl shadow-sm transition-colors ${showFilter ? 'bg-emerald-50 border-emerald-200 text-emerald-500' : 'bg-white border-slate-100 text-slate-400'}`}>
            <Filter size={18} />
          </button>
        </div>

        {/* Categories Bar */}
        {showFilter && (<div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                activeCategory === cat
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
                  : 'bg-white text-slate-400 border border-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>)}
      </div>

      {/* Grid List */}
      <div className="px-6 grid grid-cols-2 gap-4 pb-8">
        {loading ? (
          <div className="col-span-2 flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : plants.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center py-20 text-slate-400">
            <span className="text-5xl mb-4">🌿</span>
            <p className="text-sm font-medium">{t('plants.emptyTitle')}</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {plants.map((plant) => (
              <motion.div
                layout
                key={plant.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <Link
                  to={`/plants/${plant.id}`}
                  className="block bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 active:scale-95 transition-transform"
                >
                  <div className="relative aspect-[4/5]">
                    {plant.coverImage || plant.imageUrl ? (
                      <img src={plant.coverImage || plant.imageUrl} className="w-full h-full object-cover" alt={plant.name} />
                    ) : (
                      <div className="w-full h-full bg-emerald-100 flex items-center justify-center">
                        <span className="text-4xl">🌿</span>
                      </div>
                    )}
                    <div className="absolute top-2 left-2 px-2 py-1 bg-black/30 backdrop-blur-md rounded-lg text-[8px] font-bold text-white uppercase tracking-widest">
                      {plant.category}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-slate-800 text-sm">{plant.name}</h3>
                    <div className="flex items-center gap-1 mt-1 text-[8px] text-slate-400 font-bold uppercase">
                      <MapPin size={8} /> {t('plants.campusBase')}
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-slate-400 font-bold uppercase">{t('plants.currentStock')}</span>
                        <span className="text-xs font-bold text-emerald-500">{plant.stock} {t('common.stockUnit')}</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
                        <ArrowLeft className="rotate-180" size={14} />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
