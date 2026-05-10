import { useState, useEffect, useCallback, type FormEvent } from 'react';
import { Edit, Trash2, Loader2 } from 'lucide-react';
import { userApi } from '../../api/users';
import {
  Button,
  Card,
  Modal,
  StatusBadge,
  SearchBar,
  Pagination,
  Spinner,
  Empty,
  ConfirmDialog,
} from '../../components/ui';
import { usePagination } from '../../hooks/usePagination';
import { cn } from '../../utils/cn';
import { USER_ROLES, USER_STATUS_MAP } from '../../config/constants';
import type { User } from '../../types';

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Edit modal
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: '', role: '', email: '', phone: '', studentNo: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Points modal
  const [pointsUser, setPointsUser] = useState<User | null>(null);
  const [pointsAmount, setPointsAmount] = useState<string>('');
  const [pointsLoading, setPointsLoading] = useState(false);
  const [pointsError, setPointsError] = useState('');

  const { page, pageSize, total, setPage, setTotal, resetPage } = usePagination(10);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userApi.list({
        page,
        pageSize,
        keyword: keyword || undefined,
        role: role || undefined,
      });
      setUsers(res.data.data.records);
      setTotal(res.data.data.total);
    } catch {
      setUsers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, keyword, role, setTotal]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (v: string) => {
    setKeyword(v);
    resetPage();
  };

  const handleRoleChange = (v: string) => {
    setRole(v);
    resetPage();
  };

  // Edit handlers
  const openEdit = (u: User) => {
    setEditUser(u);
    setEditForm({
      name: u.name || '',
      role: u.role || '学生',
      email: u.email || '',
      phone: u.phone || '',
      studentNo: u.studentNo || '',
    });
    setEditError('');
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      setEditError('请输入姓名');
      return;
    }
    setEditError('');
    setEditLoading(true);
    try {
      await userApi.update(editUser!.id!, editForm);
      setEditUser(null);
      fetchData();
    } catch (err: any) {
      setEditError(err.response?.data?.message || '保存失败');
    } finally {
      setEditLoading(false);
    }
  };

  // Points handlers
  const openPoints = (u: User) => {
    setPointsUser(u);
    setPointsAmount('');
    setPointsError('');
  };

  const handlePointsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(pointsAmount);
    if (!pointsAmount || isNaN(amount) || amount === 0) {
      setPointsError('请输入有效的积分变动值');
      return;
    }
    setPointsError('');
    setPointsLoading(true);
    try {
      await userApi.adjustPoints(pointsUser!.id!, amount);
      setPointsUser(null);
      fetchData();
    } catch (err: any) {
      setPointsError(err.response?.data?.message || '操作失败');
    } finally {
      setPointsLoading(false);
    }
  };

  // Toggle status
  const handleToggleStatus = async (u: User) => {
    try {
      await userApi.toggleStatus(u.id!);
      fetchData();
    } catch {
      // ignore
    }
  };

  // Delete
  const handleDeleteConfirm = async () => {
    if (deleteId == null) return;
    setActionLoading(true);
    try {
      await userApi.delete(deleteId);
      setDeleteId(null);
      fetchData();
    } catch {
      // ignore
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">用户管理</h2>
          <p className="text-sm text-slate-400 mt-0.5">管理系统用户信息与积分</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <SearchBar
          placeholder="搜索用户姓名/学号..."
          value={keyword}
          onChange={handleSearch}
        />
        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm text-slate-600"
        >
          <option value="">全部角色</option>
          {USER_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <Spinner />
      ) : users.length === 0 ? (
        <Empty text="暂无用户数据" />
      ) : (
        <>
          <Card className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-border-light text-left text-xs text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3 font-medium">用户</th>
                  <th className="px-6 py-3 font-medium">角色</th>
                  <th className="px-6 py-3 font-medium">学号</th>
                  <th className="px-6 py-3 font-medium">积分</th>
                  <th className="px-6 py-3 font-medium">手机号</th>
                  <th className="px-6 py-3 font-medium">状态</th>
                  <th className="px-6 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* User */}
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
                    {/* Role */}
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-xs font-medium',
                          u.role === '志愿者'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700',
                        )}
                      >
                        {u.role}
                      </span>
                    </td>
                    {/* StudentNo */}
                    <td className="px-6 py-4 text-slate-600">{u.studentNo || '-'}</td>
                    {/* Points */}
                    <td className="px-6 py-4">
                      <span className="font-medium text-emerald-600">{u.points}</span>
                    </td>
                    {/* Phone */}
                    <td className="px-6 py-4 text-slate-600">{u.phone || '-'}</td>
                    {/* Status */}
                    <td className="px-6 py-4">
                      <StatusBadge type={u.status === 1 ? 'success' : 'error'}>
                        {USER_STATUS_MAP[u.status] || '未知'}
                      </StatusBadge>
                    </td>
                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                          title="编辑"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => openPoints(u)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors"
                          title="调整积分"
                        >
                          <span className="text-xs font-bold">积分</span>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title={u.status === 1 ? '禁用' : '启用'}
                        >
                          <span className="text-xs font-bold">{u.status === 1 ? '禁用' : '启用'}</span>
                        </button>
                        <button
                          onClick={() => setDeleteId(u.id!)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                          title="删除"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="mt-6">
            <Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} />
          </div>
        </>
      )}

      {/* Edit Modal */}
      <Modal title="编辑用户" open={!!editUser} onClose={() => setEditUser(null)}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{editError}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">角色</label>
            <select
              value={editForm.role}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20 bg-white"
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">手机号</label>
            <input
              type="text"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">学号</label>
            <input
              type="text"
              value={editForm.studentNo}
              onChange={(e) => setEditForm({ ...editForm, studentNo: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setEditUser(null)} type="button">取消</Button>
            <Button type="submit" disabled={editLoading}>
              {editLoading && <Loader2 size={14} className="animate-spin" />}
              {editLoading ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Points Modal */}
      <Modal title="调整积分" open={!!pointsUser} onClose={() => setPointsUser(null)}>
        <form onSubmit={handlePointsSubmit} className="space-y-4">
          {pointsError && (
            <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{pointsError}</div>
          )}

          <div className="bg-slate-50 rounded-lg p-4">
            <p className="text-sm text-slate-500">当前用户：<span className="font-medium text-slate-800">{pointsUser?.name}</span></p>
            <p className="text-sm text-slate-500 mt-1">当前积分：<span className="font-medium text-emerald-600">{pointsUser?.points}</span></p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              积分变动（正数增加，负数减少）
            </label>
            <input
              type="number"
              value={pointsAmount}
              onChange={(e) => setPointsAmount(e.target.value)}
              placeholder="请输入变动值，如 +10 或 -5"
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setPointsUser(null)} type="button">取消</Button>
            <Button type="submit" disabled={pointsLoading}>
              {pointsLoading && <Loader2 size={14} className="animate-spin" />}
              {pointsLoading ? '保存中...' : '确认调整'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete ConfirmDialog */}
      <ConfirmDialog
        open={deleteId != null}
        title="删除用户"
        message="确定要删除该用户吗？此操作不可撤销。"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
        confirmText={actionLoading ? '删除中...' : '确认删除'}
      />
    </div>
  );
}
