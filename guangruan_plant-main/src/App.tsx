import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from './store/useAuthStore';
import { Layout } from './components/layout/Layout';
import type { PageKey } from './components/layout/Layout';
import LoginPage from './pages/Login/LoginPage';
import RegisterPage from './pages/Login/RegisterPage';
import Dashboard from './pages/Dashboard/Dashboard';
import PlantList from './pages/PlantManagement/PlantList';
import ArticleList from './pages/ArticleManagement/ArticleList';
import AdoptionList from './pages/AdoptionReview/AdoptionList';
import ActivityList from './pages/ActivityManagement/ActivityList';
import DiaryList from './pages/DiaryManagement/DiaryList';
import UserList from './pages/UserManagement/UserList';
import ProductList from './pages/ProductManagement/ProductList';
import SecurityLogList from './pages/SecurityLog/SecurityLogList';

export default function App() {
  const { isLoggedIn, loading, checkToken } = useAuthStore();
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    checkToken();
  }, [checkToken]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 size={40} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!isLoggedIn) {
    if (showRegister) {
      return <RegisterPage onBack={() => setShowRegister(false)} />;
    }
    return (
      <LoginPage
        onSuccess={() => {}}
        onGoRegister={() => setShowRegister(true)}
      />
    );
  }

  return (
    <Layout>
      {(page: PageKey) => {
        switch (page) {
          case 'dashboard': return <Dashboard />;
          case 'plants': return <PlantList />;
          case 'articles': return <ArticleList />;
          case 'adoptions': return <AdoptionList />;
          case 'activities': return <ActivityList />;
          case 'diaries': return <DiaryList />;
          case 'users': return <UserList />;
          case 'points': return <ProductList />;
          case 'security': return <SecurityLogList />;
          default: return <Dashboard />;
        }
      }}
    </Layout>
  );
}
