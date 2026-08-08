import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/tickets?status=open&category=it
export async function GET(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');

  let query = supabase.from('tickets').select('*');
  if (status) query = query.eq('status', status);
  if (category) query = query.eq('category', category);
  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) return dbErrorResponse(error);
  return okResponse(data);
}

// POST /api/tickets
// Body: { category, subject, description?, priority? }
export async function POST(req: Request) {
  const token = getAccessToken(req);
  const supabase = getSupabaseServerClient(token);
  const body = await req.json();

  if (!body.category || !body.subject) {
    return errorResponse('category and subject are required', 'VALIDATION_ERROR', 400);
  }

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) return errorResponse('Invalid session', 'UNAUTHORIZED', 401);

  const { data, error } = await supabase
    .from('tickets')
    .insert({
      raised_by: authData.user.id,
      category: body.category,
      subject: body.subject,
      description: body.description ?? null,
      priority: body.priority ?? 'normal',
    })
    .select()
    .single();

  if (error) return dbErrorResponse(error);
  return okResponse({ ticket: data }, 201);
}
