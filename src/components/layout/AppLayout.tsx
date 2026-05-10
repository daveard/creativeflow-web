import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCallback, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Avatar } from '../ui/Avatar';
import { NotificationBell } from './NotificationBell';
import { authApi } from '../../api/auth';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  DollarSign,
  FileText,
  Settings,
  LogOut,
  Menu,
  FileText as ReportIcon,
  UserCog,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useUIStore } from '../../store/uiStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['super_admin', 'team_member'] },
  { to: '/clients', icon: Users, label: 'Clients', roles: ['super_admin'] },
  { to: '/projects', icon: FolderKanban, label: 'Projects', roles: ['super_admin'] },
  { to: '/financial', icon: DollarSign, label: 'Financial', roles: ['super_admin'] },
  { to: '/invoices', icon: FileText, label: 'Invoices', roles: ['super_admin'] },
  { to: '/reports', icon: ReportIcon, label: 'Reports', roles: ['super_admin'] },
  { to: '/team', icon: UserCog, label: 'Team Members', roles: ['super_admin'] },
  { to: '/settings', icon: Settings, label: 'Settings', roles: ['super_admin', 'team_member'] },
];

export function AppLayout() {
  const { user, logout, setUser, token } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  useEffect(() => {
    if (!user && token) {
      authApi.me()
        .then((res) => setUser(res.user))
        .catch(() => handleLogout());
    }
  }, [handleLogout, setUser, user, token]);

  const visibleNavItems = navItems.filter((item) =>
    item.roles.includes(user?.role || '')
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={cn(
          'flex flex-col bg-[#0b0f19] border-r border-slate-800/60 text-slate-300 transition-all duration-300 shadow-xl',
          sidebarOpen ? 'w-64' : 'w-20'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/60 bg-slate-950/20">
          <button onClick={toggleSidebar} className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-white lg:hidden">
            <Menu size={20} />
          </button>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-2 ring-white/10 transition-transform duration-300 hover:rotate-6">
            <span className="text-white font-extrabold text-xs tracking-wider">CF</span>
          </div>
          {sidebarOpen && (
            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 text-lg tracking-tight">
              CreativeFlow
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto custom-scrollbar">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group relative',
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                )
              }
            >
              <item.icon size={18} className={cn(
                'transition-transform duration-300 group-hover:scale-110',
                sidebarOpen ? '' : 'mx-auto'
              )} />
              {sidebarOpen && <span className="tracking-wide">{item.label}</span>}
              
              {/* Collapsed dot hover indicator */}
              {!sidebarOpen && (
                <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              )}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-slate-800/60 bg-slate-950/20 backdrop-blur-sm">
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-slate-800/20 transition-colors">
            <div className="relative group">
              <Avatar name={user?.name || 'User'} size="sm" className="ring-2 ring-indigo-500/30 transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[#0b0f19]" />
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate tracking-wide">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                {user?.role === 'team_member' && user?.jobdesk && (
                  <p className="text-[10px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full mt-1.5 inline-block">{user.jobdesk}</p>
                )}
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="w-full mt-3 flex items-center justify-start gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
          >
            <LogOut size={18} />
            {sidebarOpen && <span className="tracking-wide">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">
              {visibleNavItems.find((n) => location.pathname.startsWith(n.to))?.label || 'Dashboard'}
            </h1>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <span className="text-sm text-gray-600">{user?.agency?.name}</span>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
