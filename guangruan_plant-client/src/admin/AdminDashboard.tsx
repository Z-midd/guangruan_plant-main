import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Sprout, FileCheck, Calendar, Users, ShoppingBag, BookOpen,
  LogOut, Search, Plus, Edit, Trash2, Filter, TrendingUp, Check, X, Eye, Package, Camera, Lock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  adminDashboardApi, adminPlantApi, adminArticleApi, adminAdoptionApi, adminActivityApi,
  adminUserApi, adminProductApi, adminOrderApi, adminDiaryApi, adminAuthApi, uploadApi
} from '../api';
import ImageUpload from '../components/ImageUpload';

type Page = 'dashboard' | 'plant-list' | 'article-list' | 'adoption-review' | 'activity' | 'user-management' | 'order-management' | 'product-management' | 'diary-management';

// ============== UI Components ==============
const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

const LoadingSpinner = () => (
  <div className="flex justify-center py-12">
    <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const Badge = ({ children, type = 'default' }: { children: React.ReactNode; type?: 'success' | 'warning' | 'error' | 'default' | 'info' }) => {
  const styles = {
    success: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    warning: 'bg-amber-50 text-amber-600 border-amber-100',
    error: 'bg-rose-50 text-rose-600 border-rose-100',
    info: 'bg-blue-50 text-blue-600 border-blue-100',
    default: 'bg-slate-50 text-slate-500 border-slate-100',
  };
  return <span className={cn('px-2 py-1 text-[10px] font-bold uppercase tracking-wider border rounded-full', styles[type])}>{children}</span>;
};

const Button = ({ children, variant = 'primary', onClick, className, icon: Icon, disabled, size = 'md', ...rest }: {
  children: React.ReactNode; variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  onClick?: () => void; className?: string; icon?: any; disabled?: boolean; size?: 'sm' | 'md';
  [key: string]: any;
}) => {
  const variants = {
    primary: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
    secondary: 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200',
    danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-sm',
    ghost: 'bg-transparent text-slate-500 hover:bg-slate-50',
    outline: 'bg-transparent border border-slate-200 text-slate-600 hover:bg-slate-50',
  };
  const sizes = { sm: 'px-3 py-1.5 text-[10px]', md: 'px-4 py-2 text-xs' };
  return (
    <button onClick={onClick} disabled={disabled} className={cn(
      'flex items-center justify-center gap-2 font-bold uppercase tracking-wider rounded-lg transition-all active:scale-[0.98] disabled:opacity-50',
      variants[variant], sizes[size], className
    )}>
      {Icon && <Icon size={size === 'sm' ? 12 : 14} />}
      {children}
    </button>
  );
};

const Card = ({ children, className, title, ...rest }: { children: React.ReactNode; className?: string; title?: string; [key: string]: any }) => (
  <div className={cn('bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden', className)}>
    {title && <div className="px-6 py-4 border-b border-slate-100 font-bold text-xs uppercase tracking-widest text-slate-700 bg-slate-50">{title}</div>}
    <div className="p-6">{children}</div>
  </div>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any; label: string; active?: boolean; onClick: () => void }) => (
  <button onClick={onClick} className={cn(
    'w-full flex items-center gap-3 px-6 py-2.5 text-xs font-medium transition-all border-r-4',
    active ? 'bg-emerald-50 text-emerald-700 border-emerald-600' : 'text-slate-500 hover:bg-emerald-50/50 border-transparent hover:text-emerald-600'
  )}>
    <Icon size={16} className={active ? 'text-emerald-600' : 'text-slate-400'} />
    <span>{label}</span>
  </button>
);

