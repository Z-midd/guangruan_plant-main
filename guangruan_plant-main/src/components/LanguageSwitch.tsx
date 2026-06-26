import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { cn } from '../utils/cn';

export function LanguageSwitch() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('en') ? 'en-US' : 'zh-CN';

  const toggle = () => {
    const next = currentLang === 'zh-CN' ? 'en-US' : 'zh-CN';
    i18n.changeLanguage(next);
    localStorage.setItem('i18n_lang', next);
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        'flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all',
        'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 border border-transparent hover:border-emerald-200',
      )}
      title={currentLang === 'zh-CN' ? 'Switch to English' : '切换到中文'}
    >
      <Globe size={14} />
      <span>{currentLang === 'zh-CN' ? 'EN' : '中文'}</span>
    </button>
  );
}
