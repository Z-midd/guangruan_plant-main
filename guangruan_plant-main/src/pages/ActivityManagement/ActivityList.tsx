import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Plus, Edit, Trash2 } from 'lucide-react';
import { activityApi } from '../../api/activities';
import { Button, Card, StatusBadge, Pagination, Spinner, ConfirmDialog } from '../../components/ui';
import { usePagination } from '../../hooks/usePagination';
import { ACTIVITY_STATUSES, ACTIVITY_BADGE_COLOR, STATUS_LABEL_MAP } from '../../config/constants';
import { cn } from '../../utils/cn';
import type { Activity } from '../../types';
import ActivityFormModal from './ActivityFormModal';

export default function ActivityList() {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [editing, setEditing] = useState<Activity | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { page, pageSize, total, setPage, setTotal, resetPage } = usePagination(9);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await activityApi.list({ page, pageSize, status: statusFilter || undefined });
      setActivities(res.data.data.records);
      setTotal(res.data.data.total);
    } catch { setActivities([]); setTotal(0); } finally { setLoading(false); }
  }, [page, pageSize, statusFilter, setTotal]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleStatusFilter = (s: string) => { setStatusFilter(s); resetPage(); };
  const handleEdit = (a: Activity) => { setEditing(a); setFormOpen(true); };
  const handleAdd = () => { setEditing(null); setFormOpen(true); };
  const handleFormClose = () => { setFormOpen(false); setEditing(null); };
  const handleFormSuccess = () => { fetchData(); };

  const handleDeleteConfirm = async () => {
    if (deleteId == null) return;
    setActionLoading(true);
    try { await activityApi.delete(deleteId); setDeleteId(null); fetchData(); } catch {} finally { setActionLoading(false); }
  };

  const tabs = [t('common.all'), ...ACTIVITY_STATUSES.map(s => t(STATUS_LABEL_MAP[s] || s))];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{t('activities.title')}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{t('activities.subtitle')}</p>
        </div>
        <Button onClick={handleAdd} icon={Plus}>{t('activities.addActivity')}</Button>
      </div>

      <div className="flex gap-2 mb-6">
        {tabs.map((tab, idx) => {
          const value = idx === 0 ? '' : ACTIVITY_STATUSES[idx - 1];
          const active = statusFilter === value;
          return (
            <button key={tab} onClick={() => handleStatusFilter(value)}
              className={cn('px-4 py-2 text-xs font-medium rounded-lg transition-all',
                active ? 'bg-emerald-500 text-white shadow-sm' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50')}>
              {tab}
            </button>
          );
        })}
      </div>

      {loading ? <Spinner /> : activities.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Calendar size={48} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">{t('activities.noData')}</p>
          <button onClick={handleAdd} className="text-emerald-500 hover:text-emerald-600 text-sm mt-2 font-medium">{t('activities.publishFirst')}</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {activities.map((a) => (
              <Card key={a.id} className="hover:shadow-md transition-shadow">
                <div className="aspect-video overflow-hidden flex items-center justify-center text-emerald-200 rounded-t-2xl -mx-6 -mt-6 mb-4 bg-emerald-50">
                  {a.coverImage ? (
                    <img src={a.coverImage} alt={a.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <Calendar size={48} />
                  )}
                </div>
                <div className="flex items-center justify-between mb-2">
                  <StatusBadge type={ACTIVITY_BADGE_COLOR[a.status] || 'default'}>
                    {t(STATUS_LABEL_MAP[a.status] || a.status)}
                  </StatusBadge>
                  <span className="text-[10px] text-slate-400">{a.startTime?.slice(0, 10)} ~ {a.endTime?.slice(0, 10)}</span>
                </div>
                <h3 className="font-semibold text-slate-800 mb-2 line-clamp-1" title={a.title}>{a.title}</h3>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                  {a.location && <span className="truncate max-w-[60%]">{'\u{1F4CD}'} {a.location}</span>}
                  <span className="flex-shrink-0">{'\u{1F465}'} {a.currentParticipants}{a.maxParticipants ? `/${a.maxParticipants}` : ''}{t('common.people')}</span>
                </div>
                {a.organizer && <p className="text-xs text-slate-400 mb-3 truncate">{t('activities.organizer')}{'：'}{a.organizer}</p>}
                <div className="flex gap-2 pt-3 border-t border-slate-50">
                  <button onClick={() => handleEdit(a)} className="flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-600 transition-colors">
                    <Edit size={13} />{t('common.edit')}
                  </button>
                  <button onClick={() => setDeleteId(a.id!)} className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 transition-colors">
                    <Trash2 size={13} />{t('common.delete')}
                  </button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-6"><Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} /></div>
        </>
      )}

      <ActivityFormModal open={formOpen} onClose={handleFormClose} onSuccess={handleFormSuccess} activity={editing} />

      <ConfirmDialog open={deleteId != null} title={t('activities.deleteTitle')} message={t('activities.deleteMessage')}
        onConfirm={handleDeleteConfirm} onCancel={() => setDeleteId(null)}
        confirmText={actionLoading ? t('common.deleting') : t('activities.confirmDelete')} />
    </div>
  );
}
