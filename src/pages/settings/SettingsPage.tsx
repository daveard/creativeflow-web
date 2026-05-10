import { useAuthStore } from '../../store/authStore';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { userApi } from '../../api/users';
import { agencyApi } from '../../api/agencies';
import { useUIStore } from '../../store/uiStore';
import { useEffect, useState } from 'react';

export function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const { addToast } = useUIStore();
  const [profileForm, setProfileForm] = useState({ name: '', jobdesk: '' });
  const [agencyForm, setAgencyForm] = useState({ name: '', subdomain: '' });

  useEffect(() => {
    if (user) {
      queueMicrotask(() => {
        setProfileForm({ name: user.name, jobdesk: user.jobdesk || '' });
        if (user.agency) {
          setAgencyForm({ name: user.agency.name, subdomain: user.agency.subdomain });
        }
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

  const handleSaveAgency = async () => {
    if (!user || !user.agency) return;
    try {
      const updatedAgency = await agencyApi.update(user.agency.id, agencyForm);
      setUser({ ...user, agency: updatedAgency });
      addToast({ message: 'Agency settings updated', type: 'success' });
    } catch {
      addToast({ message: 'Failed to update agency settings', type: 'error' });
    }
  };

  const isSuperAdmin = user?.role === 'super_admin';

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
          <h3 className="font-semibold text-gray-900 mb-4">Agency Settings</h3>
          {isSuperAdmin ? (
            <div className="space-y-4">
              <Input 
                label="Agency Name" 
                value={agencyForm.name} 
                onChange={(e) => setAgencyForm({ ...agencyForm, name: e.target.value })} 
              />
              <Input 
                label="Subdomain (alpha-numeric, hyphens only)" 
                value={agencyForm.subdomain} 
                onChange={(e) => setAgencyForm({ ...agencyForm, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '') })} 
                placeholder="e.g., my-agency"
              />
              <Button className="mt-4" onClick={handleSaveAgency}>Save Agency Settings</Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Agency Name</span>
                <span className="font-medium">{user.agency.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Subdomain</span>
                <span className="font-medium">{user.agency.subdomain}</span>
              </div>
              <p className="text-xs text-gray-400 mt-2">Only agency administrators (Super Admin) can change these settings.</p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
