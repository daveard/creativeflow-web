import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { useUIStore } from '../../store/uiStore';
import { clientApi } from '../../api/clients';
import type { Client } from '../../types';
import type { PaginationMeta } from '../../types/api';
import { Plus, Search, Edit, Trash2, Mail, Phone } from 'lucide-react';

export function ClientListPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const { addToast } = useUIStore();

  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', notes: '', password: '' });

  useEffect(() => {
    queueMicrotask(() => {
      setIsLoading(true);
      clientApi.getPage({ search: search || undefined, page, per_page: 15 })
        .then((response) => {
          setClients(response.data);
          setMeta(response.meta || null);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    });
  }, [page, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingClient) {
        const updated = await clientApi.update(editingClient.id, form);
        setClients(clients.map((c) => (c.id === updated.id ? updated : c)));
        addToast({ message: 'Client updated', type: 'success' });
      } else {
        const created = await clientApi.create(form as Omit<Client, 'id' | 'agency_id' | 'created_at' | 'updated_at'>);
        setClients([...clients, created]);
        addToast({ message: 'Client created', type: 'success' });
      }
      closeModal();
    } catch {
      addToast({ message: 'Failed to save client', type: 'error' });
    }
  };

  const openCreate = () => { setEditingClient(null); setForm({ name: '', company: '', email: '', phone: '', notes: '', password: '' }); setIsModalOpen(true); };
  const openEdit = (client: Client) => { setEditingClient(client); setForm({ name: client.name, company: client.company || '', email: client.email || '', phone: client.phone || '', notes: client.notes || '', password: '' }); setIsModalOpen(true); };
  const closeModal = () => { setIsModalOpen(false); setEditingClient(null); };

  const handleDelete = async (client: Client) => {
    if (!confirm(`Delete ${client.name}?`)) return;
    try {
      await clientApi.delete(client.id);
      setClients(clients.filter((item) => item.id !== client.id));
      addToast({ message: 'Client deleted', type: 'success' });
    } catch {
      addToast({ message: 'Failed to delete client', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Clients</h2>
          <p className="text-gray-600 mt-1">Manage your agency clients</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} className="mr-2" />Add Client</Button>
      </div>

      <Card padding="none">
        <div className="p-4 border-b">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : clients.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No clients found</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{client.name}</td>
                  <td className="px-4 py-3 text-gray-600">{client.company || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {client.email && <span className="flex items-center gap-1 text-sm text-gray-600"><Mail size={14} />{client.email}</span>}
                      {client.phone && <span className="flex items-center gap-1 text-sm text-gray-600"><Phone size={14} />{client.phone}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(client)}><Edit size={16} /></Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => handleDelete(client)}><Trash2 size={16} /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination meta={meta} onPageChange={setPage} />
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingClient ? 'Edit Client' : 'New Client'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          {!editingClient && (
            <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          )}
          {editingClient && (
            <Input label="New Password (leave blank to keep current)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          )}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          {!editingClient && (
            <p className="text-xs text-gray-500">Client will need password to access the client portal</p>
          )}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">{editingClient ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
