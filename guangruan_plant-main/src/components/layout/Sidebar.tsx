import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import {
  LayoutDashboard, Sprout, FileCheck, BookOpen,
  Calendar, Camera, Users, ShoppingBag, LogOut, Shield, Settings, X,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { ImageUpload } from '../ui/ImageUpload';
import { authApi } from '../../api/auth';

type PageKey = 'dashboard' | 'plants' | 'adoptions' | 'articles' | 'activities' | 'diaries' | 'users' | 'points' | 'security';

const navItems: { key: PageKey; icon: any; labelKey: string; sectionKey: string }[] = [
  { key: 'dashboard', icon: LayoutDashboard, labelKey: 'sidebar.navDashboard', sectionKey: 'sidebar.sectionCore' },
  { key: 'plants', icon: Sprout, labelKey: 'sidebar.navPlants', sectionKey: 'sidebar.sectionCore' },
  { key: 'adoptions', icon: FileCheck, labelKey: 'sidebar.navAdoptions', sectionKey: 'sidebar.sectionCore' },
  { key: 'articles', icon: BookOpen, labelKey: 'sidebar.navArticles', sectionKey: 'sidebar.sectionContent' },
  { key: 'activities', icon: Calendar, labelKey: 'sidebar.navActivities', sectionKey: 'sidebar.sectionContent' },
  { key: 'diaries', icon: Camera, labelKey: 'sidebar.navDiaries', sectionKey: 'sidebar.sectionContent' },
  { key: 'users', icon: Users, labelKey: 'sidebar.navUsers', sectionKey: 'sidebar.sectionConfig' },
  { key: 'points', icon: ShoppingBag, labelKey: 'sidebar.navPoints', sectionKey: 'sidebar.sectionConfig' },
  { key: 'security', icon: Shield, labelKey: 'sidebar.navSecurity', sectionKey: 'sidebar.sectionConfig' },
];

export function Sidebar({ current, onNavigate }: { current: PageKey; onNavigate: (k: PageKey) => void }) {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const profileOpen = useAppStore((s) => s.profileOpen);
  const closeProfile = useAppStore((s) => s.closeProfile);
  const { adminName, logout, adminAvatar } = useAuthStore();
  const { t } = useTranslation();
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', avatar: '' });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  const openProfileModal = async () => {
    try {
      const res = await authApi.getInfo();
      const admin = res.data.data;
      setProfileForm({ name: admin?.name || '', phone: admin?.phone || '', avatar: admin?.avatar || '' });
    } catch {}
    setPasswordForm({ oldPassword: '', newPassword: '' });
    setProfileMsg('');
    setPasswordMsg('');
    setActiveTab('profile');
    useAppStore.getState().openProfile();
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setProfileMsg('');
    try {
      await authApi.updateProfile(profileForm);
      setProfileMsg('保存成功');
      const infoRes = await authApi.getInfo();
      const data = infoRes.data.data;
      useAuthStore.setState({ adminName: data?.name || adminName, adminAvatar: data?.avatar || '' });
    } catch (err: any) {
      setProfileMsg(err.response?.data?.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setSaving(true);
    setPasswordMsg('');
    try {
      await authApi.changePassword(passwordForm.oldPassword, passwordForm.newPassword);
      setPasswordMsg('密码修改成功');
      setPasswordForm({ oldPassword: '', newPassword: '' });
    } catch (err: any) {
      setPasswordMsg(err.response?.data?.message || '修改失败');
    } finally {
      setSaving(false);
    }
  };

  const sections = [...new Set(navItems.map((i) => i.sectionKey))];

  return (
    <aside className={cn("bg-white border-r border-border transition-all duration-300 flex flex-col z-40 sticky top-0 h-screen", sidebarOpen ? "w-64" : "w-16")}>
      <div className="h-16 flex items-center px-6 border-b border-border overflow-hidden text-primary shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"><Sprout size={18} /></div>
          {sidebarOpen && <span className="font-bold text-primary-dark text-[11px] uppercase tracking-wider whitespace-nowrap">{t('common.shortName')}</span>}
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-6 custom-scrollbar">
        {sections.map((sectionKey) => (
          <div key={sectionKey}>
            <div className={cn("px-6 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest", !sidebarOpen && "hidden")}>{t(sectionKey)}</div>
            <div className="mb-6">
              {navItems.filter((i) => i.sectionKey === sectionKey).map((item) => (
                <button key={item.key} onClick={() => onNavigate(item.key)}
                  className={cn("w-full flex items-center gap-3 px-6 py-2.5 text-xs font-medium transition-all border-r-4",
                    current === item.key ? "bg-primary-light text-primary-dark border-primary" : "text-slate-500 hover:bg-primary-faint border-transparent hover:text-primary")}>
                  <item.icon size={16} className={current === item.key ? "text-primary-dark" : "text-slate-400"} />
                  <span>{t(item.labelKey)}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-4 border-t border-border bg-border-light">
        <div className="flex items-center gap-3">
          {adminAvatar ? (
            <img src={adminAvatar} className="w-8 h-8 rounded-full object-cover shrink-0" alt="头像" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center text-primary-dark font-bold text-xs shrink-0">管</div>
          )}
          {sidebarOpen && <div className="flex flex-col min-w-0"><span className="text-xs font-bold text-slate-700 truncate">{adminName}</span><span className="text-[10px] text-slate-400 uppercase truncate">{t('sidebar.adminLabel')}</span></div>}
        </div>
        <button onClick={openProfileModal}
          className={cn("mt-3 w-full flex items-center gap-3 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-primary transition-all", !sidebarOpen && "justify-center px-0")}>
          <Settings size={14} />{sidebarOpen && <span>{t('sidebar.profile')}</span>}
        </button>
        <button onClick={logout}
          className={cn("mt-2 w-full flex items-center gap-3 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-all", !sidebarOpen && "justify-center px-0")}>
          <LogOut size={14} />{sidebarOpen && <span>{t('sidebar.logout')}</span>}
        </button>
      </div>

      {/* Profile Edit Modal */}
      {profileOpen && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center" onClick={closeProfile}>
          <div className="bg-white rounded-2xl w-full max-w-md mx-4 shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">{t('sidebar.profile')}</h3>
              <button onClick={closeProfile} className="p-1 text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100">
              <button onClick={() => setActiveTab('profile')} className={cn("flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-colors", activeTab === 'profile' ? "text-primary border-b-2 border-primary" : "text-slate-400")}>{t('sidebar.profileEdit')}</button>
              <button onClick={() => setActiveTab('password')} className={cn("flex-1 py-3 text-xs font-bold uppercase tracking-widest transition-colors", activeTab === 'password' ? "text-primary border-b-2 border-primary" : "text-slate-400")}>{t('sidebar.changePassword')}</button>
            </div>

            <div className="px-6 py-5">
              {activeTab === 'profile' ? (
                <div className="space-y-4">
                  <div className="flex justify-center">
                    <ImageUpload value={profileForm.avatar} onChange={(url) => setProfileForm({ ...profileForm, avatar: url })} dir="avatars" placeholder={t('profile.uploadAvatar')} className="w-24" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t('profile.name')}</label>
                    <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t('profile.phone')}</label>
                    <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  </div>
                  {profileMsg && <p className={cn("text-xs text-center", profileMsg.includes(t('common.success')) ? 'text-emerald-500' : 'text-rose-500')}>{profileMsg}</p>}
                  <button onClick={handleSaveProfile} disabled={saving} className="w-full py-2.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50">
                    {saving ? t('common.saving') : t('common.save')}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t('profile.oldPassword')}</label>
                    <input type="password" value={passwordForm.oldPassword} onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t('profile.newPassword')}</label>
                    <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  </div>
                  {passwordMsg && <p className={cn("text-xs text-center", passwordMsg.includes(t('common.success')) ? 'text-emerald-500' : 'text-rose-500')}>{passwordMsg}</p>}
                  <button onClick={handleChangePassword} disabled={saving} className="w-full py-2.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50">
                    {saving ? t('common.saving') : t('sidebar.changePassword')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
