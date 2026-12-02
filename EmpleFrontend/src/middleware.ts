import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isGenuineSessionToken } from '@/shared/utils/verifySessionToken'

/** Pages under /user that signed-out visitors may open. */
const PUBLIC_USER_ROUTES = ['/user/sessions', '/user/events', '/user/visualizer']

/** The admin shell and the standalone admin pages. Keep in step with `config.matcher`. */
const ADMIN_ROUTES = [
  '/dashboard',
  '/admin',
  '/quiz',
  '/test',
  '/question-bank',
  '/coding-problems',
  '/sessions',
  '/tech-shop',
]

const isUnder = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`)

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (isUnder(pathname, '/events')) {
    const targetPath = pathname.replace('/events', '/user/events')
    return NextResponse.redirect(new URL(targetPath, request.url))
  }

  const isAdminRoute = ADMIN_ROUTES.some((route) => isUnder(pathname, route))
  const isPrivateUserRoute =
    isUnder(pathname, '/user') && !PUBLIC_USER_ROUTES.some((route) => isUnder(pathname, route))

  if (!isAdminRoute && !isPrivateUserRoute) return NextResponse.next()

  // 1. Must hold a session token issued by this Descope project. This alone
  // authorizes no operation: an expired token passes so the browser can refresh it.
  const signedIn = await isGenuineSessionToken(
    request.cookies.get('DS')?.value,
    process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID
  )
  if (!signedIn) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // 2. Whether that user is an administrator is not decided here. No cookie the
  // browser controls can answer it: AdminGate (app/(admin)/layout.tsx) asks the
  // backend before showing a screen, and the backend authorizes every API call.
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/user/:path*',
    '/events/:path*',
    '/dashboard/:path*',
    '/admin/:path*',
    '/quiz/:path*',
    '/test/:path*',
    '/question-bank/:path*',
    '/coding-problems/:path*',
    '/sessions/:path*',
    '/tech-shop/:path*',
  ],
}
