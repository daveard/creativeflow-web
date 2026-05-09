import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { useUIStore } from '../../store/uiStore';
import { projectApi } from '../../api/projects';
import { clientApi } from '../../api/clients';
import type { Project, Client, ProjectStatus } from '../../types';
import type { PaginationMeta } from '../../types/api';
import { formatCurrency, formatDate } from '../../lib/utils';
import { FolderKanban, Plus, Search, Edit } from 'lucide-react';

const statusColors: Record<ProjectStatus, string> = {
  pitching: 'gray',
  active: 'success',
  revision: 'warning',
  done: 'info',
};

export function ProjectListPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const { addToast } = useUIStore();

  const [form, setForm] = useState({ client_id: '', title: '', description: '', budget: '', status: 'pitching' as ProjectStatus });

  useEffect(() => {
    queueMicrotask(() => {
      setIsLoading(true);
      Promise.all([
        projectApi.getPage({ search: search || undefined, status: statusFilter as ProjectStatus || undefined, page, per_page: 12 }),
        clientApi.getAll({ per_page: 100 }),
      ])
        .then(([p, c]) => { setProjects(p.data); setMeta(p.meta || null); setClients(c); })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    });
  }, [page, search, statusFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProject) {
        const updated = await projectApi.update(editingProject.id, { ...form, budget: Number(form.budget) });
        setProjects(projects.map((p) => (p.id === updated.id ? updated : p)));
        addToast({ message: 'Project updated', type: 'success' });
      } else {
        const created = await projectApi.create({ ...form, budget: Number(form.budget) } as Parameters<typeof projectApi.create>[0]);
        setProjects([...projects, created]);
        addToast({ message: 'Project created', type: 'success' });
      }
      closeModal();
    } catch {
      addToast({ message: 'Failed to save project', type: 'error' });
    }
  };

  const openCreate = () => { setEditingProject(null); setForm({ client_id: '', title: '', description: '', budget: '', status: 'pitching' }); setIsModalOpen(true); };
  const openEdit = (project: Project) => { setEditingProject(project); setForm({ client_id: project.client_id, title: project.title, description: project.description || '', budget: String(project.budget), status: project.status }); setIsModalOpen(true); };
  const closeModal = () => { setIsModalOpen(false); setEditingProject(null); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
          <p className="text-gray-600 mt-1">Manage your agency projects</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} className="mr-2" />New Project</Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search projects..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary">
          <option value="">All Status</option>
          <option value="pitching">Pitching</option>
          <option value="active">Active</option>
          <option value="revision">Revision</option>
          <option value="done">Done</option>
        </select>
      </div>

      <Card padding="none">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : projects.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No projects found</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {projects.map((project) => (
              <div key={project.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <Link to={`/projects/${project.id}`} className="block">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FolderKanban size={20} className="text-primary" />
                    <h3 className="font-semibold text-gray-900">{project.title}</h3>
                  </div>
                  <Badge variant={statusColors[project.status] as 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gray'}>{project.status}</Badge>
                </div>
                {project.client && <p className="text-sm text-gray-600 mb-2">{project.client.name}</p>}
                <p className="text-sm text-gray-500 mb-3">{project.description?.slice(0, 80) || 'No description'}...</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">{formatCurrency(project.budget)}</span>
                  {project.deadline && <span className="text-xs text-gray-500">Due: {formatDate(project.deadline)}</span>}
                </div>
                </Link>
                <div className="flex gap-2 mt-4 pt-3 border-t">
                  <Link to={`/projects/${project.id}`}>
                    <Button variant="ghost" size="sm">Open Board</Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(project)}><Edit size={16} /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination meta={meta} onPageChange={setPage} />
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingProject ? 'Edit Project' : 'New Project'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Client" id="client_id" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} required>
            <option value="">Select client</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <Input label="Budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
          <Select label="Status" id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}>
            <option value="pitching">Pitching</option>
            <option value="active">Active</option>
            <option value="revision">Revision</option>
            <option value="done">Done</option>
          </Select>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">{editingProject ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
