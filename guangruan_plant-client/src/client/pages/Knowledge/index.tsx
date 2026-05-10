import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, BookOpen, Eye, Clock, Bookmark, ChevronRight, ArrowLeft } from 'lucide-react';
import { articleApi } from '../../../api';

const CATEGORIES = ['全部', '新手必看', '养护指南', '常见病害', '校园生活'];

export const Knowledge = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState('全部');

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const res = await articleApi.list({ pageSize: 50 });
        const records = res.data.data?.records || res.data.data || [];
        setArticles(records);
      } catch (err) {
        console.error('Failed to fetch articles:', err);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  const filteredArticles = activeCategory === '全部'
    ? articles
    : articles.filter((a: any) => a.category === activeCategory);

  // Detail view
  if (selectedArticle) {
    return (
      <div className="min-h-screen bg-[#f8fafc] animate-in fade-in duration-500">
        <div className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40 px-6 pt-8 pb-4">
          <button
            onClick={() => setSelectedArticle(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">返回列表</span>
          </button>
        </div>

        <div className="px-6 pt-2 pb-12 space-y-6">
          <img
            src={selectedArticle.imageUrl}
            className="w-full h-56 object-cover rounded-[32px] shadow-lg"
            alt={selectedArticle.title}
          />

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                {selectedArticle.category}
              </span>
              <div className="flex items-center gap-1 text-slate-400">
                <Eye size={12} />
                <span className="text-[10px] font-bold">{selectedArticle.views}</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 leading-tight">{selectedArticle.title}</h2>

            <div className="flex items-center gap-4 py-3 border-y border-slate-100 text-[10px] text-slate-400 uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-500 text-[10px] font-bold">
                  {selectedArticle.author?.charAt(0) || 'A'}
                </div>
                <span className="font-bold text-slate-500">{selectedArticle.author}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={10} />
                <span>{selectedArticle.date}</span>
              </div>
            </div>

            <div
              className="prose prose-sm max-w-none text-slate-600 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: selectedArticle.content || '' }}
            />
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-[#f8fafc] animate-in fade-in duration-500">
      {/* Header */}
      <div className="sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-40 px-6 pt-8 pb-4 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">养护百科</h2>
          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
            <BookOpen size={16} />
          </div>
        </div>

        {/* Feature Article Card */}
        {articles.length > 0 && (
          <div
            className="relative h-44 rounded-3xl overflow-hidden shadow-xl shadow-emerald-100 group cursor-pointer"
            onClick={() => setSelectedArticle(articles[0])}
          >
            <img
              src={articles[0].imageUrl}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              alt={articles[0].title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">今日推荐</span>
              <h3 className="text-lg font-bold text-white leading-tight">{articles[0].title}</h3>
            </div>
          </div>
        )}

        {/* Categories Bar */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 text-[11px] font-bold uppercase tracking-[0.1em] transition-all relative pb-2 ${
                activeCategory === cat ? 'text-emerald-500' : 'text-slate-400'
              }`}
            >
              {cat}
              {activeCategory === cat && (
                <motion.div layoutId="article-cat-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Article List */}
      <div className="px-6 space-y-6 pt-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-xs font-bold uppercase tracking-widest">暂无数据</p>
          </div>
        ) : (
          filteredArticles.map((article: any) => (
            <div
              key={article.id}
              onClick={() => setSelectedArticle(article)}
              className="block group cursor-pointer"
            >
              <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-slate-50 flex flex-col">
                <img src={article.imageUrl} className="w-full h-48 object-cover" alt={article.title} />
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="px-2 py-0.5 bg-slate-50 text-slate-400 rounded text-[8px] font-bold uppercase tracking-widest border border-slate-100">
                      {article.category}
                    </span>
                    <div className="flex gap-4 text-slate-300">
                      <div className="flex items-center gap-1"><Eye size={12} /> <span className="text-[10px] font-bold">{article.views}</span></div>
                      <div className="flex items-center gap-1"><Bookmark size={12} /></div>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 leading-tight group-hover:text-emerald-500 transition-colors">{article.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{article.summary}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-500 text-[10px] font-bold">
                        {article.author?.charAt(0) || 'A'}
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 italic">{article.author}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                      <Clock size={10} />
                      <span>{article.date}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
