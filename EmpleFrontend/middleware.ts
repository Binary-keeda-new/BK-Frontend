import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('DS')
  const roleCookie = request.cookies.get('app_role')?.value

  if (request.nextUrl.pathname === '/events' || request.nextUrl.pathname.startsWith('/events/')) {
    const targetPath = request.nextUrl.pathname.replace('/events', '/user/events')
    return NextResponse.redirect(new URL(targetPath, request.url))
  }

  if (!token && request.nextUrl.pathname.startsWith('/user')) {
    const publicUserRoutes = [
      '/user/sessions',
      '/user/events',
      '/user/visualizer',
    ]

    const isPublic = publicUserRoutes.some(route =>
      request.nextUrl.pathname.startsWith(route)
    )

    if (!isPublic) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
  }

  if (!token && (request.nextUrl.pathname === '/resources' || request.nextUrl.pathname.startsWith('/resources/'))) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // Guard /dashboard (admin shell) — exact path AND sub-paths
  const isDashboardRoute =
    request.nextUrl.pathname === '/dashboard' ||
    request.nextUrl.pathname.startsWith('/dashboard/')

  if (isDashboardRoute) {
    // 1. Must be authenticated
    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }
    // 2. If the role cookie is present and is NOT "admin", bounce non-admins to user dashboard
    if (roleCookie && roleCookie !== 'admin') {
      return NextResponse.redirect(new URL('/user/dashboard', request.url))
    }
    // If roleCookie is absent (first load / cleared), let through — AppShell client-side guard handles final enforcement
  }

  if (!token && request.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/user/:path*',
    '/events',
    '/events/:path*',
    '/resources',
    '/resources/:path*',
    '/dashboard',
    '/dashboard/:path*',
    '/admin/:path*',
  ],
}
