import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Edit, Trash2, ArrowUpRight } from 'lucide-react';
import { plantApi } from '../../api/plants';
import type { Plant } from '../../types';
import { Button, Card, StatusBadge, SearchBar, Pagination, Spinner, Empty, ConfirmDialog } from '../../components/ui';
import { cn } from '../../utils/cn';
import { useModal } from '../../hooks/useModal';
import { usePagination } from '../../hooks/usePagination';
import { PLANT_CATEGORIES, PLANT_STATUS_MAP, CATEGORY_LABEL_MAP } from '../../config/constants';
import PlantFormModal from './PlantFormModal';

export default function PlantList() {
  const { t } = useTranslation();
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
          <h2 className="text-lg font-bold text-slate-800">{t('plants.title')}</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {t('plants.subtitle')}
          </p>
        </div>
        <Button icon={Plus} onClick={handleNew}>
          {t('plants.addPlant')}
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <SearchBar
          placeholder={t('plants.searchPlaceholder')}
          value={keyword}
          onChange={handleSearch}
        />
        <select
          value={category}
          onChange={handleCategoryChange}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-sm"
        >
          <option value="">{t('common.allCategories')}</option>
          {PLANT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(CATEGORY_LABEL_MAP[c] || c)}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <Card>
        {loading ? (
          <Spinner />
        ) : plants.length === 0 ? (
          <Empty text={t('plants.noData')} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-border-light text-[11px] text-slate-400 font-bold uppercase tracking-widest border-b border-border">
                  <tr>
                    <th className="px-4 py-3">图片</th>
                    <th className="px-4 py-3">{t('plants.colName')}</th>
                    <th className="px-4 py-3">{t('plants.colCategory')}</th>
                    <th className="px-4 py-3">{t('plants.colStock')}</th>
                    <th className="px-4 py-3">{t('plants.colCondition')}</th>
                    <th className="px-4 py-3">{t('plants.colAdoptionCount')}</th>
                    <th className="px-4 py-3">{t('plants.colStatus')}</th>
                    <th className="px-4 py-3">{t('plants.colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {plants.map((plant) => (
                    <tr
                      key={plant.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        {plant.coverImage ? (
                          <img
                            src={plant.coverImage}
                            alt={plant.name}
                            className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-300 text-[10px]">
                            无图
                          </div>
                        )}
                      </td>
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
                      <td className="px-4 py-3">{t(CATEGORY_LABEL_MAP[plant.category] || plant.category)}</td>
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
                          {t(PLANT_STATUS_MAP[plant.status] || 'common.unknown')}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(plant)}
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition-colors"
                            title={t('common.edit')}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() =>
                              plant.id != null && setDeleteId(plant.id)
                            }
                            className="p-1.5 hover:bg-rose-50 rounded text-slate-400 hover:text-rose-500 transition-colors"
                            title={t('common.delete')}
                          >
                            <Trash2 size={14} />
                          </button>
                          <button
                            onClick={() =>
                              plant.id != null && handleToggle(plant.id)
                            }
                            className="p-1.5 hover:bg-emerald-50 rounded text-slate-400 hover:text-emerald-500 transition-colors"
                            title={t('plants.toggleStatus')}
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
        title={t('plants.deleteTitle')}
        message={t('plants.deleteMessage')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        confirmText={t('common.delete')}
        variant="danger"
      />
    </motion.div>
  );
}
