import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('DS')

  if (request.nextUrl.pathname === '/events' || request.nextUrl.pathname.startsWith('/events/')) {
    const targetPath = request.nextUrl.pathname.replace('/events', '/user/events')
    return NextResponse.redirect(new URL(targetPath, request.url))
  }

  if (!token && request.nextUrl.pathname.startsWith('/user')) {
    const publicUserRoutes = [
      '/user/sessions',
      '/user/events',
      '/user/visualizer',
    ];
    
    const isPublic = publicUserRoutes.some(route => 
      request.nextUrl.pathname.startsWith(route)
    );
    
    if (!isPublic) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
  }

  if (!token && (request.nextUrl.pathname === '/resources' || request.nextUrl.pathname.startsWith('/resources/'))) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  if (!token && request.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/user/:path*', '/events', '/events/:path*', '/resources', '/resources/:path*', '/dashboard/:path*', '/admin/:path*'],
}