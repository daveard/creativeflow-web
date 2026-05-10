import { axiosClient } from './axiosClient';
import type { Project, ProjectStatus } from '../types';
import type { PaginatedResponse } from '../types/api';

export const projectApi = {
  getAll: async (params?: { status?: ProjectStatus; client_id?: string; priority?: string; search?: string; page?: number; per_page?: number }): Promise<Project[]> => {
    const response = await axiosClient.get<PaginatedResponse<Project>>('/v1/projects', { params });
    return response.data.data;
  },

  getPage: async (params?: { status?: ProjectStatus; client_id?: string; priority?: string; search?: string; page?: number; per_page?: number }): Promise<PaginatedResponse<Project>> => {
    const response = await axiosClient.get<PaginatedResponse<Project>>('/v1/projects', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Project> => {
    const response = await axiosClient.get<{ data: Project }>(`/v1/projects/${id}`);
    return response.data.data;
  },

  create: async (data: Omit<Project, 'id' | 'agency_id' | 'created_at' | 'updated_at' | 'total_income' | 'total_expense' | 'profit'>): Promise<Project> => {
    const response = await axiosClient.post<{ data: Project }>('/v1/projects', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Project>): Promise<Project> => {
    const response = await axiosClient.patch<{ data: Project }>(`/v1/projects/${id}`, data);
    return response.data.data;
  },

  getKanban: async (id: string) => {
    const response = await axiosClient.get(`/v1/projects/${id}/kanban`);
    return response.data;
  },

  getFinancials: async (id: string) => {
    const response = await axiosClient.get(`/v1/projects/${id}/financials`);
    return response.data;
  },

  restore: async (id: string): Promise<Project> => {
    const response = await axiosClient.patch<{ data: Project }>(`/v1/projects/${id}/restore`);
    return response.data.data;
  },

  generateAiBrief: async (id: string): Promise<string> => {
    const response = await axiosClient.post<{ brief: string }>(`/v1/projects/${id}/ai-brief`);
    return response.data.brief;
  },
};
