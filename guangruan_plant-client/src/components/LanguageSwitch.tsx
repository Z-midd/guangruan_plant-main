import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LANGS = [
  { code: 'zh-CN', label: '中文' },
  { code: 'en-US', label: 'EN' },
];

export const LanguageSwitch: React.FC = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const currentIndex = LANGS.findIndex((l) => l.code === i18n.language);
    const nextIndex = (currentIndex + 1) % LANGS.length;
    const nextLang = LANGS[nextIndex].code;
    i18n.changeLanguage(nextLang);
    localStorage.setItem('i18nextLng', nextLang);
  };

  const currentLang = LANGS.find((l) => l.code === i18n.language) || LANGS[0];

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full shadow-sm border border-slate-100 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 transition-all text-[10px] font-bold"
    >
      <Globe size={14} />
      <span>{currentLang.label}</span>
    </button>
  );
};
