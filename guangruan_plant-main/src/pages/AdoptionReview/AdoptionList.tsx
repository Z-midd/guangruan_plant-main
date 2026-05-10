import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Eye, Sprout, XCircle, CheckCircle } from 'lucide-react';
import { adoptionApi } from '../../api/adoptions';
import type { Adoption } from '../../types';
import { Button, Card, Modal, StatusBadge, Pagination, Spinner, Empty, ConfirmDialog } from '../../components/ui';
import { cn } from '../../utils/cn';
import { useModal } from '../../hooks/useModal';
import { usePagination } from '../../hooks/usePagination';
import { ADOPTION_STATUSES, ADOPTION_BADGE_COLOR } from '../../config/constants';

const STATUS_TABS = [
  { label: '全部', value: '' },
  { label: '待审核', value: '待审核' },
  { label: '已通过', value: '已通过' },
  { label: '已驳回', value: '已驳回' },
];

export default function AdoptionList() {
  const [adoptions, setAdoptions] = useState<Adoption[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [detail, setDetail] = useState<Adoption | null>(null);

  const { page, pageSize, total, setPage, setTotal, resetPage } =
    usePagination(10);
  const detailModal = useModal();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, pageSize };
      if (status) params.status = status;
      const res = await adoptionApi.list(
        params as Parameters<typeof adoptionApi.list>[0],
      );
      setAdoptions(res.data.data.records);
      setTotal(res.data.data.total);
    } catch (err) {
      console.error('Failed to fetch adoptions:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status, setTotal]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = useCallback(
    (value: string) => {
      setStatus(value);
      resetPage();
    },
    [resetPage],
  );

  const handleApprove = useCallback(
    async (id: number) => {
      try {
        await adoptionApi.approve(id);
        fetchData();
      } catch (err) {
        console.error('Failed to approve adoption:', err);
      }
    },
    [fetchData],
  );

  const handleReject = useCallback(async () => {
    if (rejectId == null || !rejectReason.trim()) return;
    try {
      await adoptionApi.reject(rejectId, rejectReason);
      setRejectId(null);
      setRejectReason('');
      fetchData();
    } catch (err) {
      console.error('Failed to reject adoption:', err);
    }
  }, [rejectId, rejectReason, fetchData]);

  const handleShowDetail = useCallback(
    (adoption: Adoption) => {
      setDetail(adoption);
      detailModal.show();
    },
    [detailModal],
  );

  const handleCloseDetail = useCallback(() => {
    detailModal.hide();
    setDetail(null);
  }, [detailModal]);

  const openReject = useCallback((id: number) => {
    setRejectId(id);
    setRejectReason('');
  }, []);

  const badgeType = (s: string) =>
    ADOPTION_BADGE_COLOR[s] || ('default' as const);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">领养审核</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            审核用户提交的绿植领养申请
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleStatusChange(tab.value)}
            className={cn(
              'px-4 py-1.5 text-xs font-medium rounded-md transition-all',
              status === tab.value
                ? 'bg-white shadow-sm text-emerald-600'
                : 'text-slate-500 hover:text-slate-700',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        {loading ? (
          <Spinner />
        ) : adoptions.length === 0 ? (
          <Empty text="暂无领养申请数据" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-border-light text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-border">
                  <tr>
                    <th className="px-4 py-3">申请单号</th>
                    <th className="px-4 py-3">申请绿植</th>
                    <th className="px-4 py-3">申请人</th>
                    <th className="px-4 py-3">申请理由</th>
                    <th className="px-4 py-3">申请日期</th>
                    <th className="px-4 py-3">状态</th>
                    <th className="px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {adoptions.map((adoption) => (
                    <tr
                      key={adoption.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {adoption.orderNo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Sprout size={14} className="text-emerald-400" />
                          <span className="font-medium text-slate-700">
                            {adoption.plantName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{adoption.userName}</td>
                      <td
                        className="px-4 py-3 max-w-[180px] truncate"
                        title={adoption.reason}
                      >
                        {adoption.reason || '-'}
                      </td>
                      <td className="px-4 py-3">{adoption.applyDate}</td>
                      <td className="px-4 py-3">
                        <StatusBadge type={badgeType(adoption.status)}>
                          {adoption.status}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {adoption.status === '待审核' ? (
                            <>
                              <button
                                onClick={() =>
                                  adoption.id != null &&
                                  handleApprove(adoption.id)
                                }
                                className="px-2.5 py-1 text-[11px] font-medium text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors flex items-center gap-1"
                              >
                                <CheckCircle size={13} />
                                通过
                              </button>
                              <button
                                onClick={() =>
                                  adoption.id != null && openReject(adoption.id)
                                }
                                className="px-2.5 py-1 text-[11px] font-medium text-rose-500 hover:bg-rose-50 rounded-md transition-colors flex items-center gap-1"
                              >
                                <XCircle size={13} />
                                驳回
                              </button>
                            </>
                          ) : null}
                          <button
                            onClick={() => handleShowDetail(adoption)}
                            className="px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1"
                          >
                            <Eye size={13} />
                            详情
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onChange={setPage}
            />
          </>
        )}
      </Card>

      {/* Reject Confirm */}
      <ConfirmDialog
        open={rejectId != null}
        title="驳回申请"
        message="请输入驳回理由："
        onConfirm={handleReject}
        onCancel={() => {
          setRejectId(null);
          setRejectReason('');
        }}
        confirmText="确认驳回"
        variant="danger"
      >
        <textarea
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="请输入驳回理由..."
          rows={3}
          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all resize-none mb-2"
        />
      </ConfirmDialog>

      {/* Detail Modal */}
      <Modal
        title="申请详情"
        open={detailModal.open}
        onClose={handleCloseDetail}
      >
        {detail && (
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                申请单号
              </label>
              <p className="text-sm text-slate-700 font-mono">{detail.orderNo}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  申请绿植
                </label>
                <p className="text-sm text-slate-700 flex items-center gap-1.5">
                  <Sprout size={14} className="text-emerald-400" />
                  {detail.plantName}
                </p>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  申请人
                </label>
                <p className="text-sm text-slate-700">{detail.userName}</p>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                申请理由
              </label>
              <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3 leading-relaxed">
                {detail.reason || '未填写'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  申请日期
                </label>
                <p className="text-sm text-slate-700">{detail.applyDate}</p>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  状态
                </label>
                <StatusBadge type={badgeType(detail.status)}>
                  {detail.status}
                </StatusBadge>
              </div>
            </div>
            {detail.reviewTime && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  审核时间
                </label>
                <p className="text-sm text-slate-700">{detail.reviewTime}</p>
              </div>
            )}
            {detail.rejectReason && (
              <div>
                <label className="block text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">
                  驳回理由
                </label>
                <p className="text-sm text-rose-600 bg-rose-50 rounded-lg p-3 leading-relaxed">
                  {detail.rejectReason}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
