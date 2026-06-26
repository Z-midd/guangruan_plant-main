import { useState, useRef, useCallback, type KeyboardEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Sprout, Loader2, ArrowLeft } from 'lucide-react';
import { authApi } from '../../api/auth';
import {
  validateUsername,
  validatePassword,
  validateName,
  validatePhone,
} from '../../utils/validator';
import { cn } from '../../utils/cn';

interface RegisterPageProps {
  onBack: () => void;
}

export default function RegisterPage({ onBack }: RegisterPageProps) {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const hasShownError = useRef<Record<string, boolean>>({});

  const validateConfirmPassword = (v: string) => {
    if (!v) return t('validation.confirmRequired');
    if (v !== password) return t('validation.passwordMismatch');
    return '';
  };

  const validatePhoneField = (v: string) => {
    if (!v || !v.trim()) return '';
    if (!/^1[3-9]\d{9}$/.test(v.trim())) return t('validation.phoneInvalid');
    return '';
  };

  const handleFieldChange = useCallback(
    (field: string, value: string) => {
      switch (field) {
        case 'username':
          setUsername(value);
          break;
        case 'password':
          setPassword(value);
          if (hasShownError.current.confirmPassword) {
            const confirmMsg = value ? '' : t('validation.confirmRequired');
            const mismatchMsg =
              confirmPassword && value !== confirmPassword ? t('validation.passwordMismatch') : '';
            const msg = confirmMsg || mismatchMsg;
            setFieldErrors((prev) => {
              const next = { ...prev };
              if (msg) {
                next.confirmPassword = msg;
              } else {
                delete next.confirmPassword;
              }
              return next;
            });
          }
          break;
        case 'confirmPassword':
          setConfirmPassword(value);
          break;
        case 'name':
          setName(value);
          break;
        case 'phone':
          setPhone(value);
          break;
      }

      if (hasShownError.current[field]) {
        let msg = '';
        switch (field) {
          case 'username':
            msg = validateUsername(value);
            break;
          case 'password':
            msg = validatePassword(value);
            break;
          case 'confirmPassword':
            msg = validateConfirmPassword(value);
            break;
          case 'name':
            msg = validateName(value);
            break;
          case 'phone':
            msg = validatePhoneField(value);
            break;
        }
        setFieldErrors((prev) => {
          const next = { ...prev };
          if (msg) {
            next[field] = msg;
          } else {
            delete next[field];
          }
          return next;
        });
      }
    },
    [password, confirmPassword, t],
  );

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();

    const usernameErr = validateUsername(username);
    const nameErr = validateName(name);
    const passwordErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(confirmPassword);
    const phoneErr = validatePhoneField(phone);

    const errors: Record<string, string> = {};
    if (usernameErr) errors.username = usernameErr;
    if (nameErr) errors.name = nameErr;
    if (passwordErr) errors.password = passwordErr;
    if (confirmErr) errors.confirmPassword = confirmErr;
    if (phoneErr) errors.phone = phoneErr;

    hasShownError.current = {
      username: true,
      name: true,
      password: true,
      confirmPassword: true,
      phone: true,
    };
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await authApi.register(username, password, name, phone);
      setSuccessMsg(t('register.registerSuccess'));
      setTimeout(() => {
        onBack();
      }, 1200);
    } catch (e: any) {
      const msg = e.response?.data?.message || t('register.registerFailed');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage:
          'linear-gradient(rgba(244, 249, 246, 0.8), rgba(244, 249, 246, 0.8)), url("https://images.unsplash.com/photo-1545239351-ef35f43d514b?q=80&w=2000")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-8 pb-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center">
                <Sprout size={22} className="text-primary" />
              </div>
            </div>
            <h1 className="text-lg font-bold text-slate-800 tracking-wide">{t('register.title')}</h1>
            <p className="text-[11px] text-slate-400 font-medium mt-1 tracking-wide">
              {t('register.subtitle')}
            </p>
          </div>

          <div className="px-6 pb-6">
            {/* Error */}
            {error && (
              <div className="text-rose-500 text-xs text-center bg-rose-50 py-2 rounded-lg mb-4">
                {error}
              </div>
            )}

            {/* Success */}
            {successMsg && (
              <div className="text-emerald-500 text-xs text-center bg-emerald-50 py-2 rounded-lg mb-4">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                  {t('register.account')}
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => handleFieldChange('username', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder={t('register.placeholderAccount')}
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.username ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.username && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">{fieldErrors.username}</p>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                  {t('register.name')}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder={t('register.placeholderName')}
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.name ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.name && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">{fieldErrors.name}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                  {t('register.password')}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder={t('register.placeholderPassword')}
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.password ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.password && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">{fieldErrors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                  {t('register.confirmPassword')}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder={t('register.placeholderConfirm')}
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.confirmPassword ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.confirmPassword && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                  {t('register.phone')} <span className="text-slate-300 font-normal">({t('register.phoneOptional')})</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder={t('register.placeholderPhone')}
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.phone ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.phone && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">{fieldErrors.phone}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-primary/20 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 size={14} className="animate-spin" />}
                {loading ? t('register.registering') : t('register.registerBtn')}
              </button>
            </form>

            {/* Back link */}
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={onBack}
                disabled={loading}
                className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium hover:text-slate-600 transition-colors"
              >
                <ArrowLeft size={13} />
                {t('register.backToLogin')}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
