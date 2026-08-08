import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, getPaginationParams, paginatedResponse } from '@/lib/api-helpers';

// GET /api/users?status=active&department=Engineering
// RLS scopes this automatically: admin/hr_manager see everyone, employees see only themselves.
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const department = searchParams.get('department');
  const { page, limit, from, to } = getPaginationParams(req.url);

  let query = supabase.from('employees').select('*', { count: 'exact' });
  if (status) query = query.eq('status', status);
  if (department) query = query.eq('department', department);
  const { data, error, count } = await query.range(from, to).order('full_name', { ascending: true });

  if (error) return dbErrorResponse(error);
  return paginatedResponse(data, page, limit, count ?? 0);
}
