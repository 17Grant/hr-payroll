import { getSupabaseServerClient } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';

// POST /api/auth/signup
// Body: { email, password, full_name, employee_number, department?, job_title?, basic_salary? }
// Defaults role to 'employee' — the first admin must be promoted via direct SQL
// (see PROJECT_CONTEXT known-issues, same bootstrap gap FleetOps has).
export async function POST(req: Request) {
  const supabase = getSupabaseServerClient();
  const body = await req.json();

  if (!body.email || !body.password || !body.full_name || !body.employee_number) {
    return errorResponse(
      'email, password, full_name, and employee_number are required',
      'VALIDATION_ERROR',
      400
    );
  }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: body.email,
    password: body.password,
  });

  if (authError) return errorResponse(authError.message, 'AUTH_ERROR', 400);
  if (!authData.user) return errorResponse('Signup failed', 'AUTH_ERROR', 400);

  const { error: profileError } = await supabase.from('employees').insert({
    id: authData.user.id,
    employee_number: body.employee_number,
    full_name: body.full_name,
    email: body.email,
    department: body.department ?? null,
    job_title: body.job_title ?? null,
    basic_salary: body.basic_salary ?? 0,
    role: 'employee',
  });

  if (profileError) return dbErrorResponse(profileError);

  return okResponse({ user: authData.user, session: authData.session }, 201);
}
