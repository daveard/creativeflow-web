import { useEffect, useState } from 'react';
import { activityApi } from '../../api/activity';
import { Card } from '../ui/Card';
import type { ActivityLog } from '../../types';
import { formatDate } from '../../lib/utils';
import { Plus, Edit2, Trash2, LogIn, Download, CheckSquare, Activity } from 'lucide-react';

const actionConfig: Record<string, { icon: typeof Plus; label: string; color: string }> = {
  created: { icon: Plus, label: 'created', color: 'text-green-600 bg-green-50' },
  updated: { icon: Edit2, label: 'updated', color: 'text-blue-600 bg-blue-50' },
  deleted: { icon: Trash2, label: 'deleted', color: 'text-red-600 bg-red-50' },
  login: { icon: LogIn, label: 'logged in', color: 'text-indigo-600 bg-indigo-50' },
  exported: { icon: Download, label: 'exported', color: 'text-amber-600 bg-amber-50' },
  invoice_paid: { icon: CheckSquare, label: 'marked paid', color: 'text-emerald-600 bg-emerald-50' },
};

const defaultAction = { icon: Activity, label: 'activity', color: 'text-gray-600 bg-gray-50' };

function getEntityName(entityType: string): string {
  const parts = entityType.split('\\');
  return parts[parts.length - 1];
}

export function ActivityFeed({ limit = 10 }: { limit?: number }) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    activityApi.getAll()
      .then((data) => setLogs(data.slice(0, limit)))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [limit]);

  if (isLoading) {
    return <div className="p-4 text-center text-gray-500">Loading activity...</div>;
  }

  if (logs.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="text-center text-gray-500 py-8">
          No recent activity
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <div className="px-4 py-3 border-b font-semibold text-gray-900">Recent Activity</div>
      <div className="divide-y divide-gray-50">
        {logs.map((log) => {
          const config = actionConfig[log.action] || defaultAction;
          const Icon = config.icon;
          const entity = getEntityName(log.entity_type);

          return (
            <div key={log.id} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
              <div className={`p-1.5 rounded-full mt-0.5 ${config.color}`}>
                <Icon size={12} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700">
                  <span className="font-medium">{log.user?.name || 'System'}</span>
                  {' '}<span className="text-gray-500">{config.label === 'activity' ? log.action : config.label}</span>{' '}
                  <span className="font-medium text-gray-900">{entity}</span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(log.created_at)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}