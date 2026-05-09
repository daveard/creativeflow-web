import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCallback, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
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
          'flex flex-col bg-white border-r border-gray-200 transition-all duration-300',
          sidebarOpen ? 'w-64' : 'w-20'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b">
          <button onClick={toggleSidebar} className="p-1.5 rounded-lg hover:bg-gray-100 lg:hidden">
            <Menu size={20} />
          </button>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-sm">CF</span>
          </div>
          {sidebarOpen && (
            <span className="font-semibold text-gray-900">CreativeFlow</span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                )
              }
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-3 border-t">
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar name={user?.name || 'User'} size="sm" />
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                {user?.role === 'team_member' && user?.jobdesk && (
                  <p className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full mt-1 inline-block">{user.jobdesk}</p>
                )}
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full mt-2 justify-start text-gray-600"
          >
            <LogOut size={18} className="mr-2" />
            {sidebarOpen && 'Logout'}
          </Button>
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
