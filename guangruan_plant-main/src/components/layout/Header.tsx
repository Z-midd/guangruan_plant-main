import { today } from '../../utils/format';

const titles: Record<string, string> = {
  dashboard: '首页数据看板',
  plants: '绿植信息管理',
  articles: '养护知识库管理',
  adoptions: '领养申请审核',
  activities: '校园活动管理',
  diaries: '生长日记审核',
  users: '用户管理 (学生/志愿者)',
  points: '积分兑换管理',
};

export function Header({ page, adminName }: { page: string; adminName: string }) {
  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-8 sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-2">
        <h1 className="text-sm font-medium text-slate-500">
          广州软件学院绿植领养与养护管理系统 / <span className="text-primary font-bold">{titles[page] || page}</span>
        </h1>
      </div>
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <span>{today()}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-light border border-primary/20 flex items-center justify-center text-primary-dark font-bold text-xs">管</div>
          <span className="text-xs font-bold text-slate-700 hidden sm:block">{adminName}</span>
        </div>
      </div>
    </header>
  );
}
