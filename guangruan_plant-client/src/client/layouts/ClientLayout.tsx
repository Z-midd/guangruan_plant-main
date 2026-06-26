import React from 'react';
import { Outlet } from 'react-router-dom';
import { TabNavigation } from '../components/TabNavigation';
import { ScrollToTop } from '../components/ScrollToTop';
import { LanguageSwitch } from '../../components/LanguageSwitch';

export const ClientLayout = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-20 max-w-md mx-auto relative shadow-2xl">
      <ScrollToTop />
      <div className="sticky top-0 z-50 flex justify-end px-4 pt-3">
        <LanguageSwitch />
      </div>
      <main>
        <Outlet />
      </main>
      <TabNavigation />
    </div>
  );
};
