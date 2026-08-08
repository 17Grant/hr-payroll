import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/dashboard/leave-calendar — approved leave starting within the next 30 days
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));

  const today = new Date();
  const in30Days = new Date();
  in30Days.setDate(today.getDate() + 30);

  const { data, error } = await supabase
    .from('leave_requests')
    .select('*')
    .eq('status', 'approved')
    .gte('start_date', today.toISOString().slice(0, 10))
    .lte('start_date', in30Days.toISOString().slice(0, 10))
    .order('start_date', { ascending: true });

  if (error) return dbErrorResponse(error);
  return okResponse(data);
}
