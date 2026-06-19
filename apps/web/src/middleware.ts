import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*', '/worker/:path*', '/bookings/:path*', '/vehicles/:path*', '/tracking/:path*'],
};
