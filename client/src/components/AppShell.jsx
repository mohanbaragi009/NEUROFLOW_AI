import { Link, NavLink, Outlet } from 'react-router-dom';
import { BrainCircuit, FolderKanban, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export function AppShell() {
  const { user, logout } = useAuthStore();
  return <div className="app-shell"><aside><Link className="brand" to="/"><BrainCircuit /> NeuroFlow</Link><nav><NavLink to="/"><LayoutDashboard /> Dashboard</NavLink><NavLink to="/workspaces"><FolderKanban /> Workspaces</NavLink></nav><div className="account"><span>{user?.name}</span><button className="icon-button" onClick={logout} title="Log out"><LogOut /></button></div></aside><main><Outlet /></main></div>;
}
