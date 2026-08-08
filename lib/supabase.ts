import { createClient } from '@supabase/supabase-js';

// Server-side client. Uses the service role key, BUT overrides the Authorization
// header with the real user's JWT when one is passed. PostgREST reads the
// Authorization header (not the apikey) to determine the acting role for RLS
// purposes — so as long as a valid user token is forwarded, Postgres RLS runs
// as that real user, NOT as service_role. Do not remove this header override —
// doing so silently makes every request bypass RLS entirely.
export function getSupabaseServerClient(accessToken?: string) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      global: {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      },
    }
  );
}

export function getAccessToken(req: Request): string | undefined {
  const header = req.headers.get('authorization') || req.headers.get('Authorization');
  if (!header) return undefined;
  const [, token] = header.split(' ');
  return token;
}
