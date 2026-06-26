import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Edit, Trash2, Loader2, KeyRound } from 'lucide-react';
import { userApi } from '../../api/users';
import {
  Button, Card, Modal, StatusBadge, SearchBar, Pagination, Spinner, Empty, ConfirmDialog,
} from '../../components/ui';
import { usePagination } from '../../hooks/usePagination';
import { cn } from '../../utils/cn';
import { USER_ROLES, USER_STATUS_MAP, ROLE_LABEL_MAP } from '../../config/constants';
import type { User } from '../../types';

export default function UserList() {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: '', role: '', email: '', phone: '', studentNo: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const [pointsUser, setPointsUser] = useState<User | null>(null);
  const [pointsAmount, setPointsAmount] = useState<string>('');
  const [pointsLoading, setPointsLoading] = useState(false);
  const [pointsError, setPointsError] = useState('');

  const [resetUser, setResetUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');

  const { page, pageSize, total, setPage, setTotal, resetPage } = usePagination(10);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userApi.list({ page, pageSize, keyword: keyword || undefined, role: role || undefined });
      setUsers(res.data.data.records); setTotal(res.data.data.total);
    } catch { setUsers([]); setTotal(0); } finally { setLoading(false); }
  }, [page, pageSize, keyword, role, setTotal]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSearch = (v: string) => { setKeyword(v); resetPage(); };
  const handleRoleChange = (v: string) => { setRole(v); resetPage(); };

  const openEdit = (u: User) => {
    setEditUser(u);
    setEditForm({ name: u.name || '', role: u.role || '学生', email: u.email || '', phone: u.phone || '', studentNo: u.studentNo || '' });
    setEditError('');
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim()) { setEditError(t('users.errorName')); return; }
    setEditError(''); setEditLoading(true);
    try { await userApi.update(editUser!.id!, editForm); setEditUser(null); fetchData(); } catch (err: any) { setEditError(err.response?.data?.message || t('users.saveFailed')); } finally { setEditLoading(false); }
  };

  const openPoints = (u: User) => { setPointsUser(u); setPointsAmount(''); setPointsError(''); };

  const handlePointsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(pointsAmount);
    if (!pointsAmount || isNaN(amount) || amount === 0) { setPointsError(t('users.errorPoints')); return; }
    setPointsError(''); setPointsLoading(true);
    try { await userApi.adjustPoints(pointsUser!.id!, amount); setPointsUser(null); fetchData(); } catch (err: any) { setPointsError(err.response?.data?.message || t('users.operationFailed')); } finally { setPointsLoading(false); }
  };

  const handleToggleStatus = async (u: User) => { try { await userApi.toggleStatus(u.id!); fetchData(); } catch {} };
  const handleDeleteConfirm = async () => {
    if (deleteId == null) return;
    setActionLoading(true);
    try { await userApi.delete(deleteId); setDeleteId(null); fetchData(); } catch {} finally { setActionLoading(false); }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) { setResetError(t('users.resetPasswordError')); return; }
    setResetError(''); setResetLoading(true);
    try {
      await userApi.resetPassword(resetUser!.id!, newPassword);
      setResetUser(null);
      setNewPassword('');
      alert(t('users.resetPasswordSuccess'));
    } catch (err: any) {
      setResetError(err.response?.data?.message || t('users.operationFailed'));
    } finally { setResetLoading(false); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{t('users.title')}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{t('users.subtitle')}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <SearchBar placeholder={t('users.searchPlaceholder')} value={keyword} onChange={handleSearch} />
        <select value={role} onChange={(e) => handleRoleChange(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-600">
          <option value="">{t('common.allRoles')}</option>
          {USER_ROLES.map((r) => (<option key={r} value={r}>{t(ROLE_LABEL_MAP[r] || r)}</option>))}
        </select>
      </div>

      {loading ? <Spinner /> : users.length === 0 ? <Empty text={t('users.noData')} /> : (
        <>
          <Card className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-border-light text-left text-xs text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">{t('users.colUser')}</th>
                  <th className="px-6 py-3 font-medium">{t('users.colRole')}</th>
                  <th className="px-6 py-3 font-medium">{t('users.colStudentNo')}</th>
                  <th className="px-6 py-3 font-medium">{t('users.colPoints')}</th>
                  <th className="px-6 py-3 font-medium">{t('users.colPhone')}</th>
                  <th className="px-6 py-3 font-medium">{t('users.colStatus')}</th>
                  <th className="px-6 py-3 font-medium">{t('users.colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {u.name?.charAt(0) || '?'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate">{u.name}</p>
                          <p className="text-xs text-slate-400 truncate">{u.email || '-'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn('px-2 py-0.5 rounded text-xs font-medium', u.role === '志愿者' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700')}>
                        {t(ROLE_LABEL_MAP[u.role] || u.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{u.studentNo || '-'}</td>
                    <td className="px-6 py-4"><span className="font-medium text-emerald-600">{u.points}</span></td>
                    <td className="px-6 py-4 text-slate-600">{u.phone || '-'}</td>
                    <td className="px-6 py-4">
                      <StatusBadge type={u.status === 1 ? 'success' : 'error'}>{t(USER_STATUS_MAP[u.status] || 'common.unknown')}</StatusBadge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(u)} className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors" title={t('common.edit')}>
                          <Edit size={14} />
                        </button>
                        <button onClick={() => { setResetUser(u); setNewPassword(''); setResetError(''); }} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors" title={t('users.resetPassword')}>
                          <KeyRound size={14} />
                        </button>
                        <button onClick={() => openPoints(u)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors" title={t('users.adjustPoints')}>
                          <span className="text-xs font-bold">{t('common.points')}</span>
                        </button>
                        <button onClick={() => handleToggleStatus(u)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title={u.status === 1 ? t('common.disable') : t('common.enable')}>
                          <span className="text-xs font-bold">{u.status === 1 ? t('common.disable') : t('common.enable')}</span>
                        </button>
                        <button onClick={() => setDeleteId(u.id!)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors" title={t('common.delete')}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <div className="mt-6"><Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} /></div>
        </>
      )}

      {/* Edit Modal */}
      <Modal title={t('users.editTitle')} open={!!editUser} onClose={() => setEditUser(null)}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{editError}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.fieldName')}</label>
            <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.fieldRole')}</label>
            <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20 bg-white">
              {USER_ROLES.map((r) => (<option key={r} value={r}>{t(ROLE_LABEL_MAP[r] || r)}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.fieldEmail')}</label>
            <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.fieldPhone')}</label>
            <input type="text" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.fieldStudentNo')}</label>
            <input type="text" value={editForm.studentNo} onChange={(e) => setEditForm({ ...editForm, studentNo: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setEditUser(null)} type="button">{t('common.cancel')}</Button>
            <Button type="submit" disabled={editLoading}>
              {editLoading && <Loader2 size={14} className="animate-spin" />}{editLoading ? t('common.saving') : t('common.save')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Points Modal */}
      <Modal title={t('users.adjustPointsTitle')} open={!!pointsUser} onClose={() => setPointsUser(null)}>
        <form onSubmit={handlePointsSubmit} className="space-y-4">
          {pointsError && <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{pointsError}</div>}
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-sm text-slate-500">{t('users.currentUser')}：<span className="font-medium text-slate-800">{pointsUser?.name}</span></p>
            <p className="text-sm text-slate-500 mt-1">{t('users.currentPoints')}：<span className="font-medium text-emerald-600">{pointsUser?.points}</span></p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.pointsChange')}</label>
            <input type="number" value={pointsAmount} onChange={(e) => setPointsAmount(e.target.value)} placeholder={t('users.placeholderPoints')}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setPointsUser(null)} type="button">{t('common.cancel')}</Button>
            <Button type="submit" disabled={pointsLoading}>
              {pointsLoading && <Loader2 size={14} className="animate-spin" />}{pointsLoading ? t('common.saving') : t('users.confirmAdjust')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal title={t('users.resetPasswordTitle')} open={!!resetUser} onClose={() => setResetUser(null)}>
        <form onSubmit={handleResetPassword} className="space-y-4">
          {resetError && <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{resetError}</div>}
          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-sm text-slate-500">{t('users.resetPasswordUser')}：<span className="font-medium text-slate-800">{resetUser?.name}</span></p>
            <p className="text-sm text-slate-500 mt-1">{t('users.fieldStudentNo')}：<span className="font-medium text-slate-800">{resetUser?.studentNo}</span></p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('users.newPassword')}</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder={t('users.placeholderNewPassword')}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setResetUser(null)} type="button">{t('common.cancel')}</Button>
            <Button type="submit" disabled={resetLoading}>
              {resetLoading && <Loader2 size={14} className="animate-spin" />}{resetLoading ? t('common.saving') : t('users.confirmReset')}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={deleteId != null} title={t('users.deleteTitle')} message={t('users.deleteMessage')}
        onConfirm={handleDeleteConfirm} onCancel={() => setDeleteId(null)}
        confirmText={actionLoading ? t('common.deleting') : t('users.confirmDelete')} />
    </div>
  );
}
