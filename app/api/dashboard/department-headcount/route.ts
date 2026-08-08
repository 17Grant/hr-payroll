import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/dashboard/department-headcount — active employee count grouped by department
// Aggregated in app code, same tradeoff as FleetOps' fuel-efficiency endpoint — fine at
// MVP scale, would move to a Postgres view/RPC if department/headcount data grows large.
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { data, error } = await supabase
    .from('employees')
    .select('department')
    .eq('status', 'active');

  if (error) return dbErrorResponse(error);

  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    const dept = row.department ?? 'Unassigned';
    counts.set(dept, (counts.get(dept) ?? 0) + 1);
  }

  const result = Array.from(counts.entries()).map(([department, count]) => ({ department, count }));
  return okResponse(result);
}
