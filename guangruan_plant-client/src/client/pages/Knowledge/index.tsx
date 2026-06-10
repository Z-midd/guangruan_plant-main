import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, BookOpen, Eye, Clock, Bookmark, ArrowLeft, Sparkles, TrendingUp } from 'lucide-react';
import { articleApi } from '../../../api';

const CATEGORIES = ['全部', '新手必看', '养护指南', '常见病害', '校园生活'];

const CATEGORY_COLORS: Record<string, string> = {
  '新手必看': 'from-amber-400 to-orange-500',
  '养护指南': 'from-emerald-400 to-teal-500',
  '常见病害': 'from-rose-400 to-pink-500',
  '校园生活': 'from-blue-400 to-indigo-500',
};

export const Knowledge = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredArticles = articles.filter((a: any) => {
    const matchCategory = activeCategory === '全部' || a.category === activeCategory;
    const matchSearch = !searchQuery || a.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Detail view
  if (selectedArticle) {
    return (
      <div className="min-h-screen bg-white">
        {/* Hero Image */}
        <div className="relative h-72">
          <img
            src={selectedArticle.coverImage || selectedArticle.imageUrl}
            className="w-full h-full object-cover"
            alt={selectedArticle.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <button
            onClick={() => setSelectedArticle(null)}
            className="absolute top-12 left-6 p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors z-10"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="absolute bottom-6 left-6 right-6 z-10">
            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold text-white bg-gradient-to-r ${CATEGORY_COLORS[selectedArticle.category] || 'from-slate-400 to-slate-500'} mb-3`}>
              {selectedArticle.category}
            </span>
            <h1 className="text-2xl font-bold text-white leading-tight">{selectedArticle.title}</h1>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Author & Meta */}
          <div className="flex items-center justify-between py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                {selectedArticle.author?.charAt(0) || 'A'}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{selectedArticle.author}</p>
                <p className="text-[10px] text-slate-400">{selectedArticle.createTime?.split('T')[0] || '今天'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <div className="flex items-center gap-1"><Eye size={14} /><span className="text-xs">{selectedArticle.views || 0}</span></div>
              <button className="p-2 hover:bg-slate-50 rounded-full transition-colors"><Bookmark size={16} /></button>
            </div>
          </div>

          {/* Article Content */}
          <div
            className="prose prose-lg max-w-none text-slate-600 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-800 [&_h2]:mt-6 [&_h2]:mb-4 [&_p]:mb-4 [&_p]:text-sm [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: selectedArticle.content || '<p>暂无内容</p>' }}
          />
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">养护百科</h1>
            <p className="text-xs text-slate-400 mt-1">学习专业的绿植养护知识</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
            <BookOpen size={22} />
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input
            type="text"
            placeholder="搜索文章..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all shadow-sm"
          />
        </div>

        {/* Featured Article */}
        {articles.length > 0 && !searchQuery && activeCategory === '全部' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative h-48 rounded-3xl overflow-hidden mb-6 cursor-pointer group"
            onClick={() => setSelectedArticle(articles[0])}
          >
            <img
              src={articles[0].coverImage || articles[0].imageUrl}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              alt={articles[0].title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={12} className="text-emerald-400" />
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">今日推荐</span>
              </div>
              <h3 className="text-lg font-bold text-white leading-tight">{articles[0].title}</h3>
              <p className="text-xs text-white/60 mt-2 line-clamp-1">{articles[0].summary}</p>
            </div>
          </motion.div>
        )}

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-300 ${
                activeCategory === cat
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'bg-white text-slate-500 border border-slate-200 hover:border-emerald-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Article List */}
      <div className="px-6 pb-24">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <BookOpen size={32} className="text-slate-300" />
            </div>
            <p className="text-sm font-bold text-slate-400">暂无文章</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredArticles.map((article: any, index: number) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedArticle(article)}
                className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer group hover:shadow-md transition-shadow"
              >
                <div className="flex">
                  <img
                    src={article.coverImage || article.imageUrl}
                    className="w-28 h-28 object-cover flex-shrink-0"
                    alt={article.title}
                  />
                  <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-bold text-white bg-gradient-to-r ${CATEGORY_COLORS[article.category] || 'from-slate-400 to-slate-500'} mb-2`}>
                        {article.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-800 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {article.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <Eye size={10} />
                        <span>{article.views || 0}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock size={10} />
                        <span>{article.createTime?.split('T')[0] || ''}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
