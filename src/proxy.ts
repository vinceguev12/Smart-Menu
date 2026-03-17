import { NextResponse, type NextRequest } from 'next/server'

// The rest stays the same
export function proxy(request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}