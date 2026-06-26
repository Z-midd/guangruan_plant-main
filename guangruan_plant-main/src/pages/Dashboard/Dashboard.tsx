import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Heart, Users, Clock, CalendarCheck } from 'lucide-react';
import { dashboardApi } from '../../api/dashboard';
import type { DashboardStats } from '../../types';
import { Card } from '../../components/ui';
import { Spinner } from '../../components/ui';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
}

function StatCard({ title, value, icon, accent }: StatCardProps) {
  const { t } = useTranslation();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="group hover:border-primary/20 transition-colors cursor-default">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              {title}
            </p>
            <p className="text-3xl font-bold text-slate-800 tracking-tight">{value.toLocaleString()}</p>
          </div>
          <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', accent)}>
            {icon}
          </div>
        </div>
        <p className="text-[10px] text-slate-400 font-medium mt-3 uppercase tracking-wide">
          {'↑'} {t('common.realtimeData')}
        </p>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const chartData = [
    { name: t('dashboard.weekMon'), count: 40 },
    { name: t('dashboard.weekTue'), count: 55 },
    { name: t('dashboard.weekWed'), count: 68 },
    { name: t('dashboard.weekThu'), count: 72 },
    { name: t('dashboard.weekFri'), count: 90 },
    { name: t('dashboard.weekSat'), count: 78 },
    { name: t('dashboard.weekSun'), count: 85 },
  ];

  const popularPlants = [
    { name: t('categories.plant.succulent'), adoptions: 128, color: 'bg-primary' },
    { name: t('categories.plant.foliage'), adoptions: 96, color: 'bg-emerald-400' },
    { name: t('categories.plant.cactus'), adoptions: 84, color: 'bg-amber-400' },
    { name: t('categories.plant.chlorophytum'), adoptions: 63, color: 'bg-sky-400' },
    { name: t('categories.plant.asparagus'), adoptions: 51, color: 'bg-violet-400' },
  ];

  const maxAdoptions = popularPlants[0]?.adoptions ?? 1;

  useEffect(() => {
    let cancelled = false;
    const fetchStats = async () => {
      try {
        const res = await dashboardApi.getStats();
        if (!cancelled) {
          setStats(res.data.data);
        }
      } catch {
        if (!cancelled) {
          setStats({
            adoptionCount: 0,
            userCount: 0,
            pendingCount: 0,
            activityCount: 0,
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchStats();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const safeStats = stats ?? { adoptionCount: 0, userCount: 0, pendingCount: 0, activityCount: 0 };

  return (
    <div className="p-6 space-y-6">
      {/* Page title */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-lg font-bold text-slate-800">{t('dashboard.title')}</h1>
        <p className="text-xs text-slate-400 mt-1">{t('dashboard.subtitle')}</p>
      </motion.div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.adoptionTotal')}
          value={safeStats.adoptionCount}
          icon={<Heart size={18} className="text-white" />}
          accent="bg-primary"
        />
        <StatCard
          title={t('dashboard.userTotal')}
          value={safeStats.userCount}
          icon={<Users size={18} className="text-white" />}
          accent="bg-sky-400"
        />
        <StatCard
          title={t('dashboard.pendingCount')}
          value={safeStats.pendingCount}
          icon={<Clock size={18} className="text-white" />}
          accent="bg-amber-400"
        />
        <StatCard
          title={t('dashboard.activityTotal')}
          value={safeStats.activityCount}
          icon={<CalendarCheck size={18} className="text-white" />}
          accent="bg-emerald-400"
        />
      </div>

      {/* Charts and Ranking Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <Card title={t('dashboard.chartTitle')}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value}`, t('dashboard.chartLegend')]}
                  labelStyle={{ fontWeight: 600, marginBottom: '4px', color: '#475569' }}
                />
                <Bar
                  dataKey="count"
                  fill="currentColor"
                  className="fill-primary"
                  radius={[8, 8, 0, 0]}
                  barSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Popular Plants Ranking */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card title={t('dashboard.rankingTitle')}>
            <div className="space-y-4">
              {popularPlants.map((plant, idx) => {
                const pct = Math.round((plant.adoptions / maxAdoptions) * 100);
                return (
                  <div key={plant.name} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            'text-[10px] font-bold w-5 h-5 rounded-md flex items-center justify-center',
                            idx < 3
                              ? 'bg-primary text-white'
                              : 'bg-slate-100 text-slate-400',
                          )}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-xs font-medium text-slate-700">{plant.name}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {plant.adoptions} {t('common.times')}
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-700', plant.color)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
