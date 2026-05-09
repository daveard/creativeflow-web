import { axiosClient } from './axiosClient';
import type { Invoice, InvoiceStatus } from '../types';
import type { PaginatedResponse } from '../types/api';

type InvoiceCreatePayload = {
  project_id: string;
  invoice_number?: string;
  amount: number;
  status?: InvoiceStatus;
  due_date?: string;
};

export const invoiceApi = {
  getAll: async (params?: { project_id?: string; status?: InvoiceStatus; search?: string; per_page?: number }): Promise<Invoice[]> => {
    const response = await axiosClient.get<PaginatedResponse<Invoice>>('/v1/invoices', { params });
    return response.data.data;
  },

  getPage: async (params?: { project_id?: string; status?: InvoiceStatus; search?: string; page?: number; per_page?: number }): Promise<PaginatedResponse<Invoice>> => {
    const response = await axiosClient.get<PaginatedResponse<Invoice>>('/v1/invoices', { params });
    return response.data;
  },

  getById: async (id: string): Promise<Invoice> => {
    const response = await axiosClient.get<{ data: Invoice }>(`/v1/invoices/${id}`);
    return response.data.data;
  },

  create: async (data: InvoiceCreatePayload): Promise<Invoice> => {
    const response = await axiosClient.post<{ data: Invoice }>('/v1/invoices', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Invoice>): Promise<Invoice> => {
    const response = await axiosClient.patch<{ data: Invoice }>(`/v1/invoices/${id}`, data);
    return response.data.data;
  },

  updateStatus: async (id: string, status: InvoiceStatus): Promise<Invoice> => {
    const response = await axiosClient.patch<{ data: Invoice }>(`/v1/invoices/${id}/status`, { status });
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/v1/invoices/${id}`);
  },
};
