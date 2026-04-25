import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import TrackerPage from './pages/dashboard/TrackerPage';
import PeopleFinderPage from './pages/dashboard/PeopleFinderPage';
import EmailGeneratorPage from './pages/dashboard/EmailGeneratorPage';
import PrepKitPage from './pages/dashboard/PrepKitPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/signup" element={<Signup />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="tracker" replace />} />
        <Route path="tracker" element={<TrackerPage />} />
        <Route path="people-finder" element={<PeopleFinderPage />} />
        <Route path="email-generator" element={<EmailGeneratorPage />} />
        <Route path="prep-kit" element={<PrepKitPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard/tracker" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
