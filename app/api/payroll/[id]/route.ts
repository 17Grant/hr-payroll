import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/payroll/:id
// NOTE: params is a Promise on Next.js 15+ — must await it, see users/[id]/route.ts comment.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { data, error } = await supabase.from('payroll_records').select('*').eq('id', id).single();

  if (error) return dbErrorResponse(error);
  return okResponse({ payroll_record: data });
}

// PATCH /api/payroll/:id — admin only (RLS enforced)
// Body: { status: 'finalized' | 'paid' }
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const body = await req.json();

  if (!body.status || !['finalized', 'paid'].includes(body.status)) {
    return errorResponse("status must be 'finalized' or 'paid'", 'VALIDATION_ERROR', 400);
  }

  const { data, error } = await supabase
    .from('payroll_records')
    .update({ status: body.status })
    .eq('id', id)
    .select()
    .single();

  if (error) return dbErrorResponse(error);
  return okResponse({ payroll_record: data });
}
