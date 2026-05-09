import { axiosClient } from './axiosClient';
import type { Transaction, TransactionType } from '../types';

export const transactionApi = {
  getAll: async (params?: { project_id?: string; type?: TransactionType; category?: string; date_from?: string; date_to?: string; per_page?: number }): Promise<Transaction[]> => {
    const response = await axiosClient.get<{ data: Transaction[] }>('/v1/transactions', { params });
    return response.data.data;
  },

  create: async (data: Omit<Transaction, 'id' | 'created_at' | 'updated_at' | 'project'>): Promise<Transaction> => {
    const response = await axiosClient.post<{ data: Transaction }>('/v1/transactions', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Transaction>): Promise<Transaction> => {
    const response = await axiosClient.patch<{ data: Transaction }>(`/v1/transactions/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/v1/transactions/${id}`);
  },

  getOverview: async () => {
    const response = await axiosClient.get('/v1/financials/overview');
    return response.data;
  },
};
