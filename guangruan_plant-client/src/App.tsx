import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import AdminDashboard from './admin/AdminDashboard';
import { ClientLayout } from './client/layouts/ClientLayout';
import Home from './client/pages/Home';
import Plants from './client/pages/Plants';
import PlantDetail from './client/pages/Plants/Detail';
import { Knowledge } from './client/pages/Knowledge';
import { Mall } from './client/pages/Mall';
import { Activities } from './client/pages/Activities';
import ActivityDetail from './client/pages/Activities/Detail';
import { Profile } from './client/pages/Profile';
import { Login } from './client/pages/Login';
import RegisterPage from './client/pages/Login/RegisterPage';
import OrdersPage from './client/pages/Orders';
import AdoptionRecordsPage from './client/pages/AdoptionRecords';
import DiariesPage from './client/pages/Diaries';
import NotificationsPage from './client/pages/Notifications';
import MyActivitiesPage from './client/pages/MyActivities';

const App = () => {
  const { isAuthenticated, loading, checkToken } = useAuthStore();

  useEffect(() => {
    checkToken();
  }, [checkToken]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/" element={isAuthenticated ? <ClientLayout /> : <Navigate to="/login" />}>
          <Route index element={<Navigate to="/home" replace />} />
          <Route path="home" element={<Home />} />
          <Route path="plants" element={<Plants />} />
          <Route path="plants/:id" element={<PlantDetail />} />
          <Route path="knowledge" element={<Knowledge />} />
          <Route path="activities" element={<Activities />} />
          <Route path="activities/:id" element={<ActivityDetail />} />
          <Route path="mall" element={<Mall />} />
          <Route path="profile" element={<Profile />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="adoption-records" element={<AdoptionRecordsPage />} />
          <Route path="diaries" element={<DiariesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="my-activities" element={<MyActivitiesPage />} />
        </Route>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/home" /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/home" /> : <RegisterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
