import {
  LayoutDashboard, Sprout, FileCheck, BookOpen,
  Calendar, Camera, Users, ShoppingBag, LogOut,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';

type PageKey = 'dashboard' | 'plants' | 'adoptions' | 'articles' | 'activities' | 'diaries' | 'users' | 'points';

const navItems: { key: PageKey; icon: any; label: string; section: string }[] = [
  { key: 'dashboard', icon: LayoutDashboard, label: '首页数据看板', section: '核心功能' },
  { key: 'plants', icon: Sprout, label: '绿植信息管理', section: '核心功能' },
  { key: 'adoptions', icon: FileCheck, label: '领养申请审核', section: '核心功能' },
  { key: 'articles', icon: BookOpen, label: '养护知识管理', section: '内容与活动' },
  { key: 'activities', icon: Calendar, label: '校园活动管理', section: '内容与活动' },
  { key: 'diaries', icon: Camera, label: '生长日记审核', section: '内容与活动' },
  { key: 'users', icon: Users, label: '用户管理 (学生/志愿者)', section: '运营配置' },
  { key: 'points', icon: ShoppingBag, label: '积分兑换管理', section: '运营配置' },
];

export function Sidebar({ current, onNavigate }: { current: PageKey; onNavigate: (k: PageKey) => void }) {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const { adminName, logout } = useAuthStore();

  const sections = [...new Set(navItems.map((i) => i.section))];

  return (
    <aside className={cn("bg-white border-r border-border transition-all duration-300 flex flex-col z-40 sticky top-0 h-screen", sidebarOpen ? "w-64" : "w-16")}>
      <div className="h-16 flex items-center px-6 border-b border-border overflow-hidden text-primary shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"><Sprout size={18} /></div>
          {sidebarOpen && <span className="font-bold text-primary-dark text-[11px] uppercase tracking-wider whitespace-nowrap">绿植领养管理系统</span>}
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-6 custom-scrollbar">
        {sections.map((section) => (
          <div key={section}>
            <div className={cn("px-6 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest", !sidebarOpen && "hidden")}>{section}</div>
            <div className="mb-6">
              {navItems.filter((i) => i.section === section).map((item) => (
                <button key={item.key} onClick={() => onNavigate(item.key)}
                  className={cn("w-full flex items-center gap-3 px-6 py-2.5 text-xs font-medium transition-all border-r-4",
                    current === item.key ? "bg-primary-light text-primary-dark border-primary" : "text-slate-500 hover:bg-primary-faint border-transparent hover:text-primary")}>
                  <item.icon size={16} className={current === item.key ? "text-primary-dark" : "text-slate-400"} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-4 border-t border-border bg-border-light">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center text-primary-dark font-bold text-xs shrink-0">管</div>
          {sidebarOpen && <div className="flex flex-col min-w-0"><span className="text-xs font-bold text-slate-700 truncate">{adminName}</span><span className="text-[10px] text-slate-400 uppercase truncate">系统管理员</span></div>}
        </div>
        <button onClick={logout}
          className={cn("mt-4 w-full flex items-center gap-3 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-all", !sidebarOpen && "justify-center px-0")}>
          <LogOut size={14} />{sidebarOpen && <span>注销退出</span>}
        </button>
      </div>
    </aside>
  );
}
