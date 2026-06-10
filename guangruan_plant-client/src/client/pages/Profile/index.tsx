import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Settings, ChevronRight, Package, Heart, Calendar, LogOut, Award, Clock, X, Camera, Bell } from 'lucide-react';
import { adoptionApi, diaryApi, profileApi, plantApi, uploadApi } from '../../../api';
import { useAuthStore } from '../../../store/useAuthStore';
import { Link, useNavigate } from 'react-router-dom';

const MenuItem = ({ icon: Icon, label, extra, to }: { icon: any, label: string, extra?: string, to?: string }) => (
  <Link to={to || '#'} className="flex items-center justify-between py-4 group active:bg-slate-50 transition-colors px-2 rounded-xl">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 group-hover:bg-emerald-50 transition-all">
        <Icon size={20} />
      </div>
      <span className="text-sm font-bold text-slate-700 tracking-tight">{label}</span>
    </div>
    <div className="flex items-center gap-2">
      {extra && <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{extra}</span>}
      <ChevronRight size={16} className="text-slate-300" />
    </div>
  </Link>
);

export const Profile = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [adoptions, setAdoptions] = useState<any[]>([]);
  const [diaryCount, setDiaryCount] = useState(0);
  const [adoptionCount, setAdoptionCount] = useState(0);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', avatar: '' });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setLoadingRecords(true);
        const [adoptRes, diaryRes] = await Promise.all([
          adoptionApi.myList({ pageSize: 20 }).catch(() => ({ data: { data: { records: [] } } })),
          diaryApi.myList({ pageSize: 20 }).catch(() => ({ data: { data: { records: [], total: 0 } } })),
        ]);
        const adoptRecords = adoptRes.data.data?.records || adoptRes.data.data || [];
        const diaryRecords = diaryRes.data.data?.records || diaryRes.data.data || [];
        const diaryTotal = diaryRes.data.data?.total ?? diaryRecords.length;

        // 获取植物图片
        const plantIds = [...new Set(adoptRecords.map((a: any) => a.plantId).filter(Boolean))] as number[];
        const plantMap: Record<number, string> = {};
        await Promise.all(plantIds.map(async (id: number) => {
          try {
            const plantRes = await plantApi.getById(id);
            const plant = plantRes.data.data;
            if (plant?.coverImage) plantMap[id] = plant.coverImage;
          } catch {}
        }));
        const enrichedRecords = adoptRecords.map((a: any) => ({
          ...a,
          plantImage: plantMap[a.plantId] || null,
        }));

        setAdoptions(enrichedRecords);
        setAdoptionCount(adoptRecords.length);
        setDiaryCount(diaryTotal);
      } catch (err) {
        console.error('Failed to fetch profile records:', err);
      } finally {
        setLoadingRecords(false);
      }
    };
    fetchRecords();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openSettings = () => {
    setEditForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', avatar: user?.avatar || '' });
    setShowSettings(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert('请选择图片文件');
    if (file.size > 5 * 1024 * 1024) return alert('文件大小不能超过5MB');

    setUploadingAvatar(true);
    try {
      const res = await uploadApi.upload(file, 'avatars');
      const url = res.data.data;
      setEditForm(prev => ({ ...prev, avatar: url }));
    } catch (err) {
      alert('头像上传失败');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await profileApi.update(editForm);
      const { refreshProfile } = useAuthStore.getState();
      await refreshProfile();
      setShowSettings(false);
    } catch (err) {
      console.error(err);
      alert('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const displayName = user?.name || '';
  const userPoints = user?.points ?? 0;
  const avatarUrl = user?.avatar;
  const initials = displayName.charAt(0) || '?';

  const getAdoptionStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      'approved': '养护中',
      '已通过': '养护中',
      'pending': '审核中',
      '待审核': '审核中',
      'rejected': '已拒绝',
      '已驳回': '已拒绝',
      'returned': '已归还',
    };
    const label = map[status] || status;
    const colorClass = status === 'approved' ? 'bg-emerald-500' : 'bg-orange-500';
    return (
      <span className={`px-2 py-0.5 rounded text-[8px] font-bold text-white uppercase tracking-widest ${colorClass}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] animate-in fade-in duration-500">
      {/* Upper Profile Section */}
      <div className="bg-white px-6 pt-12 pb-8 rounded-b-[40px] shadow-sm border-b border-slate-100">
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              {avatarUrl ? (
                <img src={avatarUrl} className="w-16 h-16 rounded-2xl object-cover border-4 border-emerald-50" alt="Avatar" />
              ) : (
                <div className="w-16 h-16 rounded-2xl border-4 border-emerald-50 bg-emerald-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-emerald-600">{initials}</span>
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-2 border-white rounded-lg flex items-center justify-center text-white scale-75">
                <Award size={12} />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">{displayName || '用户'}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${
                  user?.role === '志愿者' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {user?.role === '志愿者' ? '🌱 志愿者' : '校园领养人'}
                </span>
                {user?.role === '志愿者' && (
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded text-[8px] font-bold uppercase tracking-widest">
                    积分翻倍
                  </span>
                )}
              </div>
            </div>
          </div>
          <button onClick={openSettings} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-600">
            <Settings size={20} />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: '我的积分', value: userPoints, color: 'text-orange-500' },
            { label: '领养植物', value: adoptionCount, color: 'text-emerald-500' },
            { label: '生长日记', value: diaryCount, color: 'text-blue-500' },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className={stat.color + " text-lg font-bold"}>{String(stat.value)}</span>
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-6 mt-8 space-y-8 pb-12">
        {/* Adoption Status Summary */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-50 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">我的领养动态</h3>
            <Link to="/adoption-records" className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">查看全部</Link>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar py-2">
            {loadingRecords ? (
              <div className="flex justify-center w-full py-8">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : adoptions.length === 0 ? (
              <div className="text-center w-full py-6 text-slate-400">
                <p className="text-[10px] font-bold uppercase tracking-widest">暂无领养记录</p>
              </div>
            ) : (
              adoptions.map((record: any) => (
                <div key={record.id} className="flex-shrink-0 w-32 space-y-2">
                  <div className="relative aspect-square rounded-2xl overflow-hidden shadow-sm">
                    {record.plantImage ? (
                      <img src={record.plantImage} className="w-full h-full object-cover" alt={record.plantName} />
                    ) : (
                      <div className="w-full h-full bg-emerald-100 flex items-center justify-center">
                        <span className="text-3xl">🌿</span>
                      </div>
                    )}
                    <div className={`absolute inset-0 bg-black/20 flex items-center justify-center`}>
                      {getAdoptionStatusBadge(record.status)}
                    </div>
                  </div>
                  <h4 className="text-[10px] font-bold text-slate-700 text-center uppercase tracking-wider truncate">{record.plantName}</h4>
                </div>
              ))
            )}
            <Link to="/plants" className="flex-shrink-0 w-32 aspect-square rounded-2xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center gap-2 text-slate-300 active:bg-slate-50 transition-colors">
              <Package size={20} />
              <span className="text-[8px] font-bold uppercase tracking-widest text-center">去领养<br/>新绿植</span>
            </Link>
          </div>
        </div>

        {/* Menu Group */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-50 space-y-2">
           <MenuItem icon={Bell} label="消息通知" to="/notifications" />
           <MenuItem icon={Package} label="生长日记库" extra={`${diaryCount} 篇记录`} to="/diaries" />
           <MenuItem icon={Clock} label="积分兑换记录" to="/orders" />
           <MenuItem icon={Heart} label="我的领养记录" extra={`${adoptionCount} 条记录`} to="/adoption-records" />
        </div>

        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-50 space-y-2">
           <button onClick={handleLogout} className="w-full text-left">
            <MenuItem icon={LogOut} label="退出系统" />
           </button>
        </div>

        <p className="text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest leading-loose pt-4">
          GZIST PLANT CLIENT EDITORIAL v1.0<br/>&copy; 2024 DESIGN BY AI AGENT
        </p>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 z-[150] flex items-end justify-center">
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} className="bg-white rounded-t-[32px] w-full max-w-md max-h-[85vh] overflow-y-auto p-6 pt-4">
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-white pt-1">
              <h3 className="font-bold text-slate-800">编辑个人资料</h3>
              <button onClick={() => setShowSettings(false)} className="p-1 text-slate-400"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              {/* 头像上传 */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  {editForm.avatar ? (
                    <img src={editForm.avatar} className="w-20 h-20 rounded-full object-cover border-4 border-emerald-100" alt="头像" />
                  ) : (
                    <div className="w-20 h-20 rounded-full border-4 border-emerald-100 bg-emerald-50 flex items-center justify-center">
                      <span className="text-2xl font-bold text-emerald-600">{(editForm.name || '?').charAt(0)}</span>
                    </div>
                  )}
                  <label className="absolute bottom-0 right-0 w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-emerald-600 transition-colors shadow-lg">
                    <Camera size={14} />
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>
                {uploadingAvatar && <p className="text-xs text-emerald-500">上传中...</p>}
                <p className="text-[10px] text-slate-400">点击相机图标更换头像</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">姓名</label>
                <input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} placeholder="姓名"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">邮箱</label>
                <input value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} placeholder="邮箱"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-1">手机号</label>
                <input value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} placeholder="手机号"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500" />
              </div>
              <button onClick={handleSaveProfile} disabled={saving}
                className="w-full py-3 bg-emerald-500 text-white font-bold text-sm rounded-xl disabled:opacity-50 hover:bg-emerald-600 transition-colors">
                {saving ? '保存中...' : '保存修改'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
