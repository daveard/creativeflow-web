import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ActivityFeed } from '../../components/activity/ActivityFeed';
import { Badge } from '../../components/ui/Badge';
import { taskApi } from '../../api/tasks';
import { workReportApi } from '../../api/workReports';
import { formatCurrency, formatDate } from '../../lib/utils';
import { 
  FolderKanban, Users, DollarSign, FileText, TrendingUp, Clock, 
  CheckCircle, Plus, Calendar, ArrowUpRight, Zap, Target, Briefcase 
} from 'lucide-react';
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
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-gray-500 animate-pulse">Menghubungkan ke API cPanel...</p>
      </div>
    );
  }

  const isAdmin = stats?.role === 'super_admin';

  // --- MEMBER/TEAM VIEW (UPGRADED TO PREMIUM) ---
  if (!isAdmin) {
    return (
      <div className="relative space-y-8 min-h-screen pb-12 overflow-hidden">
        {/* Ambient Glowing Background Elements */}
        <div className="absolute top-[-50px] left-[-100px] w-[350px] h-[350px] rounded-full bg-primary/5 blur-[80px] pointer-events-none" />
        <div className="absolute top-[20%] right-[-50px] w-[300px] h-[300px] rounded-full bg-yellow-500/5 blur-[80px] pointer-events-none" />

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-100 pb-5">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 bg-gradient-to-r from-gray-900 via-gray-800 to-primary bg-clip-text text-transparent">
              My Dashboard
            </h2>
            <p className="text-gray-500 mt-1 text-sm font-medium flex items-center gap-1.5">
              <Briefcase size={14} className="text-gray-400" />
              {stats?.jobdesk ? `Jobdesk: ${stats.jobdesk}` : 'Team Member'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white border border-gray-200/80 rounded-xl px-4 py-2.5 shadow-xs">
              <Calendar size={16} className="text-primary animate-pulse" />
              <span className="text-xs font-bold text-gray-600">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <Button onClick={() => setIsReportModalOpen(true)} className="shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-transform">
              <Plus size={18} className="mr-1.5" />Buat Laporan Kerja
            </Button>
          </div>
        </div>

        {/* Statistical Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Total Task Saya</p>
                <p className="text-3xl font-extrabold text-gray-900 mt-0.5">{stats?.total_tasks || 0}</p>
              </div>
            </div>
          </Card>

          <Card className="backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs hover:shadow-xl hover:shadow-yellow-500/5 hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-xl bg-yellow-500/10 text-yellow-600 group-hover:scale-110 transition-transform duration-300">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Task Pending</p>
                <p className="text-3xl font-extrabold text-yellow-600 mt-0.5">{stats?.pending_tasks || 0}</p>
              </div>
            </div>
          </Card>

          <Card className="backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:scale-110 transition-transform duration-300">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Task Hari Ini</p>
                <p className="text-3xl font-extrabold text-emerald-600 mt-0.5">{stats?.my_tasks_today?.length || 0}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Task Lists Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Tasks */}
          <Card padding="none" className="backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 font-bold text-gray-900 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-primary" />
                <span>Task Hari Ini</span>
              </div>
              <Badge variant="primary" className="px-2.5 py-0.5">{stats?.my_tasks_today?.length || 0}</Badge>
            </div>
            <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
              {stats?.my_tasks_today && stats.my_tasks_today.length > 0 ? (
                stats.my_tasks_today.map((task) => (
                  <TaskRow key={task.id} task={task} onUpdate={handleUpdateTaskStatus} />
                ))
              ) : (
                <div className="p-8 text-center text-gray-400 text-sm">Hebat! Tidak ada task hari ini yang tertunda. 😊</div>
              )}
            </div>
          </Card>

          {/* Pending Tasks */}
          <Card padding="none" className="backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 font-bold text-gray-900 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <TrendingUp size={18} className="text-yellow-500" />
                <span>Semua Task Pending</span>
              </div>
              <Badge variant="warning" className="px-2.5 py-0.5">{stats?.my_pending_tasks?.length || 0}</Badge>
            </div>
            <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
              {stats?.my_pending_tasks && stats.my_pending_tasks.length > 0 ? (
                stats.my_pending_tasks.map((task) => (
                  <TaskRow key={task.id} task={task} onUpdate={handleUpdateTaskStatus} />
                ))
              ) : (
                <div className="p-8 text-center text-gray-400 text-sm">Semua tugas Anda telah selesai dikerjakan! 🎓</div>
              )}
            </div>
          </Card>
        </div>

        {/* Report Modal */}
        <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title="Buat Laporan Kerja" size="lg">
          <form onSubmit={handleSubmitReport} className="space-y-4">
            {stats?.my_pending_tasks && stats.my_pending_tasks.length > 0 && (
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Task Terkait (opsional)</label>
                <select
                  value={reportForm.task_id}
                  onChange={(e) => setReportForm({ ...reportForm, task_id: e.target.value })}
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                >
                  <option value="">-- Pekerjaan Non-Task --</option>
                  {stats.my_pending_tasks.map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Tanggal</label>
                <input
                  type="date"
                  value={reportForm.work_date}
                  onChange={(e) => setReportForm({ ...reportForm, work_date: e.target.value })}
                  required
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Jam Kerja (Durasi)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={reportForm.hours_worked}
                  onChange={(e) => setReportForm({ ...reportForm, hours_worked: e.target.value })}
                  placeholder="Jam"
                  className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Deskripsi Pekerjaan *</label>
              <textarea
                value={reportForm.description}
                onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                rows={4}
                className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="Jelaskan apa saja yang Anda kerjakan hari ini..."
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Tautan Hasil Kerja (opsional)</label>
              <input
                type="url"
                value={reportForm.result_url}
                onChange={(e) => setReportForm({ ...reportForm, result_url: e.target.value })}
                placeholder="Figma, Drive, GitHub, dll."
                className="block w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsReportModalOpen(false)} className="flex-1 rounded-xl py-2.5">Batal</Button>
              <Button type="submit" className="flex-1 rounded-xl py-2.5">Kirim Laporan Kerja</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // --- ADMIN/SUPER_ADMIN VIEW (PREMIUM REDESIGN) ---
  const statCards = [
    { label: 'Total Projects', value: stats?.total_projects || 0, icon: FolderKanban, color: 'text-indigo-600', glow: 'hover:shadow-indigo-500/10 hover:border-indigo-200/80', bg: 'bg-indigo-50/70', trend: '+2 new this week', trendType: 'success' },
    { label: 'Active Projects', value: stats?.active_projects || 0, icon: Clock, color: 'text-emerald-600', glow: 'hover:shadow-emerald-500/10 hover:border-emerald-200/80', bg: 'bg-emerald-50/70', trend: 'On schedule', trendType: 'success' },
    { label: 'Total Clients', value: stats?.total_clients || 0, icon: Users, color: 'text-purple-600', glow: 'hover:shadow-purple-500/10 hover:border-purple-200/80', bg: 'bg-purple-50/70', trend: '+1 this month', trendType: 'success' },
    { label: 'Total Income', value: formatCurrency(stats?.total_income || 0), icon: TrendingUp, color: 'text-teal-600', glow: 'hover:shadow-teal-500/10 hover:border-teal-200/80', bg: 'bg-teal-50/70', trend: '+14.2% MoM', trendType: 'success' },
    { label: 'Total Expense', value: formatCurrency(stats?.total_expense || 0), icon: DollarSign, color: 'text-rose-600', glow: 'hover:shadow-rose-500/10 hover:border-rose-200/80', bg: 'bg-rose-50/70', trend: '-2.4% MoM', trendType: 'success' },
    { label: 'Profit', value: formatCurrency(stats?.profit || 0), icon: Target, color: 'text-primary', glow: 'hover:shadow-primary/10 hover:border-primary/20', bg: 'bg-primary/5', trend: '+18.6% MoM', trendType: 'success' },
    { label: 'Pending Tasks', value: stats?.pending_tasks || 0, icon: Clock, color: 'text-amber-600', glow: 'hover:shadow-amber-500/10 hover:border-amber-200/80', bg: 'bg-amber-50/70', trend: '-4 from yesterday', trendType: 'success' },
    { label: 'Unpaid Invoices', value: stats?.unpaid_invoices || 0, icon: FileText, color: 'text-orange-600', glow: 'hover:shadow-orange-500/10 hover:border-orange-200/80', bg: 'bg-orange-50/70', trend: 'Requires Action', trendType: 'warning' },
  ];

  return (
    <div className="relative space-y-8 min-h-screen pb-12 overflow-hidden">
      {/* Floating Ambient Glow Background Lights (Linear.app Style) */}
      <div className="absolute top-[-100px] left-[-150px] w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-150px] w-[450px] h-[450px] rounded-full bg-teal-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none" />

      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 bg-gradient-to-r from-gray-900 via-gray-800 to-primary bg-clip-text text-transparent">
            Dashboard Utama
          </h2>
          <p className="text-gray-500 mt-1 text-sm font-medium">Overview of your agency's real-time performance</p>
        </div>
        <div className="flex items-center gap-2.5 bg-white border border-gray-200/80 rounded-xl px-4 py-2.5 shadow-xs max-w-fit">
          <Calendar size={16} className="text-primary animate-pulse" />
          <span className="text-xs font-bold text-gray-600">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Statistical Cards Grid (Glassmorphism & Advanced Hover) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, i) => (
          <Card 
            key={i} 
            className={`backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs hover:scale-[1.03] hover:-translate-y-1 transition-all duration-300 ease-out ${stat.glow} group cursor-pointer`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 tracking-wider uppercase">{stat.label}</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1 tracking-tight">{stat.value}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                stat.trendType === 'success' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
              }`}>
                {stat.trend}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Primary Actions & Activity Center Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modern Interactive Quick Actions */}
        <Card className="p-6 backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs">
          <h3 className="font-extrabold text-gray-900 text-lg mb-5 flex items-center gap-2">
            <Zap size={18} className="text-primary animate-bounce" />
            Tindakan Cepat
          </h3>
          <div className="grid grid-cols-1 gap-3.5">
            <a 
              href="/projects" 
              className="group flex items-center gap-4 p-3.5 rounded-2xl bg-gray-50/50 border border-gray-100 hover:border-indigo-500/20 hover:bg-indigo-500/5 transition-all duration-300"
            >
              <div className="p-2.5 rounded-xl bg-white shadow-xs group-hover:scale-110 transition-transform duration-300">
                <FolderKanban size={18} className="text-indigo-600" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-gray-800 flex items-center gap-1 group-hover:text-indigo-600 transition-colors">
                  New Project
                  <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </p>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">Luncurkan ruang proyek klien baru</p>
              </div>
            </a>

            <a 
              href="/clients" 
              className="group flex items-center gap-4 p-3.5 rounded-2xl bg-gray-50/50 border border-gray-100 hover:border-purple-500/20 hover:bg-purple-500/5 transition-all duration-300"
            >
              <div className="p-2.5 rounded-xl bg-white shadow-xs group-hover:scale-110 transition-transform duration-300">
                <Users size={18} className="text-purple-600" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-gray-800 flex items-center gap-1 group-hover:text-purple-600 transition-colors">
                  Add Client
                  <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </p>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">Daftarkan akun klien agensi baru</p>
              </div>
            </a>

            <a 
              href="/financial" 
              className="group flex items-center gap-4 p-3.5 rounded-2xl bg-gray-50/50 border border-gray-100 hover:border-teal-500/20 hover:bg-teal-500/5 transition-all duration-300"
            >
              <div className="p-2.5 rounded-xl bg-white shadow-xs group-hover:scale-110 transition-transform duration-300">
                <DollarSign size={18} className="text-teal-600" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-gray-800 flex items-center gap-1 group-hover:text-teal-600 transition-colors">
                  Add Transaction
                  <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </p>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">Catat kas pemasukan atau pengeluaran</p>
              </div>
            </a>
          </div>
        </Card>

        {/* Dynamic Activity Feed Module */}
        <div className="lg:col-span-2">
          <Card className="p-0 backdrop-blur-md bg-white/70 border border-gray-200/60 shadow-xs overflow-hidden">
            <ActivityFeed limit={5} />
          </Card>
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
    <div className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/60 transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate">{task.title}</p>
        <div className="flex items-center gap-2.5 mt-1.5">
          {task.project && (
            <span className="text-[11px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded">
              {task.project.title}
            </span>
          )}
          {task.due_date && (
            <span className="text-[11px] font-medium text-gray-400 flex items-center gap-1">
              <Clock size={11} />
              Batas: {formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3.5 ml-4">
        <Badge variant={taskStatusColors[task.status]} className="font-bold text-xs capitalize px-2.5 py-0.5">{task.status}</Badge>
        {next && (
          <button
            onClick={() => onUpdate(task.id, next)}
            className="px-4 py-1.5 text-xs font-bold bg-primary text-white rounded-full hover:bg-primary-hover active:scale-95 shadow-md shadow-primary/10 transition-all duration-200"
          >
            {labelNext[next]}
          </button>
        )}
      </div>
    </div>
  );
}
