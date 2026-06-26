import React, { useState } from 'react';
import { Sprout, Hash, User, Mail, Lock, Smartphone, ArrowRight, Loader2, GraduationCap, Heart, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTranslation } from 'react-i18next';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [studentNo, setStudentNo] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('学生');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const toggleLanguage = () => {
    const newLang = i18n.language === 'zh-CN' ? 'en-US' : 'zh-CN';
    i18n.changeLanguage(newLang);
    localStorage.setItem('i18n_lang', newLang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: Record<string, string> = {};
    if (!studentNo.trim()) errors.studentNo = t('register.studentNoRequired');
    if (!name.trim()) errors.name = t('register.nameRequired');
    if (!password) errors.password = t('register.passwordRequired');
    else if (password.length < 6) errors.password = t('register.passwordTooShort');
    if (!confirmPassword) errors.confirmPassword = t('register.confirmRequired');
    else if (password !== confirmPassword) errors.confirmPassword = t('register.passwordMismatch');

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    setError('');

    try {
      await useAuthStore.getState().register({
        studentNo: studentNo.trim(),
        name: name.trim(),
        password,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        role,
      });
      navigate('/home');
    } catch (err: any) {
      setError(err.response?.data?.message || t('register.registerFailed'));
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
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t('register.createAccount')}</h1>
        <p className="text-sm font-medium text-slate-400">{t('register.subtitle')}</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
          <p className="text-xs font-medium text-rose-500">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {/* Student No */}
          <div className="relative group">
            <Hash
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder={t('register.studentNoPlaceholder')}
              value={studentNo}
              onChange={(e) => {
                setStudentNo(e.target.value);
                setFieldErrors((prev) => ({ ...prev, studentNo: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.studentNo ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.studentNo && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.studentNo}</p>
            )}
          </div>

          {/* Name */}
          <div className="relative group">
            <User
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder={t('register.namePlaceholder')}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.name ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.name && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.name}</p>
            )}
          </div>

          {/* Password */}
          <div className="relative group">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="password"
              placeholder={t('register.passwordPlaceholder')}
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

          {/* Confirm Password */}
          <div className="relative group">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="password"
              placeholder={t('register.confirmPasswordPlaceholder')}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.confirmPassword ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          {/* Email */}
          <div className="relative group">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="email"
              placeholder={t('register.emailPlaceholder')}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.email ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.email && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div className="relative group">
            <Smartphone
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="tel"
              placeholder={t('register.phonePlaceholder')}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setFieldErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              className={`w-full pl-12 pr-4 py-4 bg-slate-50 border rounded-2xl text-xs font-medium outline-none focus:border-emerald-500 transition-all ${
                fieldErrors.phone ? 'border-rose-300' : 'border-slate-100'
              }`}
            />
            {fieldErrors.phone && (
              <p className="text-[10px] text-rose-400 mt-1 ml-1">{fieldErrors.phone}</p>
            )}
          </div>

          {/* Role Selection */}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">
              {t('register.roleLabel') || '选择身份'}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('学生')}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${
                  role === '学生'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-100 bg-slate-50 text-slate-500'
                }`}
              >
                <GraduationCap size={18} />
                <span className="text-xs font-bold">{t('register.student') || '学生'}</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('志愿者')}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all ${
                  role === '志愿者'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-100 bg-slate-50 text-slate-500'
                }`}
              >
                <Heart size={18} />
                <span className="text-xs font-bold">{t('register.volunteer') || '志愿者'}</span>
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl flex items-center justify-center gap-2 group hover:bg-slate-800 transition-all shadow-xl shadow-slate-100 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">{t('register.registerButton')}</span>
          {loading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          )}
        </button>
      </form>

      <div className="mt-12">
        <p className="text-center text-xs text-slate-400 font-medium pt-8">
          {t('register.hasAccount')}{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-emerald-500 font-bold uppercase tracking-widest text-[10px] ml-1"
          >
            {t('register.backToLogin')}
          </button>
        </p>
      </div>
    </div>
  );
}
