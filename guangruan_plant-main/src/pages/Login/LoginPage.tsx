import { useState, useRef, useCallback, type KeyboardEvent, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Sprout, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { authApi } from '../../api/auth';
import { validateUsername, validatePassword } from '../../utils/validator';
import { cn } from '../../utils/cn';

interface LoginPageProps {
  onSuccess: () => void;
  onGoRegister: () => void;
}

export default function LoginPage({ onSuccess, onGoRegister }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const hasShownError = useRef<Record<string, boolean>>({});

  const handleFieldChange = useCallback(
    (field: string, value: string) => {
      if (field === 'username') setUsername(value);
      if (field === 'password') setPassword(value);

      if (hasShownError.current[field]) {
        const validateFn = field === 'username' ? validateUsername : validatePassword;
        const msg = validateFn(value);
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
    [],
  );

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();

    const usernameErr = validateUsername(username);
    const passwordErr = validatePassword(password);
    const errors: Record<string, string> = {};

    if (usernameErr) errors.username = usernameErr;
    if (passwordErr) errors.password = passwordErr;

    hasShownError.current = { username: true, password: true };
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await authApi.login(username, password);
      setSuccessMsg('登录成功');
      const store = useAuthStore.getState();
      await store.login(username, password);
      setTimeout(() => {
        onSuccess();
      }, 400);
    } catch (e: any) {
      const msg = e.response?.data?.message || '账号或密码错误';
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
            <h1 className="text-lg font-bold text-slate-800 tracking-wide">广州软件学院</h1>
            <p className="text-[11px] text-slate-400 font-medium mt-1 tracking-wide">
              绿植领养与养护管理系统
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
                  管理员账号
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => handleFieldChange('username', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder="请输入账号"
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.username ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.username && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">{fieldErrors.username}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                  管理员密码
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  placeholder="请输入密码"
                  className={cn(
                    'w-full px-4 py-3 text-xs bg-slate-50 border rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all',
                    fieldErrors.password ? 'border-rose-300' : 'border-border',
                  )}
                />
                {fieldErrors.password && (
                  <p className="text-rose-500 text-[10px] mt-1 px-1">{fieldErrors.password}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-primary/20 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 size={14} className="animate-spin" />}
                {loading ? '登录中...' : '登录'}
              </button>
            </form>

            {/* Register link */}
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={onGoRegister}
                disabled={loading}
                className="text-[11px] text-primary font-medium hover:text-primary-dark transition-colors"
              >
                注册新管理员账号
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest leading-loose text-center mt-6">
          © 2024 GZIST PLANT ADOPTION | EDITORIAL DESIGN SYSTEM V1.0
        </p>
      </motion.div>
    </div>
  );
}
