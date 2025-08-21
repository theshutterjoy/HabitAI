import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'

export async function middleware(request: NextRequest) {
  // update user's auth session
  await updateSession(request)

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Allow access to dashboard for guest users (no user object)
  if (pathname.startsWith('/dashboard')) {
    return NextResponse.next()
  }
  
  // Handle OAuth callback
  if (pathname === '/auth/callback') {
    return NextResponse.next();
  }

  // Redirect logged-in users from auth pages to dashboard
  if (user && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Redirect non-logged-in users from protected pages (settings) to login
  if (!user && pathname.startsWith('/settings')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
