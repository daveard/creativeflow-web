import { useAuthStore } from '../../store/authStore';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { userApi } from '../../api/users';
import { useUIStore } from '../../store/uiStore';
import type { User } from '../../types';
import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export function TeamMembersPage() {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'team_member' as 'super_admin' | 'team_member', jobdesk: '' });

  useEffect(() => {
    if (user?.role === 'super_admin') {
      userApi.getAll()
        .then(setUsers)
        .catch(console.error);
    }
  }, [user]);

  if (user?.role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: { name: string; email: string; password: string; role: string; jobdesk: string } = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        jobdesk: form.jobdesk,
      };
      const created = await userApi.create(payload as Parameters<typeof userApi.create>[0]);
      setUsers([...users, created]);
      setIsModalOpen(false);
      setForm({ name: '', email: '', password: '', role: 'team_member', jobdesk: '' });
      addToast({ message: 'Team member added', type: 'success' });
    } catch {
      addToast({ message: 'Failed to add user', type: 'error' });
    }
  };

  const handleEditUser = (u: User) => {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role, jobdesk: u.jobdesk || '' });
    setIsEditUserModalOpen(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const payload: Record<string, string> = { name: form.name, role: form.role, jobdesk: form.jobdesk };
      if (form.password) payload.password = form.password;
      const updated = await userApi.update(editingUser.id, payload);
      setUsers(users.map((u) => u.id === updated.id ? updated : u));
      setIsEditUserModalOpen(false);
      setEditingUser(null);
      setForm({ name: '', email: '', password: '', role: 'team_member', jobdesk: '' });
      addToast({ message: 'Team member updated', type: 'success' });
    } catch {
      addToast({ message: 'Failed to update', type: 'error' });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Delete this team member?')) return;
    try {
      await userApi.delete(userId);
      setUsers(users.filter((u) => u.id !== userId));
      addToast({ message: 'User deleted', type: 'success' });
    } catch {
      addToast({ message: 'Failed to delete', type: 'error' });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Team Members</h2>
        <p className="text-gray-600 mt-1">Manage your team members and roles</p>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Team Members</h3>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} className="mr-1" />Add Member
          </Button>
        </div>

        {users.length === 0 ? (
          <div className="text-center text-gray-500 py-4">No team members</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium text-sm">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{u.name}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gray-500">{u.email}</p>
                      {u.jobdesk && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{u.jobdesk}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={u.role === 'super_admin' ? 'info' : 'default'}>{u.role.replace('_', ' ')}</Badge>
                  <button onClick={() => handleEditUser(u)} className="p-1.5 text-gray-400 hover:text-primary transition-colors">
                    <Edit2 size={15} />
                  </button>
                  {u.id !== user?.id && (
                    <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Team Member" size="md">
        <form onSubmit={handleAddUser} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Jobdesk" value={form.jobdesk} onChange={(e) => setForm({ ...form, jobdesk: e.target.value })} placeholder="e.g., Designer, Copywriter" />
          <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'super_admin' | 'team_member' })} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="team_member">Team Member</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">Add Member</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditUserModalOpen} onClose={() => { setIsEditUserModalOpen(false); setEditingUser(null); }} title="Edit Team Member" size="md">
        <form onSubmit={handleUpdateUser} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Jobdesk" value={form.jobdesk} onChange={(e) => setForm({ ...form, jobdesk: e.target.value })} placeholder="e.g., Designer" />
          <Input label="New Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Leave blank to keep current" />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'super_admin' | 'team_member' })} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="team_member">Team Member</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => { setIsEditUserModalOpen(false); setEditingUser(null); }} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1">Update</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
