import { axiosClient } from './axiosClient';
import type { Client } from '../types';
import type { PaginatedResponse } from '../types/api';

export const clientApi = {
  getAll: async (params?: { search?: string; page?: number; per_page?: number }): Promise<Client[]> => {
    const response = await axiosClient.get<PaginatedResponse<Client>>('/v1/clients', { params });
    return response.data.data;
  },

  getPage: async (params?: { search?: string; page?: number; per_page?: number }): Promise<PaginatedResponse<Client>> => {
    const response = await axiosClient.get<PaginatedResponse<Client>>('/v1/clients', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Client> => {
    const response = await axiosClient.get<{ data: Client }>(`/v1/clients/${id}`);
    return response.data.data;
  },

  create: async (data: Omit<Client, 'id' | 'agency_id' | 'created_at' | 'updated_at'>): Promise<Client> => {
    const response = await axiosClient.post<{ data: Client }>('/v1/clients', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Client>): Promise<Client> => {
    const response = await axiosClient.patch<{ data: Client }>(`/v1/clients/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/v1/clients/${id}`);
  },

  restore: async (id: string): Promise<Client> => {
    const response = await axiosClient.patch<{ data: Client }>(`/v1/clients/${id}/restore`);
    return response.data.data;
  },
};
