import { clientAxiosClient } from './clientAxiosClient';

interface ClientLoginResponse {
  client: {
    id: string;
    name: string;
    email: string;
    company: string | null;
    phone: string | null;
  };
  token: string;
}

interface MeResponse {
  client: {
    id: string;
    name: string;
    email: string;
    company: string | null;
    phone: string | null;
  };
}

interface ClientProject {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  deadline: string | null;
  budget: number | null;
  total_tasks: number;
  completed_tasks: number;
  total_invoices: number;
  paid_invoices: number;
  total_invoiced: number;
  total_paid: number;
  created_at: string;
}

interface ClientProjectDetail {
  id: string;
  name: string;
  description: string | null;
  status: string;
  deadline: string | null;
  budget: number | null;
  progress: Record<string, number>;
  tasks: {
    id: string;
    title: string;
    status: string;
    priority: string | null;
    due_date: string | null;
    assignee: { id: string; name: string } | null;
  }[];
  invoices: {
    id: string;
    invoice_number: string;
    amount: number;
    status: string;
    due_date: string | null;
    created_at: string;
  }[];
  files: {
    id: string;
    name: string;
    type: string;
    url: string;
    size: number;
  }[];
}

export const clientApi = {
  login: async (email: string, password: string): Promise<ClientLoginResponse> => {
    const response = await clientAxiosClient.post('/v1/client/login', { email, password });
    return response.data;
  },

  me: async (): Promise<MeResponse> => {
    const response = await clientAxiosClient.get('/v1/client/me');
    return response.data;
  },

  logout: async (): Promise<void> => {
    await clientAxiosClient.post('/v1/client/logout');
  },

  getProjects: async (): Promise<{ projects: ClientProject[] }> => {
    const response = await clientAxiosClient.get('/v1/client/projects');
    return response.data;
  },

  getProjectDetail: async (id: string): Promise<{ project: ClientProjectDetail }> => {
    const response = await clientAxiosClient.get(`/v1/client/projects/${id}`);
    return response.data;
  },
};
