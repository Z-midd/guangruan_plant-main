import { useState, useEffect, useCallback } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { diaryApi } from '../../api/diaries';
import { Card, Pagination, Spinner, ConfirmDialog } from '../../components/ui';
import { usePagination } from '../../hooks/usePagination';
import type { Diary } from '../../types';

export default function DiaryList() {
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { page, pageSize, total, setPage, setTotal } = usePagination(10);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await diaryApi.list({ page, pageSize });
      setDiaries(res.data.data.records);
      setTotal(res.data.data.total);
    } catch {
      setDiaries([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, setTotal]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteConfirm = async () => {
    if (deleteId == null) return;
    setActionLoading(true);
    try {
      await diaryApi.delete(deleteId);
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
          <h2 className="text-xl font-bold text-slate-800">
            生长日记列表
            {total > 0 && (
              <span className="ml-2 text-sm font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {total}
              </span>
            )}
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">查看用户提交的植物生长日记</p>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <Spinner />
      ) : diaries.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Camera size={48} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">暂无生长日记</p>
        </div>
      ) : (
        <>
          <Card className="p-0">
            <div className="divide-y divide-slate-50">
              {diaries.map((d) => (
                <div key={d.id} className="p-6 flex gap-4">
                  {/* Image Placeholder */}
                  <div className="w-20 h-20 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-200 flex-shrink-0">
                    {d.images ? (
                      <img
                        src={d.images}
                        alt=""
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <Camera size={28} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-800 text-sm">{d.userName || '用户'}</span>
                      {d.plantName && (
                        <span className="text-slate-400 text-xs">@{d.plantName}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mb-2">
                      {d.diaryDate?.slice(0, 10)}
                    </p>
                    {d.content && (
                      <p className="text-sm text-slate-600 line-clamp-2">{d.content}</p>
                    )}
                  </div>

                  {/* Action */}
                  <div className="flex items-start flex-shrink-0">
                    <button
                      onClick={() => setDeleteId(d.id!)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="删除"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="mt-6">
            <Pagination page={page} pageSize={pageSize} total={total} onChange={setPage} />
          </div>
        </>
      )}

      {/* Delete ConfirmDialog */}
      <ConfirmDialog
        open={deleteId != null}
        title="删除日记"
        message="确定要删除该生长日记吗？此操作不可撤销。"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
        confirmText={actionLoading ? '删除中...' : '确认删除'}
      />
    </div>
  );
}
