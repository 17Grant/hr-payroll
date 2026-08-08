import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, okResponse } from '@/lib/api-helpers';

// PATCH /api/tickets/:id — admin/hr_manager only (enforced by RLS)
// Body: { status?, assigned_to?, priority? }
// NOTE: params is a Promise on Next.js 15+ — must await it, see users/[id]/route.ts comment.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const body = await req.json();

  const update: Record<string, unknown> = { ...body };
  if (body.status === 'resolved' || body.status === 'closed') {
    update.resolved_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('tickets')
    .update(update)
    .eq('id', id)
    .select()
    .single();

  if (error) return dbErrorResponse(error);
  return okResponse({ ticket: data });
}
