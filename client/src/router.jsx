import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { WorkspacesPage } from './pages/WorkspacesPage';
import { WorkspaceDetailPage } from './pages/WorkspaceDetailPage';

function Protected() { const token = useAuthStore((state) => state.token); const location = useLocation(); return token ? <AppShell /> : <Navigate to="/login" state={{ from: location }} replace />; }
export const router = createBrowserRouter([{ path: '/login', element: <AuthPage mode="login" /> }, { path: '/register', element: <AuthPage mode="register" /> }, { element: <Protected />, children: [{ path: '/', element: <DashboardPage /> }, { path: '/workspaces', element: <WorkspacesPage /> }, { path: '/workspaces/:workspaceId', element: <WorkspaceDetailPage /> }] }, { path: '*', element: <Navigate to="/" replace /> }]);
