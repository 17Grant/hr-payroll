import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/leave-requests?status=pending — RLS scopes to own requests for employees,
// all requests for admin/hr_manager
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  let query = supabase.from('leave_requests').select('*');
  if (status) query = query.eq('status', status);
  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) return dbErrorResponse(error);
  return okResponse(data);
}

// POST /api/leave-requests
// Body: { leave_type, start_date, end_date, reason? }
// RLS requires employee_id = auth.uid(), so we set it from the authenticated user,
// not from the request body — prevents someone submitting leave on another employee's behalf.
export async function POST(req: Request) {
  const token = getAccessToken(req);
  const supabase = getSupabaseServerClient(token);
  const body = await req.json();

  if (!body.leave_type || !body.start_date || !body.end_date) {
    return errorResponse('leave_type, start_date, and end_date are required', 'VALIDATION_ERROR', 400);
  }

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) return errorResponse('Invalid session', 'UNAUTHORIZED', 401);

  const { data, error } = await supabase
    .from('leave_requests')
    .insert({
      employee_id: authData.user.id,
      leave_type: body.leave_type,
      start_date: body.start_date,
      end_date: body.end_date,
      reason: body.reason ?? null,
    })
    .select()
    .single();

  if (error) return dbErrorResponse(error);
  return okResponse({ leave_request: data }, 201);
}
