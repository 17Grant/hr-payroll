import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';

// PATCH /api/leave-requests/:id — admin/hr_manager only (enforced by RLS)
// Body: { status: 'approved' | 'rejected' }
// NOTE: params is a Promise on Next.js 15+ — must await it, see users/[id]/route.ts comment.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = getAccessToken(req);
  const supabase = getSupabaseServerClient(token);
  const body = await req.json();

  if (!body.status || !['approved', 'rejected'].includes(body.status)) {
    return errorResponse("status must be 'approved' or 'rejected'", 'VALIDATION_ERROR', 400);
  }

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) return errorResponse('Invalid session', 'UNAUTHORIZED', 401);

  const { data, error } = await supabase
    .from('leave_requests')
    .update({
      status: body.status,
      reviewed_by: authData.user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) return dbErrorResponse(error);
  return okResponse({ leave_request: data });
}
