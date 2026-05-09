import { axiosClient } from './axiosClient';
import type { WorkReport } from '../types';
import type { PaginatedResponse } from '../types/api';

export const workReportApi = {
  getAll: async (params?: { user_id?: string; date_from?: string; date_to?: string; search?: string; page?: number; per_page?: number }): Promise<WorkReport[]> => {
    const response = await axiosClient.get<PaginatedResponse<WorkReport>>('/v1/work-reports', { params });
    return response.data.data;
  },

  getPage: async (params?: { user_id?: string; date_from?: string; date_to?: string; search?: string; page?: number; per_page?: number }): Promise<PaginatedResponse<WorkReport>> => {
    const response = await axiosClient.get<PaginatedResponse<WorkReport>>('/v1/work-reports', { params });
    return response.data;
  },

  exportUrl: (format: 'csv' | 'pdf' = 'csv') => `/v1/work-reports/export?format=${format}`,

  create: async (data: {
    task_id?: string;
    work_date: string;
    hours_worked?: number;
    description: string;
    result_url?: string;
  }): Promise<WorkReport> => {
    const response = await axiosClient.post<{ data: WorkReport }>('/v1/work-reports', data);
    return response.data.data;
  },
};
