import { NextResponse } from 'next/server';

export function errorResponse(message: string, code: string, status: number) {
  return NextResponse.json({ error: { message, code } }, { status });
}

export function okResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function paginatedResponse(data: unknown[], page: number, limit: number, total: number) {
  return NextResponse.json({ data, page, limit, total });
}

export function getPaginationParams(url: string) {
  const { searchParams } = new URL(url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  return { page, limit, from, to };
}

/**
 * Turns a Supabase/Postgres error into a clean API error response.
 * Postgres code 42501 = RLS policy violation → surfaced as a readable 403,
 * not a raw Postgres error message wrapped in a 500. Applied to every route
 * from the start here (FleetOps only added this after live-testing surfaced
 * ugly 500s for permission-denied cases).
 */
export function dbErrorResponse(error: { message: string; code?: string }) {
  if (error.code === 'PGRST116') {
    return errorResponse('Not found', 'NOT_FOUND', 404);
  }
  if (error.code === '42501') {
    return errorResponse("You don't have permission to do that.", 'FORBIDDEN', 403);
  }
  if (error.code === '23505') {
    return errorResponse('That record already exists.', 'DUPLICATE', 409);
  }
  return errorResponse(error.message, 'DB_ERROR', 500);
}