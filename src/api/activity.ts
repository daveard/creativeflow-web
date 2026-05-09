import { axiosClient } from './axiosClient';
import type { ActivityLog } from '../types';

export const activityApi = {
  getAll: async (): Promise<ActivityLog[]> => {
    const response = await axiosClient.get<{ data: ActivityLog[] }>('/v1/activity-logs');
    return response.data.data;
  },
};