import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { AppLayout } from './components/layout/AppLayout';
import { ToastContainer } from './components/ui/Toast';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ClientListPage } from './pages/clients/ClientListPage';
import { ProjectListPage } from './pages/projects/ProjectListPage';
import { ProjectBoardPage } from './pages/projects/ProjectBoardPage';
import { FinancialPage } from './pages/financial/FinancialPage';
import { InvoiceListPage } from './pages/invoices/InvoiceListPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { TeamMembersPage } from './pages/team/TeamMembersPage';
import { ClientLoginPage } from './pages/client-portal/ClientLoginPage';
import { ClientDashboardPage } from './pages/client-portal/ClientDashboardPage';
import { ClientProjectDetailPage } from './pages/client-portal/ClientProjectDetailPage';
import { useClientAuthStore } from './store/clientAuthStore';

// Protected route wrapper for agency users
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Protected route wrapper for client portal
function ClientProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useClientAuthStore((s) => s.token);
  if (!token) return <Navigate to="/client" replace />;
  return <>{children}</>;
}

const router = createBrowserRouter([
  // Public routes
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },

  // Client Portal Routes (separate, no agency layout)
  { path: '/client', element: <ClientLoginPage /> },
  {
    path: '/client/dashboard',
    element: (
      <ClientProtectedRoute>
        <ClientDashboardPage />
      </ClientProtectedRoute>
    ),
  },
  {
    path: '/client/projects/:id',
    element: (
      <ClientProtectedRoute>
        <ClientProjectDetailPage />
      </ClientProtectedRoute>
    ),
  },

  // Protected agency routes
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'clients', element: <ClientListPage /> },
      { path: 'projects', element: <ProjectListPage /> },
      { path: 'projects/:id', element: <ProjectBoardPage /> },
      { path: 'financial', element: <FinancialPage /> },
      { path: 'invoices', element: <InvoiceListPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'team', element: <TeamMembersPage /> },
    ],
  },
]);

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer />
    </>
  );
}
