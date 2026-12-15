import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Approvals from './pages/Approvals';
import Agents from './pages/Agents';
import Logs from './pages/Logs';
import SystemHealth from './pages/SystemHealth';
import Vault from './pages/Vault';
import Settings from './pages/Settings';
import Docs from './pages/Docs';

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#060a12]" role="status"><div className="flex flex-col items-center gap-3"><span className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-teal-400" aria-hidden /><p className="text-sm text-slate-400">HypeOrbit V99 yükleniyor…</p></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Protected><Layout /></Protected>}>
            <Route index element={<Dashboard />} />
            <Route path="gorevler" element={<Tasks />} />
            <Route path="onaylar" element={<Approvals />} />
            <Route path="ajanlar" element={<Agents />} />
            <Route path="gunlukler" element={<Logs />} />
            <Route path="sistem" element={<SystemHealth />} />
            <Route path="vault" element={<Vault />} />
            <Route path="ayarlar" element={<Settings />} />
            <Route path="kurulum" element={<Docs />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
