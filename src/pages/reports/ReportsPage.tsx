import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { axiosClient } from '../../api/axiosClient';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { workReportApi } from '../../api/workReports';
import { taskApi } from '../../api/tasks';
import type { WorkReport, Task } from '../../types';
import type { PaginationMeta } from '../../types/api';
import { formatDate } from '../../lib/utils';
import { Plus, FileText, Clock, ExternalLink, Download } from 'lucide-react';

export function ReportsPage() {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const [reports, setReports] = useState<WorkReport[]>([]);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const isAdmin = user?.role === 'super_admin';

  const [form, setForm] = useState({
    task_id: '',
    work_date: new Date().toISOString().split('T')[0],
    hours_worked: '',
    description: '',
    result_url: '',
  });

  useEffect(() => {
    queueMicrotask(() => {
      setIsLoading(true);
      Promise.all([
        workReportApi.getPage({
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
          page,
          per_page: 15,
        }),
        !isAdmin ? taskApi.getAll() : Promise.resolve([]),
      ])
        .then(([r, t]) => { setReports(r.data); setMeta(r.meta || null); if (t) setMyTasks(t); })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    });
  }, [dateFrom, dateTo, isAdmin, page]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Parameters<typeof workReportApi.create>[0] = {
        work_date: form.work_date,
        description: form.description,
      };
      if (form.task_id) payload.task_id = form.task_id;
      if (form.hours_worked) payload.hours_worked = Number(form.hours_worked);
      if (form.result_url) payload.result_url = form.result_url;

      const created = await workReportApi.create(payload);
      setReports([created, ...reports]);
      setIsModalOpen(false);
      setForm({ task_id: '', work_date: new Date().toISOString().split('T')[0], hours_worked: '', description: '', result_url: '' });
      addToast({ message: 'Laporan kerja berhasil dikirim', type: 'success' });
    } catch {
      addToast({ message: 'Gagal mengirim laporan', type: 'error' });
    }
  };

  const handleExport = async (format: 'csv' | 'pdf') => {
    try {
      const response = await axiosClient.get(workReportApi.exportUrl(format), {
        params: { date_from: dateFrom || undefined, date_to: dateTo || undefined },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `creativeflow-work-reports.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ message: 'Gagal export laporan', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{isAdmin ? 'Work Reports' : 'Laporan Kerja Saya'}</h2>
          <p className="text-gray-600 mt-1">
            {isAdmin ? 'Semua laporan kerja tim' : 'Kelola dan laporkan pekerjaan kamu'}
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <Button variant="outline" onClick={() => handleExport('csv')}>
                <Download size={18} className="mr-2" />CSV
              </Button>
              <Button variant="outline" onClick={() => handleExport('pdf')}>
                <Download size={18} className="mr-2" />PDF
              </Button>
            </>
          )}
          {!isAdmin && (
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus size={18} className="mr-2" />Buat Laporan
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="From" type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} />
        <Input label="To" type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} />
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-primary/10 border-primary/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/20"><FileText size={24} className="text-primary" /></div>
            <div>
              <p className="text-sm text-primary/80">Total Laporan</p>
              <p className="text-2xl font-bold text-primary">{reports.length}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-green-100"><Clock size={24} className="text-green-600" /></div>
            <div>
              <p className="text-sm text-green-700">Total Jam Kerja</p>
              <p className="text-2xl font-bold text-green-900">
                {reports.reduce((sum, r) => sum + (Number(r.hours_worked) || 0), 0).toFixed(1)}h
              </p>
            </div>
          </div>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-blue-100"><FileText size={24} className="text-blue-600" /></div>
            <div>
              <p className="text-sm text-blue-700">Bulan Ini</p>
              <p className="text-2xl font-bold text-blue-900">
                {reports.filter(r => {
                  const d = new Date(r.work_date);
                  const now = new Date();
                  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Report list */}
      <Card padding="none">
        <div className="px-4 py-3 border-b font-semibold text-gray-900">Daftar Laporan</div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Belum ada laporan</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reports.map((report) => (
              <div key={report.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {isAdmin && report.user && (
                        <Badge variant="info">{report.user.name}</Badge>
                      )}
                      {report.task && (
                        <Badge variant="default">{report.task.title}</Badge>
                      )}
                      <span className="text-xs text-gray-400">{formatDate(report.work_date)}</span>
                      {report.hours_worked > 0 && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {report.hours_worked}h
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">{report.description}</p>
                    {report.result_url && (
                      <a
                        href={report.result_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                      >
                        <ExternalLink size={12} />
                        {report.result_url.length > 50 ? report.result_url.substring(0, 50) + '...' : report.result_url}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination meta={meta} onPageChange={setPage} />
      </Card>

      {/* Submit Report Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Buat Laporan Kerja" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isAdmin && myTasks.length > 0 && (
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Task (opsional)</label>
              <select
                value={form.task_id}
                onChange={(e) => setForm({ ...form, task_id: e.target.value })}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">-- Tanpa task --</option>
                {myTasks.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Tanggal Kerja"
              type="date"
              value={form.work_date}
              onChange={(e) => setForm({ ...form, work_date: e.target.value })}
              required
            />
            <Input
              label="Jam Kerja"
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={form.hours_worked}
              onChange={(e) => setForm({ ...form, hours_worked: e.target.value })}
              placeholder="0"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Deskripsi Pekerjaan *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Jelaskan pekerjaan yang kamu kerjakan hari ini..."
              required
            />
          </div>

          <Input
            label="Link Hasil (opsional)"
            type="url"
            value={form.result_url}
            onChange={(e) => setForm({ ...form, result_url: e.target.value })}
            placeholder="https://figma.com/file/..., https://drive.google.com/..."
          />

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1">Batal</Button>
            <Button type="submit" className="flex-1">Kirim Laporan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
