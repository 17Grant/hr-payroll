import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/users/:id — RLS: admin/hr_manager, or the employee viewing themselves
// NOTE: params is a Promise on Next.js 15+ — must await it before use, or
// params.id is undefined (a Promise object has no .id property) and any
// query using it silently filters on "undefined" instead of a real value.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { data, error } = await supabase.from('employees').select('*').eq('id', id).single();

  if (error) return dbErrorResponse(error);
  return okResponse({ user: data });
}

// PATCH /api/users/:id — admin only (enforced by RLS, this route doesn't need its own check)
// Body: { role?, basic_salary?, department?, job_title?, status? }
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const body = await req.json();

  // employee_number and email are treated as immutable after creation for MVP simplicity
  delete body.employee_number;
  delete body.email;

  const { data, error } = await supabase
    .from('employees')
    .update(body)
    .eq('id', id)
    .select()
    .single();

  if (error) return dbErrorResponse(error);
  return okResponse({ user: data });
}