// ============== Dashboard Page ==============
const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [plants, setPlants] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, plantsRes] = await Promise.all([
          adminDashboardApi.getStats(),
          adminPlantApi.list({ pageSize: 5 }),
        ]);
        setStats(statsRes.data.data);
        setPlants(plantsRes.data.data?.records || []);
      } catch (err) {
        console.error('Dashboard load error:', err);
      }
    };
    load();
  }, []);

  const statCards = [
    { label: '领养总数', value: stats?.adoptionCount ?? '-', icon: Sprout, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-200' },
    { label: '用户总数', value: stats?.userCount ?? '-', icon: Users, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-200' },
    { label: '待审核', value: stats?.pendingCount ?? '-', icon: FileCheck, gradient: 'from-amber-400 to-orange-500', shadow: 'shadow-amber-200' },
    { label: '活动总数', value: stats?.activityCount ?? '-', icon: Calendar, gradient: 'from-purple-500 to-pink-500', shadow: 'shadow-purple-200' },
  ];

  const chartData = plants.map(p => ({ name: p.name?.substring(0, 4), count: p.adoptionCount || 0 }));
  const maxCount = Math.max(...plants.map(p => p.adoptionCount || 1), 1);

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, idx) => (
          <div key={idx} className={cn('relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br', stat.gradient, 'shadow-lg', stat.shadow)}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8" />
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full -ml-6 -mb-6" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <stat.icon size={22} className="text-white/80" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">{stat.label}</span>
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-700">领养趋势统计</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">按植物分类</span>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(16,185,129,0.05)' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="url(#colorGradient)" radius={[6, 6, 0, 0]} barSize={36} />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-slate-700">热门绿植排行</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">TOP 5</span>
          </div>
          <div className="space-y-4">
            {plants.map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn('w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold',
                      i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-slate-100 text-slate-500' : 'bg-slate-50 text-slate-400'
                    )}>{i + 1}</span>
                    <span className="text-sm text-slate-700 font-medium">{item.name}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-800">{item.adoptionCount || 0}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-1000',
                      i === 0 ? 'bg-gradient-to-r from-amber-400 to-amber-500' : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                    )}
                    style={{ width: `${Math.max(8, (item.adoptionCount || 0) / maxCount * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ============== Plant List Page ==============
const PlantList = () => {
  const [plants, setPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editPlant, setEditPlant] = useState<any>(null);

  const loadPlants = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminPlantApi.list({ keyword, pageSize: 100 });
      setPlants(res.data.data?.records || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [keyword]);

  useEffect(() => { loadPlants(); }, [loadPlants]);

  const handleToggleStatus = async (id: number) => {
    try {
      await adminPlantApi.toggleStatus(id);
      loadPlants();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该绿植？')) return;
    try {
      await adminPlantApi.delete(id);
      loadPlants();
    } catch (err) { console.error(err); }
  };

  const handleSave = async (data: any) => {
    try {
      if (editPlant) {
        await adminPlantApi.update(editPlant.id, data);
      } else {
        await adminPlantApi.create(data);
      }
      setShowForm(false);
      setEditPlant(null);
      loadPlants();
    } catch (err) { console.error(err); }
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-4 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && loadPlants()}
              placeholder="搜索绿植名称..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm" />
          </div>
        </div>
        <Button onClick={() => { setEditPlant(null); setShowForm(true); }} icon={Plus}>新增绿植</Button>
      </div>

      {showForm && <PlantForm plant={editPlant} onSave={handleSave} onCancel={() => { setShowForm(false); setEditPlant(null); }} />}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">图片</th><th className="px-6 py-4">绿植名称</th><th className="px-6 py-4">分类</th><th className="px-6 py-4">库存</th><th className="px-6 py-4">领养次数</th><th className="px-6 py-4">状态</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            ) : plants.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">暂无数据</td></tr>
            ) : plants.map(plant => (
              <tr key={plant.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  {plant.coverImage ? (
                    <img src={plant.coverImage} className="w-10 h-10 rounded-lg object-cover" alt={plant.name} />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-400"><Sprout size={16} /></div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-800">{plant.name}</p>
                  <p className="text-[10px] text-slate-400">{plant.adoptionCondition}</p>
                </td>
                <td className="px-6 py-4">{plant.category}</td>
                <td className="px-6 py-4"><span className={cn(plant.stock < 10 ? 'text-rose-500 font-bold' : '')}>{plant.stock}</span></td>
                <td className="px-6 py-4">{plant.adoptionCount || 0}</td>
                <td className="px-6 py-4"><Badge type={plant.status === 1 ? 'success' : 'default'}>{plant.status === 1 ? '上架' : '下架'}</Badge></td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setEditPlant(plant); setShowForm(true); }}><Edit size={14} /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(plant.id)}>{plant.status === 1 ? '下架' : '上架'}</Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(plant.id)}><Trash2 size={14} className="text-rose-400" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const PlantForm = ({ plant, onSave, onCancel }: { plant?: any; onSave: (data: any) => void; onCancel: () => void }) => {
  const [form, setForm] = useState({
    name: plant?.name || '', scientificName: plant?.scientificName || '', category: plant?.category || '室内观叶',
    stock: plant?.stock || 0, adoptionCondition: plant?.adoptionCondition || '', description: plant?.description || '',
    coverImage: plant?.coverImage || '', status: plant?.status ?? 1,
  });
  return (
    <div className="p-6 border-b border-slate-100 bg-slate-50">
      <h3 className="text-sm font-bold text-slate-700 mb-4">{plant ? '编辑绿植' : '新增绿植'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="绿植名称" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input value={form.scientificName} onChange={e => setForm({ ...form, scientificName: e.target.value })} placeholder="学名" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm">
          <option>室内观叶</option><option>多肉植物</option><option>空气净化</option><option>花卉盆栽</option>
        </select>
        <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: Number(e.target.value) })} placeholder="库存" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input value={form.adoptionCondition} onChange={e => setForm({ ...form, adoptionCondition: e.target.value })} placeholder="领养条件" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <select value={form.status} onChange={e => setForm({ ...form, status: Number(e.target.value) })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm">
          <option value={1}>上架</option><option value={0}>下架</option>
        </select>
        <div className="col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">封面图片</label>
          <ImageUpload value={form.coverImage} onChange={(url) => setForm({ ...form, coverImage: url })} dir="plants" />
        </div>
        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="描述" className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm h-20" />
      </div>
      <div className="flex gap-2 mt-4">
        <Button onClick={() => onSave(form)}>保存</Button>
        <Button variant="secondary" onClick={onCancel}>取消</Button>
      </div>
    </div>
  );
};

// ============== Adoption Review Page ==============
const AdoptionReview = () => {
  const [adoptions, setAdoptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const loadAdoptions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminAdoptionApi.list({ status: filter || undefined, pageSize: 100 });
      const records = res.data.data?.records || [];
      // 获取植物图片
      const plantIds = [...new Set(records.map((a: any) => a.plantId).filter(Boolean))] as number[];
      const plantMap: Record<number, string> = {};
      await Promise.all(plantIds.map(async (id: number) => {
        try {
          const plantRes = await adminPlantApi.list({ pageSize: 100 });
          const plants = plantRes.data.data?.records || [];
          const plant = plants.find((p: any) => p.id === id);
          if (plant?.coverImage) plantMap[id] = plant.coverImage;
        } catch {}
      }));
      const enrichedRecords = records.map((a: any) => ({
        ...a,
        plantImage: plantMap[a.plantId] || null,
      }));
      setAdoptions(enrichedRecords);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { loadAdoptions(); }, [loadAdoptions]);

  const handleApprove = async (id: number) => {
    try { await adminAdoptionApi.approve(id); loadAdoptions(); } catch (err) { console.error(err); }
  };

  const handleReject = async (id: number) => {
    const reason = prompt('请输入驳回原因：');
    if (!reason) return;
    try { await adminAdoptionApi.reject(id, reason); loadAdoptions(); } catch (err) { console.error(err); }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, 'warning' | 'success' | 'error'> = { '待审核': 'warning', '已通过': 'success', '已驳回': 'error' };
    return <Badge type={map[status] || 'default'}>{status}</Badge>;
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100 flex items-center gap-4">
        <h3 className="text-sm font-bold text-slate-700">领养申请列表</h3>
        <div className="flex gap-2 ml-auto">
          {['', '待审核', '已通过', '已驳回'].map(s => (
            <Button key={s} variant={filter === s ? 'primary' : 'secondary'} size="sm" onClick={() => setFilter(s)}>
              {s || '全部'}
            </Button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">申请单号</th><th className="px-6 py-4">申请人</th><th className="px-6 py-4">绿植</th><th className="px-6 py-4">申请日期</th><th className="px-6 py-4">理由</th><th className="px-6 py-4">状态</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            ) : adoptions.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">暂无数据</td></tr>
            ) : adoptions.map(a => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-mono text-[10px]">{a.orderNo}</td>
                <td className="px-6 py-4">{a.userName}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {a.plantImage ? (
                      <img src={a.plantImage} className="w-8 h-8 rounded-lg object-cover" alt={a.plantName} />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                        <Sprout size={14} />
                      </div>
                    )}
                    <span>{a.plantName}</span>
                  </div>
                </td>
                <td className="px-6 py-4">{a.applyDate}</td>
                <td className="px-6 py-4 max-w-[200px] truncate">{a.reason}</td>
                <td className="px-6 py-4">{statusBadge(a.status)}</td>
                <td className="px-6 py-4 text-right">
                  {a.status === '待审核' && (
                    <div className="flex justify-end gap-1">
                      <Button variant="primary" size="sm" icon={Check} onClick={() => handleApprove(a.id)}>通过</Button>
                      <Button variant="danger" size="sm" icon={X} onClick={() => handleReject(a.id)}>驳回</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ============== Activity Management Page ==============
const ActivityManagement = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editActivity, setEditActivity] = useState<any>(null);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const res = await adminActivityApi.list({ pageSize: 100 });
      setActivities(res.data.data?.records || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadActivities(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该活动？')) return;
    try { await adminActivityApi.delete(id); loadActivities(); } catch (err) { console.error(err); }
  };

  const statusMap: Record<string, { label: string; type: 'success' | 'warning' | 'error' | 'default' }> = {
    '开放': { label: '报名中', type: 'success' },
    '关闭': { label: '已结束', type: 'default' },
    '取消': { label: '已取消', type: 'error' },
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">活动列表</h3>
        <Button icon={Plus} onClick={() => { setEditActivity(null); setShowForm(true); }}>发布新活动</Button>
      </div>

      {showForm && <ActivityForm activity={editActivity} onSave={async (data) => {
        try {
          if (editActivity) { await adminActivityApi.update(editActivity.id, data); }
          else { await adminActivityApi.create(data); }
          setShowForm(false); setEditActivity(null); loadActivities();
        } catch (err) { console.error(err); }
      }} onCancel={() => { setShowForm(false); setEditActivity(null); }} />}

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {activities.map(act => {
            const cfg = statusMap[act.status] || { label: act.status, type: 'default' as const };
            return (
              <Card key={act.id} className="p-0">
                <div className="aspect-video bg-emerald-50 flex items-center justify-center text-emerald-200 overflow-hidden">
                  {act.coverImage ? (
                    <img src={act.coverImage} className="w-full h-full object-cover" alt={act.title} />
                  ) : (
                    <Calendar size={48} />
                  )}
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-center mb-2">
                    <Badge type={cfg.type}>{cfg.label}</Badge>
                    <span className="text-xs text-slate-400">{act.startTime?.split('T')[0]}</span>
                  </div>
                  <h4 className="font-bold text-slate-800 mb-2">{act.title}</h4>
                  <p className="text-xs text-slate-400 mb-4 line-clamp-2">{act.description}</p>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                    <span>{act.currentParticipants || 0}/{act.maxParticipants || '∞'} 人</span>
                    <div className="flex gap-2">
                      <button className="p-1.5 hover:bg-slate-100 rounded" onClick={() => { setEditActivity(act); setShowForm(true); }}><Edit size={14} /></button>
                      <button className="p-1.5 hover:bg-slate-100 rounded" onClick={() => handleDelete(act.id)}><Trash2 size={14} className="text-rose-400" /></button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ActivityForm = ({ activity, onSave, onCancel }: { activity?: any; onSave: (data: any) => void; onCancel: () => void }) => {
  const [form, setForm] = useState({
    title: activity?.title || '', description: activity?.description || '',
    location: activity?.location || '', organizer: activity?.organizer || '',
    startTime: activity?.startTime?.replace(' ', 'T').substring(0, 16) || '',
    endTime: activity?.endTime?.replace(' ', 'T').substring(0, 16) || '',
    maxParticipants: activity?.maxParticipants || 100, status: activity?.status || '开放',
    coverImage: activity?.coverImage || '',
  });
  return (
    <div className="p-6 border-b border-slate-100 bg-slate-50 mb-6">
      <h3 className="text-sm font-bold text-slate-700 mb-4">{activity ? '编辑活动' : '发布新活动'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="活动标题" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="活动地点" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input value={form.organizer} onChange={e => setForm({ ...form, organizer: e.target.value })} placeholder="组织者" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input type="number" value={form.maxParticipants} onChange={e => setForm({ ...form, maxParticipants: Number(e.target.value) })} placeholder="人数上限" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input type="datetime-local" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input type="datetime-local" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <div className="col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">封面图片</label>
          <ImageUpload value={form.coverImage} onChange={(url) => setForm({ ...form, coverImage: url })} dir="activities" />
        </div>
        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="活动描述" className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm h-20" />
      </div>
      <div className="flex gap-2 mt-4">
        <Button onClick={() => onSave(form)}>发布</Button>
        <Button variant="secondary" onClick={onCancel}>取消</Button>
      </div>
    </div>
  );
};

// ============== User Management Page ==============
const UserManagement = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await adminUserApi.list({ pageSize: 100 });
      setUsers(res.data.data?.records || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleToggleStatus = async (id: number) => {
    try { await adminUserApi.toggleStatus(id); loadUsers(); } catch (err) { console.error(err); }
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">用户列表</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">姓名</th><th className="px-6 py-4">学号</th><th className="px-6 py-4">角色</th><th className="px-6 py-4">积分</th><th className="px-6 py-4">邮箱</th><th className="px-6 py-4">状态</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            ) : users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-semibold text-slate-800">{u.name}</td>
                <td className="px-6 py-4">{u.studentNo}</td>
                <td className="px-6 py-4">{u.role}</td>
                <td className="px-6 py-4">{u.points}</td>
                <td className="px-6 py-4">{u.email}</td>
                <td className="px-6 py-4"><Badge type={u.status === 1 ? 'success' : 'error'}>{u.status === 1 ? '正常' : '禁用'}</Badge></td>
                <td className="px-6 py-4 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(u.id)}>
                    {u.status === 1 ? '禁用' : '启用'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ============== Order Management Page ==============
const OrderManagement = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await adminOrderApi.list({ pageSize: 100 });
      setOrders(res.data.data?.records || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadOrders(); }, []);

  const handleProcess = async (id: number) => {
    try { await adminOrderApi.process(id); loadOrders(); } catch (err) { console.error(err); }
  };

  const handleCancel = async (id: number) => {
    try { await adminOrderApi.cancel(id); loadOrders(); } catch (err) { console.error(err); }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, 'warning' | 'success' | 'error'> = { '待处理': 'warning', '已完成': 'success', '已取消': 'error' };
    return <Badge type={map[status] || 'default'}>{status}</Badge>;
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">兑换订单列表</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">用户</th><th className="px-6 py-4">商品</th><th className="px-6 py-4">积分</th><th className="px-6 py-4">时间</th><th className="px-6 py-4">状态</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            ) : orders.map(o => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">{o.userName}</td>
                <td className="px-6 py-4">{o.productName}</td>
                <td className="px-6 py-4">{o.points}</td>
                <td className="px-6 py-4">{o.exchangeTime?.replace('T', ' ').substring(0, 16)}</td>
                <td className="px-6 py-4">{statusBadge(o.status)}</td>
                <td className="px-6 py-4 text-right">
                  {o.status === '待处理' && (
                    <div className="flex justify-end gap-1">
                      <Button variant="primary" size="sm" onClick={() => handleProcess(o.id)}>完成</Button>
                      <Button variant="danger" size="sm" onClick={() => handleCancel(o.id)}>取消</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ============== Article Management Page ==============
const ArticleManagement = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editArticle, setEditArticle] = useState<any>(null);

  const loadArticles = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminArticleApi.list({ keyword, pageSize: 100 });
      setArticles(res.data.data?.records || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [keyword]);

  useEffect(() => { loadArticles(); }, [loadArticles]);

  const handleToggleStatus = async (id: number) => {
    try { await adminArticleApi.toggleStatus(id); loadArticles(); } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该文章？')) return;
    try { await adminArticleApi.delete(id); loadArticles(); } catch (err) { console.error(err); }
  };

  const handleSave = async (data: any) => {
    try {
      if (editArticle) { await adminArticleApi.update(editArticle.id, data); }
      else { await adminArticleApi.create(data); }
      setShowForm(false); setEditArticle(null); loadArticles();
    } catch (err) { console.error(err); }
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-4 flex-1 min-w-[200px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && loadArticles()}
              placeholder="搜索文章标题..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm" />
          </div>
        </div>
        <Button onClick={() => { setEditArticle(null); setShowForm(true); }} icon={Plus}>新增文章</Button>
      </div>

      {showForm && <ArticleForm article={editArticle} onSave={handleSave} onCancel={() => { setShowForm(false); setEditArticle(null); }} />}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">图片</th><th className="px-6 py-4">标题</th><th className="px-6 py-4">分类</th><th className="px-6 py-4">作者</th><th className="px-6 py-4">浏览量</th><th className="px-6 py-4">状态</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            : articles.length === 0 ? <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">暂无数据</td></tr>
            : articles.map(a => (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  {a.coverImage ? (
                    <img src={a.coverImage} className="w-10 h-10 rounded-lg object-cover" alt={a.title} />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-400"><BookOpen size={16} /></div>
                  )}
                </td>
                <td className="px-6 py-4 font-semibold text-slate-800 max-w-[200px] truncate">{a.title}</td>
                <td className="px-6 py-4">{a.category}</td>
                <td className="px-6 py-4">{a.author}</td>
                <td className="px-6 py-4">{a.views || 0}</td>
                <td className="px-6 py-4"><Badge type={a.status === 1 ? 'success' : 'default'}>{a.status === 1 ? '已发布' : '草稿'}</Badge></td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setEditArticle(a); setShowForm(true); }}><Edit size={14} /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(a.id)}>{a.status === 1 ? '下架' : '发布'}</Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(a.id)}><Trash2 size={14} className="text-rose-400" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const ArticleForm = ({ article, onSave, onCancel }: { article?: any; onSave: (data: any) => void; onCancel: () => void }) => {
  const [form, setForm] = useState({
    title: article?.title || '', category: article?.category || '养护指南',
    author: article?.author || '管理员', content: article?.content || '',
    coverImage: article?.coverImage || '', status: article?.status ?? 1,
  });
  return (
    <div className="p-6 border-b border-slate-100 bg-slate-50">
      <h3 className="text-sm font-bold text-slate-700 mb-4">{article ? '编辑文章' : '新增文章'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="文章标题" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm">
          <option>养护指南</option><option>常见病害</option><option>新手必看</option><option>校园生活</option>
        </select>
        <input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} placeholder="作者" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <select value={form.status} onChange={e => setForm({ ...form, status: Number(e.target.value) })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm">
          <option value={1}>发布</option><option value={0}>草稿</option>
        </select>
        <div className="col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">封面图片</label>
          <ImageUpload value={form.coverImage} onChange={(url) => setForm({ ...form, coverImage: url })} dir="articles" />
        </div>
        <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="文章内容（支持HTML）" className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm h-32" />
      </div>
      <div className="flex gap-2 mt-4">
        <Button onClick={() => onSave(form)}>保存</Button>
        <Button variant="secondary" onClick={onCancel}>取消</Button>
      </div>
    </div>
  );
};

// ============== Product Management Page ==============
const ProductManagement = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await adminProductApi.list({ pageSize: 100 });
      setProducts(res.data.data?.records || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadProducts(); }, []);

  const handleToggleStatus = async (id: number) => {
    try { await adminProductApi.toggleStatus(id); loadProducts(); } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该商品？')) return;
    try { await adminProductApi.delete(id); loadProducts(); } catch (err) { console.error(err); }
  };

  const handleSave = async (data: any) => {
    try {
      if (editProduct) { await adminProductApi.update(editProduct.id, data); }
      else { await adminProductApi.create(data); }
      setShowForm(false); setEditProduct(null); loadProducts();
    } catch (err) { console.error(err); }
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-700">商品列表</h3>
        <Button icon={Plus} onClick={() => { setEditProduct(null); setShowForm(true); }}>新增商品</Button>
      </div>

      {showForm && <ProductForm product={editProduct} onSave={handleSave} onCancel={() => { setShowForm(false); setEditProduct(null); }} />}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">图片</th><th className="px-6 py-4">商品名称</th><th className="px-6 py-4">积分</th><th className="px-6 py-4">库存</th><th className="px-6 py-4">状态</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            : products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  {p.image ? (
                    <img src={p.image} className="w-10 h-10 rounded-lg object-cover" alt={p.name} />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-400"><Package size={16} /></div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-800">{p.name}</p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[200px]">{p.description}</p>
                </td>
                <td className="px-6 py-4 font-bold text-emerald-600">{p.points}</td>
                <td className="px-6 py-4"><span className={p.stock < 10 ? 'text-rose-500 font-bold' : ''}>{p.stock}</span></td>
                <td className="px-6 py-4"><Badge type={p.status === 1 ? 'success' : 'default'}>{p.status === 1 ? '上架' : '下架'}</Badge></td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setEditProduct(p); setShowForm(true); }}><Edit size={14} /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(p.id)}>{p.status === 1 ? '下架' : '上架'}</Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}><Trash2 size={14} className="text-rose-400" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const ProductForm = ({ product, onSave, onCancel }: { product?: any; onSave: (data: any) => void; onCancel: () => void }) => {
  const [form, setForm] = useState({
    name: product?.name || '', description: product?.description || '',
    image: product?.image || '', points: product?.points || 0,
    stock: product?.stock || 0, status: product?.status ?? 1,
  });
  return (
    <div className="p-6 border-b border-slate-100 bg-slate-50">
      <h3 className="text-sm font-bold text-slate-700 mb-4">{product ? '编辑商品' : '新增商品'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="商品名称" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input type="number" value={form.points} onChange={e => setForm({ ...form, points: Number(e.target.value) })} placeholder="所需积分" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: Number(e.target.value) })} placeholder="库存数量" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <select value={form.status} onChange={e => setForm({ ...form, status: Number(e.target.value) })} className="px-3 py-2 border border-slate-200 rounded-lg text-sm">
          <option value={1}>上架</option><option value={0}>下架</option>
        </select>
        <div className="col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">商品图片</label>
          <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} dir="products" />
        </div>
        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="商品描述" className="col-span-2 px-3 py-2 border border-slate-200 rounded-lg text-sm h-20" />
      </div>
      <div className="flex gap-2 mt-4">
        <Button onClick={() => onSave(form)}>保存</Button>
        <Button variant="secondary" onClick={onCancel}>取消</Button>
      </div>
    </div>
  );
};

// ============== Diary Management Page ==============
const DiaryManagement = () => {
  const [diaries, setDiaries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDiaries = async () => {
    try {
      setLoading(true);
      const res = await adminDiaryApi.list({ pageSize: 100 });
      setDiaries(res.data.data?.records || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadDiaries(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该日记？')) return;
    try { await adminDiaryApi.delete(id); loadDiaries(); } catch (err) { console.error(err); }
  };

  return (
    <Card className="p-0 overflow-visible">
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">生长日记列表</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-slate-200">
            <tr><th className="px-6 py-4">用户</th><th className="px-6 py-4">绿植</th><th className="px-6 py-4">内容</th><th className="px-6 py-4">日期</th><th className="px-6 py-4 text-right">操作</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
            ) : diaries.map(d => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">{d.userName}</td>
                <td className="px-6 py-4">{d.plantName}</td>
                <td className="px-6 py-4 max-w-[300px] truncate">{d.content}</td>
                <td className="px-6 py-4">{d.diaryDate}</td>
                <td className="px-6 py-4 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(d.id)}>
                    <Trash2 size={14} className="text-rose-400" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

// ============== Admin Login Component ==============
const AdminLogin = ({ onLogin }: { onLogin: (token: string) => void }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminAuthApi.login(username, password);
      const { token } = res.data.data;
      localStorage.setItem('adminToken', token);
      onLogin(token);
    } catch (err: any) {
      setError(err.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-10 w-full max-w-md border border-white/20">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-xl shadow-emerald-500/30 rotate-3 hover:rotate-0 transition-transform duration-500">
            <Sprout size={36} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">绿植管理系统</h1>
          <p className="text-sm text-slate-400 mt-2">广州软件学院绿植领养与养护</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-50 text-rose-600 text-xs rounded-xl border border-rose-100 flex items-center gap-2">
            <X size={14} /> {error}
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">管理员账号</label>
            <input value={username} onChange={e => setUsername(e.target.value)} placeholder="请输入账号"
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">密码</label>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="请输入密码"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
          </div>
          <button onClick={handleLogin} disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold text-sm rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/30 active:scale-[0.98]">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                登录中...
              </span>
            ) : '登录系统'}
          </button>
        </div>

        <p className="text-center text-[10px] text-slate-300 mt-8 font-bold uppercase tracking-widest">
          GZIST Plant Management System
        </p>
      </div>
    </div>
  );
};

// ============== Main Dashboard Component ==============
export default function AdminDashboard() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem('adminToken'));
  const [adminInfo, setAdminInfo] = useState<any>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', avatar: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // 加载管理员信息
  useEffect(() => {
    if (adminToken) {
      adminAuthApi.getInfo().then(res => {
        setAdminInfo(res.data.data);
      }).catch(() => {});
    }
  }, [adminToken]);

  const handleSaveProfile = async () => {
    try {
      const res = await adminAuthApi.updateProfile(profileForm);
      setAdminInfo(res.data.data);
      setShowProfile(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || '保存失败');
    }
  };

  const openProfile = () => {
    setProfileForm({
      name: adminInfo?.name || '',
      phone: adminInfo?.phone || '',
      avatar: adminInfo?.avatar || '',
    });
    setShowPassword(false);
    setPwdForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setShowProfile(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert('请选择图片文件');
    if (file.size > 5 * 1024 * 1024) return alert('文件大小不能超过5MB');
    setUploadingAvatar(true);
    try {
      const res = await uploadApi.upload(file, 'avatars');
      setProfileForm(prev => ({ ...prev, avatar: res.data.data }));
    } catch { alert('头像上传失败'); }
    finally { setUploadingAvatar(false); }
  };

  const handleChangePassword = async () => {
    if (!pwdForm.oldPassword || !pwdForm.newPassword) return alert('请填写完整');
    if (pwdForm.newPassword !== pwdForm.confirmPassword) return alert('两次输入的密码不一致');
    if (pwdForm.newPassword.length < 6) return alert('新密码至少6位');
    try {
      await adminAuthApi.changePassword(pwdForm.oldPassword, pwdForm.newPassword);
      alert('密码修改成功');
      setShowPassword(false);
      setPwdForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      alert(err?.response?.data?.message || '修改失败');
    }
  };

  // 如果没有 admin token，显示登录页面
  if (!adminToken) {
    return <AdminLogin onLogin={(token) => setAdminToken(token)} />;
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setAdminToken(null);
  };

  const getPageTitle = (page: Page) => {
    const titles: Record<Page, string> = {
      'dashboard': '首页数据看板',
      'plant-list': '绿植信息管理',
      'article-list': '文章管理',
      'adoption-review': '领养申请审核',
      'activity': '校园活动管理',
      'user-management': '用户管理',
      'order-management': '积分兑换管理',
      'product-management': '商品管理',
      'diary-management': '生长日记管理',
    };
    return titles[page] || '管理系统';
  };

  return (
    <div className="flex min-h-screen bg-[#f1f5f9] font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="bg-white w-[260px] flex flex-col sticky top-0 h-screen border-r border-slate-100 shadow-sm">
        {/* Logo */}
        <div className="h-[72px] flex items-center px-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Sprout size={20} />
            </div>
            <div>
              <span className="font-bold text-slate-800 text-xs block">绿植管理系统</span>
              <span className="text-[9px] text-slate-400 font-medium">Plant Management</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="px-3 mb-2 text-[9px] font-bold text-slate-300 uppercase tracking-[0.15em]">核心功能</div>
          <SidebarItem icon={LayoutDashboard} label="数据看板" active={currentPage === 'dashboard'} onClick={() => setCurrentPage('dashboard')} />
          <SidebarItem icon={Sprout} label="绿植管理" active={currentPage === 'plant-list'} onClick={() => setCurrentPage('plant-list')} />
          <SidebarItem icon={FileCheck} label="领养审核" active={currentPage === 'adoption-review'} onClick={() => setCurrentPage('adoption-review')} />

          <div className="px-3 mt-5 mb-2 text-[9px] font-bold text-slate-300 uppercase tracking-[0.15em]">内容管理</div>
          <SidebarItem icon={BookOpen} label="文章管理" active={currentPage === 'article-list'} onClick={() => setCurrentPage('article-list')} />
          <SidebarItem icon={Calendar} label="活动管理" active={currentPage === 'activity'} onClick={() => setCurrentPage('activity')} />
          <SidebarItem icon={Eye} label="日记管理" active={currentPage === 'diary-management'} onClick={() => setCurrentPage('diary-management')} />

          <div className="px-3 mt-5 mb-2 text-[9px] font-bold text-slate-300 uppercase tracking-[0.15em]">系统管理</div>
          <SidebarItem icon={Users} label="用户管理" active={currentPage === 'user-management'} onClick={() => setCurrentPage('user-management')} />
          <SidebarItem icon={ShoppingBag} label="兑换管理" active={currentPage === 'order-management'} onClick={() => setCurrentPage('order-management')} />
          <SidebarItem icon={Package} label="商品管理" active={currentPage === 'product-management'} onClick={() => setCurrentPage('product-management')} />
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-slate-100">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
            <LogOut size={16} />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-[72px] bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-slate-700">
              {getPageTitle(currentPage)}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl">
              <span className="text-xs text-slate-400">
                {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
              </span>
            </div>
            <button onClick={openProfile} className="flex items-center gap-2 hover:bg-slate-50 rounded-xl px-3 py-1.5 transition-colors cursor-pointer">
              {adminInfo?.avatar ? (
                <img src={adminInfo.avatar} className="w-9 h-9 rounded-xl object-cover shadow-sm" alt="头像" />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  {adminInfo?.name?.charAt(0) || '管'}
                </div>
              )}
              <span className="text-xs font-bold text-slate-600 hidden md:block">{adminInfo?.name || '管理员'}</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="p-8 pb-12 flex-1 overflow-y-auto">
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'plant-list' && <PlantList />}
          {currentPage === 'article-list' && <ArticleManagement />}
          {currentPage === 'adoption-review' && <AdoptionReview />}
          {currentPage === 'activity' && <ActivityManagement />}
          {currentPage === 'user-management' && <UserManagement />}
          {currentPage === 'order-management' && <OrderManagement />}
          {currentPage === 'product-management' && <ProductManagement />}
          {currentPage === 'diary-management' && <DiaryManagement />}
        </div>
      </main>

      {/* Admin Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex items-center justify-center">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white rounded-t-3xl px-8 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-slate-800">{showPassword ? '修改密码' : '编辑资料'}</h3>
              <button onClick={() => setShowProfile(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={18} /></button>
            </div>

            <div className="p-8">
              {!showPassword ? (
                <>
                  {/* Avatar Upload */}
                  <div className="flex flex-col items-center mb-6">
                    <div className="relative group mb-3">
                      {profileForm.avatar ? (
                        <img src={profileForm.avatar} className="w-24 h-24 rounded-2xl object-cover border-4 border-emerald-100" alt="头像" />
                      ) : (
                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold">
                          {profileForm.name?.charAt(0) || '管'}
                        </div>
                      )}
                      <label className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        {uploadingAvatar ? (
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera size={24} className="text-white" />
                        )}
                        <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                      </label>
                    </div>
                    <p className="text-[10px] text-slate-400">点击图片更换头像</p>
                  </div>

                  {/* Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">姓名</label>
                      <input value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                        placeholder="管理员姓名" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">手机号</label>
                      <input value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="手机号码" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
                    </div>
                    <button onClick={handleSaveProfile} className="w-full py-3 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/30 active:scale-[0.98]">
                      保存修改
                    </button>
                    <button onClick={() => setShowPassword(true)} className="w-full py-3 bg-slate-100 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                      <Lock size={14} />
                      修改密码
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Password Change Form */}
                  <div className="flex flex-col items-center mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white mb-3">
                      <Lock size={32} />
                    </div>
                    <p className="text-sm font-bold text-slate-700">修改登录密码</p>
                    <p className="text-[10px] text-slate-400 mt-1">请先输入旧密码，再设置新密码</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">当前密码</label>
                      <input value={pwdForm.oldPassword} onChange={e => setPwdForm({ ...pwdForm, oldPassword: e.target.value })}
                        type="password" placeholder="请输入当前密码" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">新密码</label>
                      <input value={pwdForm.newPassword} onChange={e => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                        type="password" placeholder="请输入新密码（至少6位）" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">确认新密码</label>
                      <input value={pwdForm.confirmPassword} onChange={e => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                        type="password" placeholder="请再次输入新密码" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all" />
                    </div>
                    <button onClick={handleChangePassword} className="w-full py-3 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/30 active:scale-[0.98]">
                      确认修改
                    </button>
                    <button onClick={() => setShowPassword(false)} className="w-full py-3 bg-slate-100 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-200 transition-all">
                      返回编辑资料
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
