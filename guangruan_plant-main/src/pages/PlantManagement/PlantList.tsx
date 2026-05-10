import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Plus, Edit, Trash2, ArrowUpRight } from 'lucide-react';
import { plantApi } from '../../api/plants';
import type { Plant } from '../../types';
import { Button, Card, StatusBadge, SearchBar, Pagination, Spinner, Empty, ConfirmDialog } from '../../components/ui';
import { cn } from '../../utils/cn';
import { useModal } from '../../hooks/useModal';
import { usePagination } from '../../hooks/usePagination';
import { PLANT_CATEGORIES, PLANT_STATUS_MAP } from '../../config/constants';
import PlantFormModal from './PlantFormModal';

export default function PlantList() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState<Plant | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { page, pageSize, total, setPage, setTotal, resetPage } = usePagination();
  const modal = useModal();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, pageSize };
      if (keyword) params.keyword = keyword;
      if (category) params.category = category;
      const res = await plantApi.list(params as Parameters<typeof plantApi.list>[0]);
      setPlants(res.data.data.records);
      setTotal(res.data.data.total);
    } catch (err) {
      console.error('Failed to fetch plants:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, keyword, category, setTotal]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = useCallback(
    (v: string) => {
      setKeyword(v);
      resetPage();
    },
    [resetPage],
  );

  const handleCategoryChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setCategory(e.target.value);
      resetPage();
    },
    [resetPage],
  );

  const handleDelete = useCallback(async () => {
    if (deleteId == null) return;
    try {
      await plantApi.delete(deleteId);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      console.error('Failed to delete plant:', err);
    }
  }, [deleteId, fetchData]);

  const handleToggle = useCallback(
    async (id: number) => {
      try {
        await plantApi.toggleStatus(id);
        fetchData();
      } catch (err) {
        console.error('Failed to toggle plant status:', err);
      }
    },
    [fetchData],
  );

  const handleEdit = useCallback(
    (plant: Plant) => {
      setEditing(plant);
      modal.show();
    },
    [modal],
  );

  const handleNew = useCallback(() => {
    setEditing(null);
    modal.show();
  }, [modal]);

  const handleModalClose = useCallback(() => {
    modal.hide();
    setEditing(null);
  }, [modal]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">绿植管理</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            管理绿植信息，支持上架/下架与库存追踪
          </p>
        </div>
        <Button icon={Plus} onClick={handleNew}>
          新增绿植
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <SearchBar
          placeholder="搜索绿植名称..."
          value={keyword}
          onChange={handleSearch}
        />
        <select
          value={category}
          onChange={handleCategoryChange}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm"
        >
          <option value="">全部分类</option>
          {PLANT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <Card>
        {loading ? (
          <Spinner />
        ) : plants.length === 0 ? (
          <Empty text="暂无绿植数据" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-border-light text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-border">
                  <tr>
                    <th className="px-4 py-3">绿植名称</th>
                    <th className="px-4 py-3">分类</th>
                    <th className="px-4 py-3">库存</th>
                    <th className="px-4 py-3">领养条件</th>
                    <th className="px-4 py-3">领养次数</th>
                    <th className="px-4 py-3">状态</th>
                    <th className="px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {plants.map((plant) => (
                    <tr
                      key={plant.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-700">
                          {plant.name}
                        </div>
                        {plant.scientificName && (
                          <div className="text-[10px] text-slate-400 italic">
                            {plant.scientificName}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">{plant.category}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            plant.stock < 10 && 'text-rose-500 font-bold',
                          )}
                        >
                          {plant.stock}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 max-w-[160px] truncate"
                        title={plant.adoptionCondition}
                      >
                        {plant.adoptionCondition || '-'}
                      </td>
                      <td className="px-4 py-3">{plant.adoptionCount}</td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          type={plant.status === 1 ? 'success' : 'default'}
                        >
                          {PLANT_STATUS_MAP[plant.status] || '未知'}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(plant)}
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition-colors"
                            title="编辑"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() =>
                              plant.id != null && setDeleteId(plant.id)
                            }
                            className="p-1.5 hover:bg-rose-50 rounded text-slate-400 hover:text-rose-500 transition-colors"
                            title="删除"
                          >
                            <Trash2 size={14} />
                          </button>
                          <button
                            onClick={() =>
                              plant.id != null && handleToggle(plant.id)
                            }
                            className="p-1.5 hover:bg-emerald-50 rounded text-slate-400 hover:text-emerald-500 transition-colors"
                            title="切换状态"
                          >
                            <ArrowUpRight size={14} />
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

      {/* Plant Form Modal */}
      <PlantFormModal
        open={modal.open}
        onClose={handleModalClose}
        onSuccess={fetchData}
        plant={editing}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteId != null}
        title="删除绿植"
        message="确定要删除该绿植吗？此操作不可撤销。"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        confirmText="删除"
        variant="danger"
      />
    </motion.div>
  );
}
