import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useClientAuthStore } from '../../store/clientAuthStore';
import { clientApi } from '../../api/clientAuth';
import {
  Building2,
  LogOut,
  FolderKanban,
  FileText,
  DollarSign,
  Calendar,
  ChevronRight,
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  deadline: string | null;
  budget: number | null;
  total_tasks: number;
  completed_tasks: number;
  total_invoices: number;
  paid_invoices: number;
  total_invoiced: number;
  total_paid: number;
  created_at: string;
}

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-blue-100 text-blue-700',
  on_hold: 'bg-gray-100 text-gray-700',
};

export function ClientDashboardPage() {
  const navigate = useNavigate();
  const { client, logout } = useClientAuthStore();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = useClientAuthStore.getState();
    if (!stored.token) {
      navigate('/client');
      return;
    }

    clientApi.getProjects()
      .then((data) => setProjects(data.projects))
      .catch(() => {
        useClientAuthStore.getState().logout();
        navigate('/client');
      })
      .finally(() => setIsLoading(false));
  }, [navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/client');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">Client Portal</h1>
                <p className="text-sm text-gray-500">Welcome, {client?.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">My Projects</h2>
          <p className="text-gray-500 mt-1">Track progress of your projects</p>
        </div>

        {projects.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FolderKanban className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No Projects Yet</h3>
            <p className="text-gray-500 mt-1">You don't have any projects assigned yet.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/client/projects/${project.id}`}
                className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          statusColors[project.status] || 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                    {project.description && (
                      <p className="text-gray-500 text-sm mb-4">{project.description}</p>
                    )}

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div className="flex items-center gap-2 text-sm">
                        <FolderKanban className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          <span className="font-medium text-gray-900">{project.completed_tasks}</span>
                          /{project.total_tasks} Tasks
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {project.paid_invoices}/{project.total_invoices} Invoices
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {formatCurrency(project.total_paid)} / {formatCurrency(project.total_invoiced)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {project.deadline ? `Due ${formatDate(project.deadline)}` : 'No deadline'}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-500">Progress</span>
                        <span className="font-medium text-gray-900">{project.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}