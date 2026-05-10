import { axiosClient } from './axiosClient';
import type { Agency } from '../types';

export const agencyApi = {
  update: async (id: string, data: { name: string; subdomain: string }): Promise<Agency> => {
    const response = await axiosClient.patch<{ data: Agency }>(`/v1/agencies/${id}`, data);
    return response.data.data;
  },
};
