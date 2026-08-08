import { getSupabaseServerClient } from '@/lib/supabase';
import { errorResponse, okResponse } from '@/lib/api-helpers';

// POST /api/auth/login
export async function POST(req: Request) {
  const supabase = getSupabaseServerClient();
  const body = await req.json();

  if (!body.email || !body.password) {
    return errorResponse('email and password are required', 'VALIDATION_ERROR', 400);
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  });

  if (error) return errorResponse(error.message, 'AUTH_ERROR', 401);
  return okResponse({ user: data.user, session: data.session });
}
