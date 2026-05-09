import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { useUIStore } from '../../store/uiStore';
import { transactionApi } from '../../api/transactions';
import { projectApi } from '../../api/projects';
import type { Transaction, Project, TransactionType } from '../../types';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Plus, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

export function FinancialPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addToast } = useUIStore();

  const [form, setForm] = useState({ project_id: '', type: 'income' as TransactionType, category: '', amount: '', note: '', transaction_date: new Date().toISOString().split('T')[0] });

  useEffect(() => {
    Promise.all([transactionApi.getAll(), projectApi.getAll()])
      .then(([t, p]) => { setTransactions(t); setProjects(p); })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await transactionApi.create({ ...form, amount: Number(form.amount) } as Omit<Transaction, 'id' | 'created_at' | 'updated_at' | 'project'>);
      setTransactions([...transactions, created]);
      addToast({ message: 'Transaction added', type: 'success' });
      setIsModalOpen(false);
    } catch {
      addToast({ message: 'Failed to add transaction', type: 'error' });
    }
  };

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Financial</h2>
          <p className="text-gray-600 mt-1">Track income and expenses</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}><Plus size={18} className="mr-2" />Add Transaction</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-green-100"><TrendingUp size={24} className="text-green-600" /></div>
            <div>
              <p className="text-sm text-green-700">Total Income</p>
              <p className="text-xl font-bold text-green-900">{formatCurrency(totalIncome)}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-red-100"><TrendingDown size={24} className="text-red-600" /></div>
            <div>
              <p className="text-sm text-red-700">Total Expense</p>
              <p className="text-xl font-bold text-red-900">{formatCurrency(totalExpense)}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-primary/10 border-primary/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/20"><DollarSign size={24} className="text-primary" /></div>
            <div>
              <p className="text-sm text-primary/80">Net Profit</p>
              <p className="text-xl font-bold text-primary">{formatCurrency(totalIncome - totalExpense)}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card padding="none">
        <div className="p-4 border-b font-semibold text-gray-900">All Transactions</div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No transactions yet</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{formatDate(t.transaction_date)}</td>
                  <td className="px-4 py-3 text-sm">{t.project?.title || '-'}</td>
                  <td className="px-4 py-3 text-sm">{t.category}</td>
                  <td className="px-4 py-3"><Badge variant={t.type === 'income' ? 'success' : 'danger'}>{t.type}</Badge></td>
                  <td className={`px-4 py-3 text-right font-medium ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Transaction" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Project" id="project_id" value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })} required>
            <option value="">Select project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </Select>
          <Select label="Type" id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as TransactionType })}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </Select>
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Design Fee, Software" required />
          <Input label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <Input label="Date" type="date" value={form.transaction_date} onChange={(e) => setForm({ ...form, transaction_date: e.target.value })} required />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Note</label>
            <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">Add</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}