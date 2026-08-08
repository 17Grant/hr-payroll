import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';
import { calculatePayroll } from '@/lib/payroll-calculator';

interface EmployeeRow {
  id: string;
  basic_salary: number;
  status: string;
}

// POST /api/payroll/run
// Body: { pay_period_month, pay_period_year }
// Admin only (RLS enforces the insert; this route also does its own validation
// since a batch operation failing partway through needs clear error reporting).
export async function POST(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const body = await req.json();

  const month = body.pay_period_month;
  const year = body.pay_period_year;

  if (!month || !year || month < 1 || month > 12) {
    return errorResponse('pay_period_month (1-12) and pay_period_year are required', 'VALIDATION_ERROR', 400);
  }

  // Only run payroll for active employees — on_leave/terminated employees are skipped.
  const { data: employees, error: employeesError } = await supabase
    .from('employees')
    .select('id, basic_salary, status')
    .eq('status', 'active');

  if (employeesError) return dbErrorResponse(employeesError);
  if (!employees || employees.length === 0) {
    return okResponse({ created: 0, records: [] });
  }

  // Guard against overwriting already-finalized/paid records: only re-run for
  // employees whose record for this period is still 'draft' or doesn't exist yet.
  const { data: existingRecords, error: existingError } = await supabase
    .from('payroll_records')
    .select('employee_id, status')
    .eq('pay_period_month', month)
    .eq('pay_period_year', year)
    .in('status', ['finalized', 'paid']);

  if (existingError) return dbErrorResponse(existingError);

  const lockedEmployeeIds = new Set((existingRecords ?? []).map((r) => r.employee_id));
  const eligibleEmployees = (employees as EmployeeRow[]).filter((e) => !lockedEmployeeIds.has(e.id));

  if (eligibleEmployees.length === 0) {
    return okResponse({
      created: 0,
      records: [],
      skipped: lockedEmployeeIds.size,
      note: 'All active employees already have finalized or paid records for this period.',
    });
  }

  const recordsToInsert = eligibleEmployees.map((emp) => {
    const result = calculatePayroll({ basicSalary: emp.basic_salary });
    return {
      employee_id: emp.id,
      pay_period_month: month,
      pay_period_year: year,
      basic_salary: result.basicSalary,
      allowances: result.allowances,
      gross_salary: result.grossSalary,
      ssnit_employee: result.ssnitEmployee,
      ssnit_employer: result.ssnitEmployer,
      taxable_income: result.taxableIncome,
      paye_tax: result.payeTax,
      other_deductions: result.otherDeductions,
      net_salary: result.netSalary,
      status: 'draft',
    };
  });

  // unique(employee_id, pay_period_month, pay_period_year) means re-running payroll
  // for an already-processed period fails cleanly per-row rather than silently
  // duplicating — upsert lets a re-run refresh draft records instead of erroring.
  const { data, error } = await supabase
    .from('payroll_records')
    .upsert(recordsToInsert, { onConflict: 'employee_id,pay_period_month,pay_period_year' })
    .select();

  if (error) return dbErrorResponse(error);
  return okResponse({ created: data?.length ?? 0, records: data }, 201);
}
