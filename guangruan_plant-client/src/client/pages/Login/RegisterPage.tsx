import React, { useState } from 'react';
import { Sprout, Hash, User, Mail, Lock, Smartphone, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [studentNo, setStudentNo] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: Record<string, string> = {};
    if (!studentNo.trim()) errors.studentNo = '请输入学号';
    if (!name.trim()) errors.name = '请输入姓名';
    if (!password) errors.password = '请输入密码';
    else if (password.length < 6) errors.password = '密码至少需要6位';
    if (!confirmPassword) errors.confirmPassword = '请确认密码';
    else if (password !== confirmPassword) errors.confirmPassword = '两次密码不一致';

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
      });
      navigate('/home');
    } catch (err: any) {
      setError(err.response?.data?.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col px-8 pt-20 pb-12 animate-in fade-in duration-700">
      <div className="space-y-2 mb-12">
        <div className="w-16 h-16 bg-emerald-500 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-emerald-100 mb-6">
          <Sprout size={32} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">创建账号</h1>
        <p className="text-sm font-medium text-slate-400">加入广软绿植</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
          <p className="text-xs font-medium text-rose-500">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {/* 学号 */}
          <div className="relative group">
            <Hash
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="学号"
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

          {/* 姓名 */}
          <div className="relative group">
            <User
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="姓名"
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

          {/* 密码 */}
          <div className="relative group">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="password"
              placeholder="密码 (至少6位)"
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

          {/* 确认密码 */}
          <div className="relative group">
            <Lock
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="password"
              placeholder="确认密码"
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

          {/* 邮箱 */}
          <div className="relative group">
            <Mail
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="email"
              placeholder="邮箱"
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

          {/* 手机号 */}
          <div className="relative group">
            <Smartphone
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors"
              size={18}
            />
            <input
              type="tel"
              placeholder="手机号"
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
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl flex items-center justify-center gap-2 group hover:bg-slate-800 transition-all shadow-xl shadow-slate-100 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">创建账号</span>
          {loading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          )}
        </button>
      </form>

      <div className="mt-12">
        <p className="text-center text-xs text-slate-400 font-medium pt-8">
          已有帐号?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-emerald-500 font-bold uppercase tracking-widest text-[10px] ml-1"
          >
            返回登录
          </button>
        </p>
      </div>
    </div>
  );
}
