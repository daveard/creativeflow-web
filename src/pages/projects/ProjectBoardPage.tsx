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
import { 
  ArrowLeft, DollarSign, Calendar, Users, FolderOpen, 
  Link as LinkIcon, Upload, Trash2, FileText, Plus, Check,
  Palette, Sparkles, Type, Layers, Edit3, Save, Copy, Loader2
} from 'lucide-react';

const statusColors: Record<string, 'default' | 'success' | 'warning' | 'info' | 'gray'> = {
  pitching: 'gray',
  active: 'success',
  revision: 'warning',
  done: 'info',
};

// Zero-dependency premium Markdown formatter
function renderMarkdown(md: string) {
  if (!md) return <p className="text-gray-400 italic">Belum ada konten brief kreatif yang dibuat.</p>;

  const lines = md.split('\n');
  return (
    <div className="space-y-3 text-gray-700 leading-relaxed">
      {lines.map((line, idx) => {
        const cleanLine = line.trim();
        
        if (cleanLine.startsWith('### ')) {
          return <h4 key={idx} className="text-md font-bold text-gray-900 mt-4 flex items-center gap-2">{parseInline(cleanLine.substring(4))}</h4>;
        }
        if (cleanLine.startsWith('## ')) {
          return <h3 key={idx} className="text-lg font-bold text-gray-900 mt-5 border-b border-gray-100 pb-1.5">{parseInline(cleanLine.substring(3))}</h3>;
        }
        if (cleanLine.startsWith('# ')) {
          return <h2 key={idx} className="text-xl font-bold text-gray-900 mt-6">{parseInline(cleanLine.substring(2))}</h2>;
        }

        if (cleanLine.startsWith('* ') || cleanLine.startsWith('- ')) {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1">
              <li className="text-sm text-gray-600">{parseInline(cleanLine.substring(2))}</li>
            </ul>
          );
        }

        if (cleanLine === '') {
          return <div key={idx} className="h-1" />;
        }

        return <p key={idx} className="text-sm text-gray-600">{parseInline(line)}</p>;
      })}
    </div>
  );
}

