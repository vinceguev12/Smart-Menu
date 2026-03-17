import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const authCookie = req.cookies.get('admin_auth');
  const isLoginPage = req.nextUrl.pathname === '/login';

  // If they are trying to go to Admin but DON'T have the cookie
  if (req.nextUrl.pathname.startsWith('/admin') && !authCookie) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // If they are already logged in and try to go to Login, send them to Admin
  if (isLoginPage && authCookie) {
    return NextResponse.redirect(new URL('/admin', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
};