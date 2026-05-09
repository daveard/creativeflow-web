import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Pagination } from '../../components/ui/Pagination';
import { invoiceApi } from '../../api/invoices';
import { axiosClient } from '../../api/axiosClient';
import { useUIStore } from '../../store/uiStore';
import type { Invoice, InvoiceStatus } from '../../types';
import type { PaginationMeta } from '../../types/api';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Download } from 'lucide-react';

const statusColors: Record<InvoiceStatus, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
  draft: 'gray',
  sent: 'warning',
  paid: 'success',
};

export function InvoiceListPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setIsLoading(true);
      invoiceApi.getPage({ search: search || undefined, status: statusFilter as InvoiceStatus || undefined, page, per_page: 15 })
        .then((response) => {
          setInvoices(response.data);
          setMeta(response.meta || null);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    });
  }, [page, search, statusFilter]);

  const { addToast } = useUIStore();

  const handleDownloadPdf = async (invoiceId: string, invoiceNumber: string) => {
    try {
      const response = await axiosClient.get(`/v1/invoices/${invoiceId}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ message: 'Failed to download PDF', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Invoices</h2>
        <p className="text-gray-600 mt-1">Manage client invoices</p>
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="Search invoice number..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <Card padding="none">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : invoices.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No invoices yet</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{invoice.invoice_number}</td>
                  <td className="px-4 py-3 text-gray-600">{invoice.project?.title || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{invoice.due_date ? formatDate(invoice.due_date) : '-'}</td>
                  <td className="px-4 py-3"><Badge variant={statusColors[invoice.status]}>{invoice.status}</Badge></td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">{formatCurrency(invoice.amount)}</td>
                  <td className="px-4 py-3 text-center">
                    <Button variant="ghost" size="sm" onClick={() => handleDownloadPdf(invoice.id, invoice.invoice_number)} title="Download PDF">
                      <Download size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination meta={meta} onPageChange={setPage} />
      </Card>
    </div>
  );
}
