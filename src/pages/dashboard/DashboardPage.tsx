import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ActivityFeed } from '../../components/activity/ActivityFeed';
import { Badge } from '../../components/ui/Badge';
import { taskApi } from '../../api/tasks';
import { workReportApi } from '../../api/workReports';
import { formatCurrency, formatDate } from '../../lib/utils';
import { FolderKanban, Users, DollarSign, FileText, TrendingUp, Clock, CheckCircle, Plus } from 'lucide-react';
import type { DashboardStats, Task, TaskStatus } from '../../types';
import { dashboardApi } from '../../api/dashboard';

const taskStatusColors: Record<TaskStatus, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
  todo: 'gray',
  doing: 'warning',
  review: 'info',
  needs_revision: 'danger',
  done: 'success',
};

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    task_id: '',
    work_date: new Date().toISOString().split('T')[0],
    hours_worked: '',
    description: '',
    result_url: '',
  });

  useEffect(() => {
    dashboardApi.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpdateTaskStatus = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await taskApi.updateStatus(taskId, newStatus);
      setStats((prev) => {
        if (!prev) return prev;
        const updateInArray = (tasks: Task[]) =>
          tasks.map((t) => t.id === taskId ? { ...t, status: newStatus } : t);
        return {
          ...prev,
          my_pending_tasks: updateInArray(prev.my_pending_tasks),
          my_tasks_today: updateInArray(prev.my_tasks_today),
        };
      });
    } catch {
      console.error('Failed to update task');
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Parameters<typeof workReportApi.create>[0] = {
        work_date: reportForm.work_date,
        description: reportForm.description,
      };
      if (reportForm.task_id) payload.task_id = reportForm.task_id;
      if (reportForm.hours_worked) payload.hours_worked = Number(reportForm.hours_worked);
      if (reportForm.result_url) payload.result_url = reportForm.result_url;

      await workReportApi.create(payload);
      setIsReportModalOpen(false);
      setReportForm({ task_id: '', work_date: new Date().toISOString().split('T')[0], hours_worked: '', description: '', result_url: '' });
    } catch {
      console.error('Failed to submit report');
    }
  };

  if (isLoading) {
    return <div className="animate-pulse">Loading dashboard...</div>;
  }

  const isAdmin = stats?.role === 'super_admin';

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">My Dashboard</h2>
          <Button onClick={() => setIsReportModalOpen(true)}>
            <Plus size={18} className="mr-2" />Buat Laporan
          </Button>
        </div>
          <p className="text-gray-600 mt-1">
            {stats?.jobdesk ? `Jobdesk: ${stats.jobdesk}` : 'Team Member'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-primary/10 border-primary/20">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/20"><Clock size={24} className="text-primary" /></div>
              <div>
                <p className="text-sm text-primary/80">Total Task Saya</p>
                <p className="text-2xl font-bold text-primary">{stats?.total_tasks || 0}</p>
              </div>
            </div>
          </Card>
          <Card className="bg-yellow-50 border-yellow-200">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-yellow-100"><TrendingUp size={24} className="text-yellow-600" /></div>
              <div>
                <p className="text-sm text-yellow-700">Pending</p>
                <p className="text-2xl font-bold text-yellow-900">{stats?.pending_tasks || 0}</p>
              </div>
            </div>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-100"><CheckCircle size={24} className="text-green-600" /></div>
              <div>
                <p className="text-sm text-green-700">Task Hari Ini</p>
                <p className="text-2xl font-bold text-green-900">{stats?.my_tasks_today?.length || 0}</p>
              </div>
            </div>
          </Card>
        </div>

        {stats?.my_tasks_today && stats.my_tasks_today.length > 0 && (
          <Card padding="none">
            <div className="px-4 py-3 border-b font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={16} className="text-primary" />
              Task Hari Ini
            </div>
            <div className="divide-y divide-gray-100">
              {stats.my_tasks_today.map((task) => (
                <TaskRow key={task.id} task={task} onUpdate={handleUpdateTaskStatus} />
              ))}
            </div>
          </Card>
        )}

        {stats?.my_pending_tasks && stats.my_pending_tasks.length > 0 && (
          <Card padding="none">
            <div className="px-4 py-3 border-b font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp size={16} className="text-yellow-600" />
              Semua Task Pending
            </div>
            <div className="divide-y divide-gray-100">
              {stats.my_pending_tasks.map((task) => (
                <TaskRow key={task.id} task={task} onUpdate={handleUpdateTaskStatus} />
              ))}
            </div>
          </Card>
        )}

        {(!stats?.my_pending_tasks || stats.my_pending_tasks.length === 0) && (
          <Card className="text-center py-8 text-gray-500">
            Tidak ada task yang ditugaskan ke kamu saat ini.
          </Card>
        )}

        {/* Report Modal */}
        <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title="Buat Laporan Kerja" size="lg">
          <form onSubmit={handleSubmitReport} className="space-y-4">
            {stats?.my_pending_tasks && stats.my_pending_tasks.length > 0 && (
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Task (opsional)</label>
                <select
                  value={reportForm.task_id}
                  onChange={(e) => setReportForm({ ...reportForm, task_id: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">-- Tanpa task --</option>
                  {stats.my_pending_tasks.map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Tanggal</label>
                <input
                  type="date"
                  value={reportForm.work_date}
                  onChange={(e) => setReportForm({ ...reportForm, work_date: e.target.value })}
                  required
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Jam Kerja</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={reportForm.hours_worked}
                  onChange={(e) => setReportForm({ ...reportForm, hours_worked: e.target.value })}
                  placeholder="0"
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Deskripsi Pekerjaan *</label>
              <textarea
                value={reportForm.description}
                onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                rows={4}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Jelaskan pekerjaan yang kamu kerjakan..."
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Link Hasil (opsional)</label>
              <input
                type="url"
                value={reportForm.result_url}
                onChange={(e) => setReportForm({ ...reportForm, result_url: e.target.value })}
                placeholder="https://figma.com/file/..., https://drive.google.com/..."
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsReportModalOpen(false)} className="flex-1">Batal</Button>
              <Button type="submit" className="flex-1">Kirim Laporan</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Projects', value: stats?.total_projects || 0, icon: FolderKanban, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Projects', value: stats?.active_projects || 0, icon: Clock, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Clients', value: stats?.total_clients || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Income', value: formatCurrency(stats?.total_income || 0), icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Expense', value: formatCurrency(stats?.total_expense || 0), icon: DollarSign, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Profit', value: formatCurrency(stats?.profit || 0), icon: TrendingUp, color: 'text-primary', bg: 'bg-indigo-50' },
    { label: 'Pending Tasks', value: stats?.pending_tasks || 0, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Unpaid Invoices', value: stats?.unpaid_invoices || 0, icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Overview of your agency performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon size={24} className={stat.color} />
              </div>
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Quick Actions</h3>
          <div className="space-y-2">
            <a href="/projects" className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium">+ New Project</a>
            <a href="/clients" className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium">+ Add Client</a>
            <a href="/financial" className="block p-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm font-medium">+ Add Transaction</a>
          </div>
        </Card>
        <div className="md:col-span-2">
          <ActivityFeed limit={5} />
        </div>
      </div>
    </div>
  );
}

function TaskRow({ task, onUpdate }: { task: Task; onUpdate: (id: string, status: TaskStatus) => void }) {
  const nextStatus: Record<TaskStatus, TaskStatus | null> = {
    todo: 'doing',
    doing: 'review',
    review: 'done',
    needs_revision: 'doing',
    done: null,
  };

  const next = nextStatus[task.status];
  const labelNext: Record<string, string> = {
    doing: 'Mulai',
    review: 'Kirim Review',
    needs_revision: 'Revisi',
    done: 'Selesai',
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
        <div className="flex items-center gap-2 mt-1">
          {task.project && <span className="text-xs text-gray-500">{task.project.title}</span>}
          {task.due_date && (
            <span className="text-xs text-gray-400">Due: {formatDate(task.due_date)}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 ml-4">
        <Badge variant={taskStatusColors[task.status]}>{task.status}</Badge>
        {next && (
          <button
            onClick={() => onUpdate(task.id, next)}
            className="px-3 py-1 text-xs font-medium bg-primary text-white rounded-full hover:bg-primary/90 transition-colors"
          >
            {labelNext[next]}
          </button>
        )}
      </div>
    </div>
  );
}
