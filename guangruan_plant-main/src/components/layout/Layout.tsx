import React, { useState } from 'react';
import { Menu, Sprout } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../utils/cn';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

type PageKey = 'dashboard' | 'plants' | 'adoptions' | 'articles' | 'activities' | 'diaries' | 'users' | 'points' | 'security';

interface LayoutProps {
  children: (page: PageKey) => React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [page, setPage] = useState<PageKey>('dashboard');
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const adminName = useAuthStore((s) => s.adminName);

  return (
    <div className="flex min-h-screen bg-background font-sans text-text-main">
      <Sidebar current={page} onNavigate={setPage} />
      <main className="flex-1 flex flex-col min-w-0">
        <Header page={page} adminName={adminName} />
        <div className="p-8 pb-12 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {children(page)}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <button onClick={toggleSidebar}
        className="fixed bottom-6 right-6 w-12 h-12 bg-white border border-slate-200 rounded-full shadow-lg flex items-center justify-center text-slate-500 hover:text-emerald-500 z-50 transition-transform active:scale-95">
        <Menu size={24} />
      </button>
    </div>
  );
}

export type { PageKey };
