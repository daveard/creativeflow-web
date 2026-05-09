import { useAuthStore } from '../../store/authStore';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { userApi } from '../../api/users';
import { useUIStore } from '../../store/uiStore';
import { useEffect, useState } from 'react';

export function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const { addToast } = useUIStore();
  const [profileForm, setProfileForm] = useState({ name: '', jobdesk: '' });

  useEffect(() => {
    if (user) {
      queueMicrotask(() => {
        setProfileForm({ name: user.name, jobdesk: user.jobdesk || '' });
      });
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      const updated = await userApi.update(user.id, profileForm);
      setUser(updated);
      addToast({ message: 'Profile updated', type: 'success' });
    } catch {
      addToast({ message: 'Failed to update profile', type: 'error' });
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600 mt-1">Manage your account settings</p>
      </div>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-4">Profile</h3>
        <div className="space-y-4">
          <Input label="Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
          <Input label="Jobdesk" value={profileForm.jobdesk} onChange={(e) => setProfileForm({ ...profileForm, jobdesk: e.target.value })} placeholder="e.g., Graphic Designer, Project Manager" />
          <Input label="Email" defaultValue={user?.email} type="email" disabled />
        </div>
        <Button className="mt-4" onClick={handleSaveProfile}>Save Changes</Button>
      </Card>

      {user?.agency && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Agency</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Agency Name</span>
              <span className="font-medium">{user.agency.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Subdomain</span>
              <span className="font-medium">{user.agency.subdomain}</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
