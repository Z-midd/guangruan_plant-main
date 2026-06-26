import { useState, useEffect, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Modal, ImageUpload } from '../../components/ui';
import { Button } from '../../components/ui';
import { activityApi } from '../../api/activities';
import { ACTIVITY_STATUSES, STATUS_LABEL_MAP } from '../../config/constants';
import type { Activity } from '../../types';

interface ActivityFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  activity: Activity | null;
}

export default function ActivityFormModal({ open, onClose, onSuccess, activity }: ActivityFormModalProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [maxParticipants, setMaxParticipants] = useState<number | ''>('');
  const [status, setStatus] = useState('开放');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!activity;

  useEffect(() => {
    if (open) {
      if (activity) {
        setTitle(activity.title || '');
        setStartTime(activity.startTime ? activity.startTime.slice(0, 16) : '');
        setEndTime(activity.endTime ? activity.endTime.slice(0, 16) : '');
        setLocation(activity.location || '');
        setOrganizer(activity.organizer || '');
        setMaxParticipants(activity.maxParticipants ?? '');
        setStatus(activity.status || '开放');
        setDescription(activity.description || '');
        setCoverImage(activity.coverImage || '');
      } else {
        setTitle(''); setStartTime(''); setEndTime(''); setLocation('');
        setOrganizer(''); setMaxParticipants(''); setStatus('开放'); setDescription(''); setCoverImage('');
      }
      setError('');
    }
  }, [open, activity]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError(t('activities.errorTitle')); return; }
    if (!startTime) { setError(t('activities.errorStartTime')); return; }
    if (!endTime) { setError(t('activities.errorEndTime')); return; }

    setError('');
    setLoading(true);

    const data: Activity = {
      title: title.trim(), startTime: startTime + ':00', endTime: endTime + ':00',
      location: location.trim(), organizer: organizer.trim(),
      maxParticipants: maxParticipants === '' ? undefined : Number(maxParticipants),
      status, description: description.trim(), coverImage: coverImage || undefined, currentParticipants: activity?.currentParticipants ?? 0,
    };

    try {
      if (isEdit && activity.id) { await activityApi.update(activity.id, data); } else { await activityApi.create(data); }
      onSuccess(); onClose();
    } catch (err: any) { setError(err.response?.data?.message || t('activities.errorFailed')); } finally { setLoading(false); }
  };

  return (
    <Modal title={isEdit ? t('activities.editActivity') : t('activities.addActivity')} open={open} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-rose-500 text-xs bg-rose-50 py-2 px-3 rounded-lg">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldTitle')} <span className="text-rose-500">*</span></label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('activities.placeholderTitle')}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldStartTime')} <span className="text-rose-500">*</span></label>
            <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldEndTime')} <span className="text-rose-500">*</span></label>
            <input type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldLocation')}</label>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t('activities.placeholderLocation')}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldOrganizer')}</label>
            <input type="text" value={organizer} onChange={(e) => setOrganizer(e.target.value)} placeholder={t('activities.placeholderOrganizer')}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldMaxParticipants')}</label>
            <input type="number" value={maxParticipants} onChange={(e) => setMaxParticipants(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder={t('activities.placeholderMaxParticipants')} min={0}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldStatus')}</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20 bg-white">
              {ACTIVITY_STATUSES.map((s) => (<option key={s} value={s}>{t(STATUS_LABEL_MAP[s] || s)}</option>))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">封面图片</label>
          <ImageUpload value={coverImage} onChange={setCoverImage} dir="activities" placeholder="点击上传活动封面图" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t('activities.fieldDescription')}</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('activities.placeholderDescription')} rows={3}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none" />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="secondary" onClick={onClose} type="button">{t('common.cancel')}</Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 size={14} className="animate-spin" />}{loading ? t('common.saving') : t('common.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
