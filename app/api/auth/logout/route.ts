import { getSupabaseServerClient, getAccessToken } from '@/lib/supabase';
import { errorResponse, okResponse } from '@/lib/api-helpers';

// POST /api/auth/logout
export async function POST(req: Request) {
  const supabase = getSupabaseServerClient(getAccessToken(req));
  const { error } = await supabase.auth.signOut();

  if (error) return errorResponse(error.message, 'AUTH_ERROR', 400);
  return okResponse({ success: true });
}
