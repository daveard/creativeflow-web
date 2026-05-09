import { axiosClient } from './axiosClient';
import type { File as AppFile } from '../types';

export const fileApi = {
  getByProject: async (projectId: string): Promise<AppFile[]> => {
    const response = await axiosClient.get<{ data: AppFile[] }>(`/v1/files?project_id=${projectId}`);
    return response.data.data;
  },

  create: async (data: { project_id: string; file_url: string; file_type?: string; note?: string }): Promise<AppFile> => {
    const response = await axiosClient.post<{ data: AppFile }>('/v1/files', data);
    return response.data.data;
  },

  upload: async (projectId: string, file: globalThis.File, note?: string): Promise<AppFile> => {
    const formData = new FormData();
    formData.append('project_id', projectId);
    formData.append('file', file);
    if (note) formData.append('note', note);

    const response = await axiosClient.post<{ data: AppFile }>('/v1/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  link: async (data: { project_id: string; file_url: string; file_type?: string; note?: string }): Promise<AppFile> => {
    const response = await axiosClient.post<{ data: AppFile }>('/v1/files/link', data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/v1/files/${id}`);
  },
};