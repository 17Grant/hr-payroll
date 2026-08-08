import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { dbErrorResponse, errorResponse, okResponse } from '@/lib/api-helpers';

// GET /api/users/me
export async function GET(req: Request) {
  try {
    const token = getAccessToken(req);
    if (!token) return errorResponse('Missing bearer token', 'UNAUTHORIZED', 401);

    const supabase = getSupabaseServerClient(token);
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) return errorResponse('Invalid session', 'UNAUTHORIZED', 401);

    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (error) return dbErrorResponse(error);
    return okResponse({ user: data });
  } catch (e) {
    console.error('UNCAUGHT in /api/users/me:', e);
    throw e;
  }
}