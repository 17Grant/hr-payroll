import { supabaseBrowser } from './supabase-client';

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data } = await supabaseBrowser.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

interface ApiError {
  error: { message: string; code: string };
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const authHeader = await getAuthHeader();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...authHeader, ...options.headers },
  });
  const body = await res.json();
  if (!res.ok) {
    const err = body as ApiError;
    throw new Error(err.error?.message ?? `Request failed (${res.status})`);
  }
  return body as T;
}

export interface Employee {
  id: string;
  employee_number: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'admin' | 'hr_manager' | 'employee';
  department: string | null;
  job_title: string | null;
  basic_salary: number;
  date_hired: string | null;
  status: 'active' | 'on_leave' | 'terminated';
  created_at: string;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type: 'annual' | 'sick' | 'maternity' | 'paternity' | 'unpaid' | 'other';
  start_date: string;
  end_date: string;
  reason: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface Ticket {
  id: string;
  raised_by: string;
  category: 'it' | 'hr' | 'payroll' | 'facilities' | 'other';
  subject: string;
  description: string | null;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assigned_to: string | null;
  created_at: string;
  resolved_at: string | null;
}

export interface PayrollRecord {
  id: string;
  employee_id: string;
  pay_period_month: number;
  pay_period_year: number;
  basic_salary: number;
  allowances: number;
  gross_salary: number;
  ssnit_employee: number;
  ssnit_employer: number;
  taxable_income: number;
  paye_tax: number;
  other_deductions: number;
  net_salary: number;
  status: 'draft' | 'finalized' | 'paid';
  created_at: string;
}

export interface DashboardSummary {
  total_employees: number;
  pending_leave_requests: number;
  open_tickets: number;
  total_payroll_cost_this_month: number;
}

interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

export const api = {
  // Auth
  signup: (body: {
    email: string;
    password: string;
    full_name: string;
    employee_number: string;
    department?: string;
    job_title?: string;
    basic_salary?: number;
  }) => request<{ user: unknown; session: unknown }>('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),

  // Users / employees
  listEmployees: (params?: { status?: string; department?: string }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<Paginated<Employee>>(`/users${qs ? `?${qs}` : ''}`);
  },
  getMe: () => request<{ user: Employee }>('/users/me'),
  updateEmployee: (id: string, body: Partial<Employee>) =>
    request<{ user: Employee }>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Leave requests
  listLeaveRequests: (params?: { status?: string }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<LeaveRequest[]>(`/leave-requests${qs ? `?${qs}` : ''}`);
  },
  submitLeaveRequest: (body: { leave_type: string; start_date: string; end_date: string; reason?: string }) =>
    request<{ leave_request: LeaveRequest }>('/leave-requests', { method: 'POST', body: JSON.stringify(body) }),
  reviewLeaveRequest: (id: string, status: 'approved' | 'rejected') =>
    request<{ leave_request: LeaveRequest }>(`/leave-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Tickets
  listTickets: (params?: { status?: string; category?: string }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<Ticket[]>(`/tickets${qs ? `?${qs}` : ''}`);
  },
  raiseTicket: (body: { category: string; subject: string; description?: string; priority?: string }) =>
    request<{ ticket: Ticket }>('/tickets', { method: 'POST', body: JSON.stringify(body) }),
  updateTicket: (id: string, body: Partial<Pick<Ticket, 'status' | 'assigned_to' | 'priority'>>) =>
    request<{ ticket: Ticket }>(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Payroll
  listPayroll: (params?: { year?: number; month?: number }) => {
    const qs = new URLSearchParams(params as unknown as Record<string, string>).toString();
    return request<PayrollRecord[]>(`/payroll${qs ? `?${qs}` : ''}`);
  },
  getPayrollRecord: (id: string) => request<{ payroll_record: PayrollRecord }>(`/payroll/${id}`),
  runPayroll: (pay_period_month: number, pay_period_year: number) =>
    request<{ created: number; records: PayrollRecord[]; skipped?: number; note?: string }>('/payroll/run', {
      method: 'POST',
      body: JSON.stringify({ pay_period_month, pay_period_year }),
    }),
  updatePayrollStatus: (id: string, status: 'finalized' | 'paid') =>
    request<{ payroll_record: PayrollRecord }>(`/payroll/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Dashboard
  getDashboardSummary: () => request<DashboardSummary>('/dashboard/summary'),
  getLeaveCalendar: () => request<LeaveRequest[]>('/dashboard/leave-calendar'),
  getDepartmentHeadcount: () => request<{ department: string; count: number }[]>('/dashboard/department-headcount'),
};
