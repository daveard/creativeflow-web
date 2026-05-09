import { axiosClient } from './axiosClient';
import type { DashboardStats } from '../types';

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await axiosClient.get<{ data: DashboardStats }>('/v1/dashboard/stats');
    return response.data.data;
  },
};