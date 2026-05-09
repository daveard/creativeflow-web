import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { KanbanBoard } from '../../components/kanban/KanbanBoard';
import { projectApi } from '../../api/projects';
import { fileApi } from '../../api/files';
import { invoiceApi } from '../../api/invoices';
import { transactionApi } from '../../api/transactions';
import { useUIStore } from '../../store/uiStore';
import { formatCurrency, formatDate } from '../../lib/utils';
import type { Project, File as AppFile, Invoice, Transaction } from '../../types';
import { ArrowLeft, DollarSign, Calendar, Users, FolderOpen, Link as LinkIcon, Upload, Trash2, FileText, Plus, Check } from 'lucide-react';

const statusColors: Record<string, 'default' | 'success' | 'warning' | 'info' | 'gray'> = {
  pitching: 'gray',
  active: 'success',
  revision: 'warning',
  done: 'info',
};

export function ProjectBoardPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<AppFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNote, setLinkNote] = useState('');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const { addToast } = useUIStore();

  useEffect(() => {
    if (id) {
      projectApi.getById(id)
        .then(setProject)
        .catch(console.error)
        .finally(() => setIsLoading(false));
      fileApi.getByProject(id)
        .then(setFiles)
        .catch(console.error);
      invoiceApi.getAll({ project_id: id }).then(setInvoices)
        .catch(console.error);
      transactionApi.getAll({ project_id: id }).then(setTransactions)
        .catch(console.error);
    }
  }, [id]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    try {
      const uploaded = await fileApi.upload(id, file);
      setFiles([...files, uploaded]);
      addToast({ message: 'File uploaded', type: 'success' });
    } catch {
      addToast({ message: 'Upload failed', type: 'error' });
    }
    e.target.value = '';
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !linkUrl) return;
    try {
      const linked = await fileApi.link({ project_id: id, file_url: linkUrl, note: linkNote });
      setFiles([...files, linked]);
      setLinkUrl('');
      setLinkNote('');
      setIsFileModalOpen(false);
      addToast({ message: 'Link added', type: 'success' });
    } catch {
      addToast({ message: 'Failed to add link', type: 'error' });
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      await fileApi.delete(fileId);
      setFiles(files.filter((f) => f.id !== fileId));
      addToast({ message: 'File deleted', type: 'success' });
    } catch {
      addToast({ message: 'Failed to delete', type: 'error' });
    }
  };

  const handleCreateInvoice = async () => {
    if (!id || !invoiceAmount) return;
    try {
      const created = await invoiceApi.create({ project_id: id, amount: Number(invoiceAmount), status: 'draft' });
      setInvoices([...invoices, created]);
      setInvoiceAmount('');
      setIsInvoiceModalOpen(false);
      addToast({ message: 'Invoice created', type: 'success' });
    } catch {
      addToast({ message: 'Failed to create invoice', type: 'error' });
    }
  };

  const handleMarkPaid = async (invoice: Invoice) => {
    try {
      const updated = await invoiceApi.updateStatus(invoice.id, 'paid');
      setInvoices(invoices.map((i) => i.id === invoice.id ? updated : i));
      const refreshedTransactions = await transactionApi.getAll({ project_id: id });
      setTransactions(refreshedTransactions);
      addToast({ message: 'Marked as paid', type: 'success' });
    } catch {
      addToast({ message: 'Failed to mark paid', type: 'error' });
    }
  };

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);

  if (isLoading) {
    return <div className="animate-pulse">Loading project...</div>;
  }

  if (!project) {
    return <div className="text-center py-12 text-gray-500">Project not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/projects">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={18} className="mr-2" />
            Back
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
            <Badge variant={statusColors[project.status]}>{project.status}</Badge>
          </div>
          {project.client && (
            <p className="text-gray-600 mt-1">Client: {project.client.name}</p>
          )}
        </div>
      </div>

      {/* Project Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <DollarSign size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Budget</p>
              <p className="text-lg font-bold text-gray-900">{formatCurrency(project.budget)}</p>
            </div>
          </div>
        </Card>
        {project.deadline && (
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-50">
                <Calendar size={20} className="text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Deadline</p>
                <p className="text-lg font-bold text-gray-900">{formatDate(project.deadline)}</p>
              </div>
            </div>
          </Card>
        )}
        {project.client && (
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-50">
                <Users size={20} className="text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Client</p>
                <p className="text-lg font-bold text-gray-900">{project.client.name}</p>
              </div>
            </div>
          </Card>
        )}
        {project.description && (
          <Card className="p-4 md:col-span-2">
            <p className="text-xs text-gray-500 mb-1">Description</p>
            <p className="text-sm text-gray-700">{project.description}</p>
          </Card>
        )}
      </div>

      {/* Kanban Board */}
      <KanbanBoard projectId={project.id} />

      {/* Finance Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">Total Income</span>
            <FileText size={18} className="text-green-600" />
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">Total Expense</span>
            <FileText size={18} className="text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalExpense)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-500">Profit</span>
            <FileText size={18} className="text-primary" />
          </div>
          <p className="text-2xl font-bold text-primary">{formatCurrency(totalIncome - totalExpense)}</p>
        </Card>
      </div>

      {/* Invoices Section */}
      <Card padding="none">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-primary" />
            <span className="font-semibold text-gray-900">Invoices</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{invoices.length}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setIsInvoiceModalOpen(true)}><Plus size={16} className="mr-1" />Create Invoice</Button>
        </div>
        {invoices.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No invoices yet</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{invoice.invoice_number}</p>
                  <p className="text-xs text-gray-400">{invoice.due_date ? formatDate(invoice.due_date) : 'No due date'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-900">{formatCurrency(Number(invoice.amount))}</span>
                  <Badge variant={invoice.status === 'paid' ? 'success' : invoice.status === 'sent' ? 'warning' : 'gray'}>{invoice.status}</Badge>
                  {invoice.status !== 'paid' && (
                    <Button variant="ghost" size="sm" onClick={() => handleMarkPaid(invoice)}><Check size={16} />Mark Paid</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Files Section */}
      <Card padding="none">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen size={18} className="text-primary" />
            <span className="font-semibold text-gray-900">Files & Assets</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{files.length}</span>
          </div>
          <div className="flex gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
              <input type="file" className="hidden" onChange={handleUpload} accept="*/*" />
              <Upload size={16} /> Upload
            </label>
            <Button variant="ghost" size="sm" onClick={() => setIsFileModalOpen(true)}><LinkIcon size={16} className="mr-1" />Add Link</Button>
          </div>
        </div>
        {files.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No files yet</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {files.map((file) => (
              <div key={file.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-gray-100 rounded">
                    {file.file_type?.startsWith('image/') ? (
                      <img src={file.file_url} alt="" className="w-8 h-8 rounded object-cover" />
                    ) : (
                      <LinkIcon size={16} className="text-gray-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <a href={file.file_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline truncate block max-w-xs">
                      {file.note || file.file_url.split('/').pop()}
                    </a>
                    <p className="text-xs text-gray-400">{file.file_type || 'link'}</p>
                  </div>
                </div>
                <button onClick={() => handleDeleteFile(file.id)} className="p-1 text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal isOpen={isFileModalOpen} onClose={() => setIsFileModalOpen(false)} title="Add External Link" size="md">
        <form onSubmit={handleLinkSubmit} className="space-y-4">
          <Input label="URL (Figma, Drive, etc.)" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." required />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Note</label>
            <textarea value={linkNote} onChange={(e) => setLinkNote(e.target.value)} rows={2} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsFileModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">Add Link</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="Create Invoice" size="md">
        <div className="space-y-4">
          <Input label="Amount" type="number" value={invoiceAmount} onChange={(e) => setInvoiceAmount(e.target.value)} placeholder="1500000" required />
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsInvoiceModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="button" onClick={handleCreateInvoice} className="flex-1">Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
