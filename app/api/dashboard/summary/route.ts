import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/dashboard/summary
// Returns: { total_employees, pending_leave_requests, open_tickets, total_payroll_cost_this_month }
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const [employeesRes, leaveRes, ticketsRes, payrollRes] = await Promise.all([
    supabase.from('employees').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('leave_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('tickets').select('id', { count: 'exact', head: true }).in('status', ['open', 'in_progress']),
    supabase
      .from('payroll_records')
      .select('gross_salary')
      .eq('pay_period_month', month)
      .eq('pay_period_year', year),
  ]);

  const firstError = [employeesRes, leaveRes, ticketsRes, payrollRes].find((r) => r.error);
  if (firstError?.error) return dbErrorResponse(firstError.error);

  const totalPayrollCost = (payrollRes.data ?? []).reduce(
    (sum, r: { gross_salary: number }) => sum + Number(r.gross_salary),
    0
  );

  return okResponse({
    total_employees: employeesRes.count ?? 0,
    pending_leave_requests: leaveRes.count ?? 0,
    open_tickets: ticketsRes.count ?? 0,
    total_payroll_cost_this_month: Math.round(totalPayrollCost * 100) / 100,
  });
}
