import React, { useState } from 'react';
import { Sprout, Mail, Lock, ArrowRight, Loader2, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTranslation } from 'react-i18next';

export const Login = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});

  const toggleLanguage = () => {
    const newLang = i18n.language === 'zh-CN' ? 'en-US' : 'zh-CN';
    i18n.changeLanguage(newLang);
    localStorage.setItem('i18n_lang', newLang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: { username?: string; password?: string } = {};
    if (!username.trim()) errors.username = t('login.usernameRequired');
    if (!password) errors.password = t('login.passwordRequired');

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    setError('');

    try {
      await useAuthStore.getState().login(username, password);
      navigate('/home');
    } catch (err: any) {
      setError(err.response?.data?.message || t('login.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col px-8 pt-20 pb-12 animate-in fade-in duration-700">
      {/* Language Toggle */}
      <div className="flex justify-end mb-4">
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
        >
          <Globe size={14} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            {i18n.language === 'zh-CN' ? '中文' : 'English'}
          </span>
        </button>
      </div>

      <div className="space-y-2 mb-12">
        <div className="w-16 h-16 bg-emerald-500 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-emerald-100 mb-6">
          <Sprout size={32} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t('login.welcomeBack')}</h1>
        <p className="text-sm font-medium text-slate-400">{t('login.subtitle')}</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
          <p className="text-xs font-medium text-rose-500">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="relative group">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder={t('login.usernamePlaceholder')}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setFieldErrors((prev) => ({ ...prev, username: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.username ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.username && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.username}</p>
            )}
          </div>

          <div className="relative group">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="password"
              placeholder={t('login.passwordPlaceholder')}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.password ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.password && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.password}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          className="text-xs font-bold text-slate-400 uppercase tracking-widest text-right block w-full"
        >
          {t('login.forgotPassword')}
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl flex items-center justify-center gap-2 group hover:bg-slate-800 transition-all shadow-xl shadow-slate-100 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">{t('login.loginButton')}</span>
          {loading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          )}
        </button>
      </form>

      <div className="mt-12">
        <p className="text-center text-xs text-slate-400 font-medium pt-8">
          {t('login.noAccount')}{' '}
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="text-emerald-500 font-bold uppercase tracking-widest text-[10px] ml-1"
          >
            {t('login.registerNow')}
          </button>
        </p>
      </div>
    </div>
  );
};
