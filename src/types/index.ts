export interface Agency {
  id: string;
  name: string;
  subdomain: string;
  logo_url?: string;
  branding_settings?: Record<string, unknown>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'team_member';
  jobdesk?: string;
  avatar_url?: string;
  agency?: Agency;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Client {
  id: string;
  agency_id: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type ProjectStatus = 'pitching' | 'active' | 'revision' | 'done';

export interface Project {
  id: string;
  agency_id: string;
  client_id: string;
  client?: Client;
  title: string;
  description?: string;
  brand_kit?: {
    colors?: string[];
    fonts?: {
      title?: string;
      body?: string;
    };
    assets?: {
      logo_url?: string;
      brand_guidelines_url?: string;
      notes?: string;
    };
  };
  creative_brief?: string;
  budget: number;
  status: ProjectStatus;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  progress?: number;
  start_date?: string;
  deadline?: string;
  completed_at?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  total_income?: number;
  total_expense?: number;
  profit?: number;
}

export type TaskStatus = 'todo' | 'doing' | 'review' | 'needs_revision' | 'done';

export interface Task {
  id: string;
  project_id: string;
  project?: { id: string; title: string };
  title: string;
  description?: string;
  link?: string;
  status: TaskStatus;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  estimated_hours?: number;
  position: number;
  assigned_to?: string;
  created_by?: string;
  reviewed_by?: string;
  assignee?: User;
  due_date?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  user?: User;
  content: string;
  parent_id?: string;
  replies?: Comment[];
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'revision_request' | 'task_assigned' | 'mentioned_in_comment';
  title: string;
  message: string;
  task_id?: string;
  task?: Task;
  actor_id?: string;
  actor?: User;
  is_read: boolean;
  created_at: string;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  project_id: string;
  invoice_id?: string;
  project?: Project;
  type: TransactionType;
  category: string;
  amount: number;
  note?: string;
  transaction_date: string;
  created_at: string;
  updated_at: string;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid';

export interface Invoice {
  id: string;
  project_id: string;
  project?: Project;
  invoice_number: string;
  amount: number;
  status: InvoiceStatus;
  due_date?: string;
  pdf_url?: string;
  created_at: string;
  updated_at: string;
}

export interface File {
  id: string;
  project_id: string;
  uploaded_by: string;
  uploader?: User;
  file_url: string;
  file_type?: string;
  original_name?: string;
  file_size?: number;
  mime_type?: string;
  storage_path?: string;
  note?: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  agency_id: string;
  user_id: string;
  user?: User;
  action: 'created' | 'updated' | 'deleted' | 'login' | 'exported' | 'invoice_paid' | string;
  entity_type: string;
  entity_id: string;
  changes?: Record<string, unknown>;
  created_at: string;
}

export interface WorkReport {
  id: string;
  user_id: string;
  task_id?: string;
  user?: User;
  task?: Task;
  work_date: string;
  hours_worked: number;
  description: string;
  result_url?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  role: 'super_admin' | 'team_member';
  jobdesk?: string;
  total_projects: number;
  active_projects: number;
  total_tasks: number;
  pending_tasks: number;
  total_clients: number;
  total_income: number;
  total_expense: number;
  profit: number;
  unpaid_invoices: number;
  my_tasks_today: Task[];
  my_pending_tasks: Task[];
}
