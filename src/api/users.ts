import { axiosClient } from './axiosClient';
import type { User } from '../types';

export const userApi = {
  getAll: async (): Promise<User[]> => {
    const response = await axiosClient.get<{ data: User[] }>('/v1/users');
    return response.data.data;
  },

  getById: async (id: string): Promise<User> => {
    const response = await axiosClient.get<{ data: User }>(`/v1/users/${id}`);
    return response.data.data;
  },

  create: async (data: { name: string; email: string; password: string; role: string; jobdesk?: string }): Promise<User> => {
    const response = await axiosClient.post<{ data: User }>('/v1/users', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await axiosClient.patch<{ data: User }>(`/v1/users/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/v1/users/${id}`);
  },
};