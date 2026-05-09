import { axiosClient } from './axiosClient';
import type { Task, TaskStatus } from '../types';

export const taskApi = {
  getAll: async (): Promise<Task[]> => {
    const response = await axiosClient.get<{ data: Task[] }>('/v1/tasks');
    return response.data.data;
  },

  getByProject: async (projectId: string): Promise<Task[]> => {
    const response = await axiosClient.get<{ data: Task[] }>(`/v1/tasks?project_id=${projectId}`);
    return response.data.data;
  },

  create: async (data: {
    project_id: string;
    title: string;
    description?: string;
    assigned_to?: string;
    due_date?: string;
  }): Promise<Task> => {
    const response = await axiosClient.post<{ data: Task }>('/v1/tasks', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Task>): Promise<Task> => {
    const response = await axiosClient.patch<{ data: Task }>(`/v1/tasks/${id}`, data);
    return response.data.data;
  },

  updateStatus: async (id: string, status: TaskStatus): Promise<Task> => {
    const response = await axiosClient.patch<{ data: Task }>(`/v1/tasks/${id}/status`, { status });
    return response.data.data;
  },

  requestRevision: async (id: string, comment: string): Promise<{ data: Task; message: string }> => {
    const response = await axiosClient.post(`/v1/tasks/${id}/request-revision`, { comment });
    return response.data;
  },

  reorder: async (tasks: { id: string; status: TaskStatus; position: number }[]): Promise<void> => {
    await axiosClient.patch('/v1/tasks/reorder', { tasks });
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/v1/tasks/${id}`);
  },
};