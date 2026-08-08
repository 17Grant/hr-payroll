import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Guards every /api/* route except /api/auth/* (signup/login don't have a
// token yet by definition). Without this, a missing Authorization header
// doesn't get rejected — it falls through to the server client's default
// service-role auth, which BYPASSES RLS entirely rather than being denied
// by it. This must run before any route handler touches the database.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/api/auth/')) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ') || authHeader.split(' ')[1]?.length < 10) {
      return NextResponse.json(
        { error: { message: 'Missing or invalid bearer token', code: 'UNAUTHORIZED' } },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
