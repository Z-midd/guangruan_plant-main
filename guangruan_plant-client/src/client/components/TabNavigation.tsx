import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sprout, BookOpen, ShoppingBag, Calendar, User } from 'lucide-react';
import { clsx } from 'clsx';

const TABS = [
  { path: '/home', icon: Home, label: '首页' },
  { path: '/plants', icon: Sprout, label: '领养' },
  { path: '/activities', icon: Calendar, label: '活动' },
  { path: '/knowledge', icon: BookOpen, label: '科普' },
  { path: '/mall', icon: ShoppingBag, label: '商城' },
  { path: '/profile', icon: User, label: '我的' },
];

export const TabNavigation = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[64px] bg-white/95 backdrop-blur-xl border-t border-slate-100/50 flex items-center justify-around px-1 z-[100] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      {TABS.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          className={({ isActive }) =>
            clsx(
              "flex flex-col items-center gap-0.5 py-1.5 px-1.5 rounded-xl transition-all duration-300",
              isActive
                ? "text-emerald-600"
                : "text-slate-400 hover:text-slate-600"
            )
          }
        >
          {({ isActive }) => (
            <>
              <div className={clsx(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300",
                isActive ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30" : ""
              )}>
                <tab.icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className={clsx(
                "text-[9px] font-bold tracking-wide transition-all",
                isActive ? "text-emerald-600" : ""
              )}>{tab.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
