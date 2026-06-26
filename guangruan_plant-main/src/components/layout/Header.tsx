import { useTranslation } from 'react-i18next';
import { today } from '../../utils/format';
import { LanguageSwitch } from '../LanguageSwitch';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';

const titleKeys: Record<string, string> = {
  dashboard: 'header.pageTitle',
  plants: 'header.pagePlants',
  articles: 'header.pageArticles',
  adoptions: 'header.pageAdoptions',
  activities: 'header.pageActivities',
  diaries: 'header.pageDiaries',
  users: 'header.pageUsers',
  points: 'header.pagePoints',
  security: 'security.title',
};

export function Header({ page, adminName }: { page: string; adminName: string }) {
  const { t } = useTranslation();
  const adminAvatar = useAuthStore((s) => s.adminAvatar);
  const openProfile = useAppStore((s) => s.openProfile);

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-8 sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-2">
        <h1 className="text-sm font-medium text-slate-500">
          {t('common.appName')} / <span className="text-primary font-bold">{t(titleKeys[page] || page)}</span>
        </h1>
      </div>
      <div className="flex items-center gap-6">
        <LanguageSwitch />
        <div className="hidden md:flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <span>{today()}</span>
        </div>
        <button onClick={openProfile} className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
          {adminAvatar ? (
            <img src={adminAvatar} className="w-8 h-8 rounded-full object-cover border border-slate-200" alt="头像" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-light border border-primary/20 flex items-center justify-center text-primary-dark font-bold text-xs">管</div>
          )}
          <span className="text-xs font-bold text-slate-700 hidden sm:block">{adminName}</span>
        </button>
      </div>
    </header>
  );
}