function parseInline(text: string) {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} className="font-semibold text-gray-900">{part}</strong>;
    }
    return part;
  });
}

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

  // Premium feature tabs
  const [activeTab, setActiveTab] = useState<'workflow' | 'brand_kit' | 'brief'>('workflow');

  // Brand Kit states
  const [brandColors, setBrandColors] = useState<string[]>([]);
  const [brandFonts, setBrandFonts] = useState({ title: '', body: '' });
  const [brandAssets, setBrandAssets] = useState({ logo_url: '', brand_guidelines_url: '', notes: '' });
  const [isEditingBrandKit, setIsEditingBrandKit] = useState(false);

  // Creative brief states
  const [creativeBrief, setCreativeBrief] = useState('');
  const [isEditingBrief, setIsEditingBrief] = useState(false);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);

  useEffect(() => {
    if (id) {
      projectApi.getById(id)
        .then((proj) => {
          setProject(proj);
          if (proj.brand_kit) {
            setBrandColors(proj.brand_kit.colors || []);
            setBrandFonts({
              title: proj.brand_kit.fonts?.title || '',
              body: proj.brand_kit.fonts?.body || ''
            });
            setBrandAssets({
              logo_url: proj.brand_kit.assets?.logo_url || '',
              brand_guidelines_url: proj.brand_kit.assets?.brand_guidelines_url || '',
              notes: proj.brand_kit.assets?.notes || ''
            });
          }
          setCreativeBrief(proj.creative_brief || '');
        })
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

  // Copy Color Hex
  const handleCopyColor = (color: string) => {
    navigator.clipboard.writeText(color);
    addToast({ message: `Color ${color} copied to clipboard!`, type: 'success' });
  };

  // Add Brand Color Input
  const handleAddColor = () => {
    if (brandColors.length >= 6) {
      addToast({ message: 'Maximum 6 brand colors allowed', type: 'error' });
      return;
    }
    setBrandColors([...brandColors, '#6366f1']);
  };

  const handleColorChange = (idx: number, val: string) => {
    const updated = [...brandColors];
    updated[idx] = val;
    setBrandColors(updated);
  };

  const handleRemoveColor = (idx: number) => {
    setBrandColors(brandColors.filter((_, i) => i !== idx));
  };

  // Save Brand Kit
  const handleSaveBrandKit = async () => {
    if (!project) return;
    try {
      const updated = await projectApi.update(project.id, {
        brand_kit: {
          colors: brandColors,
          fonts: brandFonts,
          assets: brandAssets,
        }
      });
      setProject(updated);
      setIsEditingBrandKit(false);
      addToast({ message: 'Brand Kit updated successfully', type: 'success' });
    } catch {
      addToast({ message: 'Failed to update Brand Kit', type: 'error' });
    }
  };

  // Save Creative Brief
  const handleSaveBrief = async () => {
    if (!project) return;
    try {
      const updated = await projectApi.update(project.id, { creative_brief: creativeBrief });
      setProject(updated);
      setIsEditingBrief(false);
      addToast({ message: 'Creative Brief saved successfully', type: 'success' });
    } catch {
      addToast({ message: 'Failed to save Creative Brief', type: 'error' });
    }
  };

  // Generate Creative Brief via Gemini AI
  const handleGenerateBrief = async () => {
    if (!project) return;
    setIsGeneratingBrief(true);
    try {
      const generated = await projectApi.generateAiBrief(project.id);
      setCreativeBrief(generated);
      addToast({ message: 'Creative Brief successfully generated by Gemini AI!', type: 'success' });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Isi GEMINI_API_KEY Anda di berkas .env terlebih dahulu!';
      addToast({ message: `Gagal menghasilkan brief: ${errorMsg}`, type: 'error' });
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <Loader2 className="animate-spin text-primary" size={40} />
        <div className="text-gray-500 font-medium">Loading project dashboard...</div>
      </div>
    );
  }

  if (!project) {
    return <div className="text-center py-12 text-gray-500">Project not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/projects">
          <Button variant="outline" size="sm">
            <ArrowLeft size={16} className="mr-1.5" />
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

      {/* Project Info Panel */}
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
              <div className="p-2 rounded-lg bg-amber-50">
                <Calendar size={20} className="text-amber-600" />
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

      {/* Premium Navigation Tabs Bar */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('workflow')}
          className={`px-5 py-3 border-b-2 font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
            activeTab === 'workflow'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <FolderOpen size={16} />
          Workflow & Kanban
        </button>
        <button
          onClick={() => setActiveTab('brand_kit')}
          className={`px-5 py-3 border-b-2 font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
            activeTab === 'brand_kit'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Palette size={16} />
          Brand Kit & Assets
        </button>
        <button
          onClick={() => setActiveTab('brief')}
          className={`px-5 py-3 border-b-2 font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
            activeTab === 'brief'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Sparkles size={16} />
          AI Creative Brief
        </button>
      </div>

      {/* TAB CONTENT: WORKFLOW & KANBAN */}
      {activeTab === 'workflow' && (
        <div className="space-y-6">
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
              <Button variant="ghost" size="sm" onClick={() => setIsInvoiceModalOpen(true)}>
                <Plus size={16} className="mr-1" />Create Invoice
              </Button>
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
                <Button variant="ghost" size="sm" onClick={() => setIsFileModalOpen(true)}>
                  <LinkIcon size={16} className="mr-1" />Add Link
                </Button>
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
        </div>
      )}

      {/* TAB CONTENT: BRAND KIT & ASSETS */}
      {activeTab === 'brand_kit' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Brand Kit & Assets</h2>
              <p className="text-sm text-gray-500">Kelola identitas visual klien, palet warna resmi, dan link font utama.</p>
            </div>
            {!isEditingBrandKit ? (
              <Button onClick={() => setIsEditingBrandKit(true)}>
                <Edit3 size={16} className="mr-1.5" /> Edit Brand Kit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditingBrandKit(false)}>Cancel</Button>
                <Button onClick={handleSaveBrandKit} className="bg-primary hover:bg-primary/95 text-white">
                  <Save size={16} className="mr-1.5" /> Save Brand Kit
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Color Palette Display */}
            <Card className="p-5 md:col-span-1 space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <Palette className="text-primary" size={20} />
                <h3 className="font-semibold text-gray-900">Official Brand Colors</h3>
              </div>

              {!isEditingBrandKit ? (
                brandColors.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">Belum ada palet warna yang ditambahkan.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {brandColors.map((color, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => handleCopyColor(color)}
                        className="flex items-center gap-2 p-2 rounded-lg border border-gray-100 hover:border-primary/20 hover:bg-gray-50 transition-all text-left group"
                      >
                        <div className="w-8 h-8 rounded-md shadow-sm border border-black/5" style={{ backgroundColor: color }} />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-gray-400 font-mono">Color {idx + 1}</p>
                          <p className="text-sm font-semibold text-gray-800 font-mono uppercase flex items-center gap-1">
                            {color}
                            <Copy size={12} className="opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  {brandColors.map((color, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-md border" style={{ backgroundColor: color }} />
                      <Input 
                        value={color} 
                        onChange={(e) => handleColorChange(idx, e.target.value)} 
                        placeholder="#ffffff" 
                        className="font-mono flex-1"
                      />
                      <Button variant="ghost" className="text-red-500 hover:bg-red-50 p-2" onClick={() => handleRemoveColor(idx)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full text-xs" onClick={handleAddColor} disabled={brandColors.length >= 6}>
                    <Plus size={14} className="mr-1" /> Add Color Hex
                  </Button>
                </div>
              )}
            </Card>

            {/* Fonts & Assets Box */}
            <Card className="p-5 md:col-span-2 space-y-6">
              {/* Fonts */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                  <Type className="text-primary" size={20} />
                  <h3 className="font-semibold text-gray-900">Brand Typography & Fonts</h3>
                </div>
                
                {!isEditingBrandKit ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-400">Title / Header Font</p>
                      <p className="text-sm font-semibold text-gray-800 mt-1">{brandFonts.title || 'Belum diatur (Default)'}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-400">Body Text Font</p>
                      <p className="text-sm font-semibold text-gray-800 mt-1">{brandFonts.body || 'Belum diatur (Default)'}</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Title Font (e.g. Montserrat, Playfair Display)" 
                      value={brandFonts.title} 
                      onChange={(e) => setBrandFonts({ ...brandFonts, title: e.target.value })}
                    />
                    <Input 
                      label="Body Font (e.g. Inter, Roboto)" 
                      value={brandFonts.body} 
                      onChange={(e) => setBrandFonts({ ...brandFonts, body: e.target.value })}
                    />
                  </div>
                )}
              </div>

              {/* Permanent Branding Assets */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                  <Layers className="text-primary" size={20} />
                  <h3 className="font-semibold text-gray-900">Key Brand Resources</h3>
                </div>

                {!isEditingBrandKit ? (
                  <div className="space-y-3">
                    <div className="flex flex-col md:flex-row gap-3">
                      <div className="flex-1 p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-400">Brand Logo Asset (High-Res)</p>
                          <p className="text-sm font-medium text-gray-800 mt-0.5 truncate max-w-xs">
                            {brandAssets.logo_url ? 'Logo Resmi Terpasang' : 'Belum diunggah'}
                          </p>
                        </div>
                        {brandAssets.logo_url && (
                          <a href={brandAssets.logo_url} target="_blank" rel="noreferrer">
                            <Button variant="outline" size="sm"><LinkIcon size={14} /></Button>
                          </a>
                        )}
                      </div>
                      <div className="flex-1 p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-400">Brand Guidelines / Book</p>
                          <p className="text-sm font-medium text-gray-800 mt-0.5 truncate max-w-xs">
                            {brandAssets.brand_guidelines_url ? 'Panduan Resmi Terpasang' : 'Belum terhubung'}
                          </p>
                        </div>
                        {brandAssets.brand_guidelines_url && (
                          <a href={brandAssets.brand_guidelines_url} target="_blank" rel="noreferrer">
                            <Button variant="outline" size="sm"><LinkIcon size={14} /></Button>
                          </a>
                        )}
                      </div>
                    </div>

                    {brandAssets.notes && (
                      <div className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-100">
                        <p className="text-xs text-indigo-600 font-medium mb-1">Catatan Penggunaan Brand</p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{brandAssets.notes}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Input 
                      label="Logo Link URL (Figma, Canva, Google Drive)" 
                      value={brandAssets.logo_url} 
                      onChange={(e) => setBrandAssets({ ...brandAssets, logo_url: e.target.value })}
                      placeholder="https://..."
                    />
                    <Input 
                      label="Brand Guidelines Link URL" 
                      value={brandAssets.brand_guidelines_url} 
                      onChange={(e) => setBrandAssets({ ...brandAssets, brand_guidelines_url: e.target.value })}
                      placeholder="https://..."
                    />
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">Brand Notes & Instructions</label>
                      <textarea 
                        value={brandAssets.notes} 
                        onChange={(e) => setBrandAssets({ ...brandAssets, notes: e.target.value })}
                        rows={3} 
                        placeholder="Misal: Selalu gunakan background putih untuk logo sekunder. Jangan pernah merotasi logo..."
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB CONTENT: AI CREATIVE BRIEF */}
      {activeTab === 'brief' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">AI Creative Brief Generator</h2>
              <p className="text-sm text-gray-500">Kombinasikan ide Anda dengan kecerdasan buatan Gemini AI untuk melahirkan instruksi tim yang dahsyat.</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleGenerateBrief} 
                disabled={isGeneratingBrief || isEditingBrief}
                className="bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
              >
                {isGeneratingBrief ? (
                  <>
                    <Loader2 className="animate-spin mr-1.5" size={16} />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} className="mr-1.5 text-indigo-600 animate-pulse" />
                    ✨ Optimize with Gemini AI
                  </>
                )}
              </Button>

              {!isEditingBrief ? (
                creativeBrief && (
                  <Button onClick={() => setIsEditingBrief(true)}>
                    <Edit3 size={16} className="mr-1.5" /> Edit Brief Manually
                  </Button>
                )
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsEditingBrief(false)}>Cancel</Button>
                  <Button onClick={handleSaveBrief}>
                    <Save size={16} className="mr-1.5" /> Simpan Brief
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* AI Generation Loader Panel */}
          {isGeneratingBrief && (
            <div className="p-12 text-center rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/20 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="animate-spin text-indigo-600" size={36} />
              <div className="space-y-1">
                <p className="text-md font-bold text-indigo-900">Gemini AI sedang bekerja...</p>
                <p className="text-sm text-indigo-600">Membaca detail proyek, menyusun riset target audiens, dan melahirkan konsep visual terbaik.</p>
              </div>
            </div>
          )}

          {!isGeneratingBrief && (
            <>
              {isEditingBrief ? (
                <Card className="p-4 space-y-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase">Editor Brief Kreatif (Format Markdown didukung)</p>
                  <textarea
                    value={creativeBrief}
                    onChange={(e) => setCreativeBrief(e.target.value)}
                    rows={18}
                    className="block w-full font-mono rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary leading-relaxed"
                    placeholder="Tuliskan detail brief kreatif di sini..."
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={() => setIsEditingBrief(false)}>Cancel</Button>
                    <Button onClick={handleSaveBrief}><Save size={16} className="mr-1.5" /> Simpan Perubahan</Button>
                  </div>
                </Card>
              ) : (
                creativeBrief ? (
                  <Card className="p-6 md:p-8 bg-white border border-gray-100 shadow-sm leading-relaxed max-w-4xl mx-auto">
                    {renderMarkdown(creativeBrief)}
                    
                    <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
                      <Button variant="ghost" size="sm" onClick={() => setIsEditingBrief(true)} className="text-gray-400 hover:text-primary">
                        <Edit3 size={14} className="mr-1" /> Sunting Manual
                      </Button>
                    </div>
                  </Card>
                ) : (
                  <div className="p-12 text-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center space-y-4 max-w-md mx-auto">
                    <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                      <Sparkles size={24} className="animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-md font-bold text-gray-900">Belum Ada Brief Kreatif</h4>
                      <p className="text-sm text-gray-500">Gunakan kecerdasan buatan Gemini AI untuk menghasilkan dokumen brief kreatif super lengkap dalam waktu kurang dari 5 detik!</p>
                    </div>
                    <Button onClick={handleGenerateBrief} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md">
                      ✨ Mulai Generate dengan AI
                    </Button>
                  </div>
                )
              )}
            </>
          )}
        </div>
      )}

      {/* Existing Modals remain fully intact */}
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
